// ===== NAVIGATION MANAGER =====
class NavigationManager {
    constructor(app) {
        this.app = app;
        this.currentPage = 'dashboard';
        this.pageCache = new Map();
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupSidebar();
        this.setupGlobalSearch();
        this.setupProfileDropdown();
        this.setupFAB();
    }

    setupNavigation() {
        // Setup navigation links
        document.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                this.navigateTo(page);
            });
        });

        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.page) {
                this.navigateTo(e.state.page, false);
            }
        });
    }

    setupSidebar() {
        const sidebarToggle = document.getElementById('sidebar-toggle');
        const sidebar = document.getElementById('sidebar');

        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });
        }
    }

    setupGlobalSearch() {
        const searchInput = document.getElementById('global-search');
        if (searchInput) {
            const debouncedSearch = window.utils.debounce((query) => {
                this.performGlobalSearch(query, false);
            }, 300);

            searchInput.addEventListener('input', (e) => {
                debouncedSearch(e.target.value);
            });

            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.performGlobalSearch(e.target.value, true);
                }
            });
        }
    }

    setupProfileDropdown() {
        const profileBtn = document.getElementById('profile-btn');
        const profileMenu = document.getElementById('profile-menu');

        if (profileBtn && profileMenu) {
            profileBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                profileMenu.classList.toggle('active');
            });
        }
    }

    setupFAB() {
        const fab = document.getElementById('add-item-fab');
        if (fab) {
            fab.addEventListener('click', () => {
                if (window.InventoryManager) {
                    window.InventoryManager.showAddItemModal();
                } else if (window.UIComponents) {
                    window.UIComponents.showInfoToast('Inventory manager not loaded', 'Info');
                }
            });
        }
    }

    async navigateTo(page, updateHistory = true) {
        try {
            // Show loading state
            this.showLoadingState();

            // Update current page
            const previousPage = this.currentPage;
            this.currentPage = page;

            // Update active nav link
            this.updateActiveNavLink(page);

            // Load page content
            const content = await this.loadPageContent(page);
            
            // Render content
            this.renderPageContent(content);

            // Update browser history
            if (updateHistory) {
                history.pushState({ page }, '', `#${page}`);
            }

            // Update page title
            document.title = `${this.getPageTitle(page)} - StockFlow`;

            // Hide loading state
            this.hideLoadingState();

            // Trigger page change event
            this.triggerPageChangeEvent(page, previousPage);

        } catch (error) {
            console.error('Navigation error:', error);
            if (window.UIComponents) {
                window.UIComponents.showErrorToast('Failed to load page', 'Navigation Error');
            }
            this.hideLoadingState();
        }
    }

    updateActiveNavLink(page) {
        // Remove active class from all nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to current page link
        const currentLink = document.querySelector(`[data-page="${page}"]`);
        if (currentLink) {
            currentLink.classList.add('active');
        }
    }

    async loadPageContent(page) {
        // Check cache first
        if (this.pageCache.has(page)) {
            return this.pageCache.get(page);
        }

        let content = '';

        switch (page) {
            case 'dashboard':
                content = await this.loadDashboard();
                break;
            case 'inventory':
                content = await this.loadInventory();
                break;
            case 'categories':
                content = await this.loadCategories();
                break;
            case 'suppliers':
                content = await this.loadSuppliers();
                break;
            case 'stock-transactions':
                content = await this.loadTransactions();
                break;
            case 'reports':
                content = await this.loadReports();
                break;
            case 'settings':
                content = await this.loadSettings();
                break;
            default:
                content = await this.loadDashboard();
        }

        // Cache the content
        this.pageCache.set(page, content);
        return content;
    }

    async loadDashboard() {
        const stats = this.app.calculateDashboardStats();
        const lowStockItems = this.app.getLowStockItems();
        
        return `
            <div class="page-header fade-in">
                <h1>Dashboard</h1>
                <p>Welcome back! Here's what's happening with your inventory.</p>
            </div>

            <div class="stats-grid">
                ${this.renderStatsCards(stats)}
            </div>

            <div class="dashboard-content">
                <div class="dashboard-left">
                    <div class="card">
                        <div class="card-header">
                            <h3>Category Overview</h3>
                        </div>
                        <div class="card-body">
                            ${this.renderCategoryOverview(stats.categoryStats)}
                        </div>
                    </div>
                </div>

                <div class="dashboard-right">
                    <div class="card">
                        <div class="card-header">
                            <h3>Low Stock Alerts</h3>
                        </div>
                        <div class="card-body">
                            ${this.renderLowStockAlerts(lowStockItems)}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    async loadInventory() {
        return `
            <div class="page-header">
                <h1>Inventory Management</h1>
                <p>Manage your product inventory and stock levels.</p>
            </div>
            <div id="inventory-content">
                <div class="loading-message">Loading inventory...</div>
            </div>
        `;
    }

    async loadCategories() {
        const categories = this.app.categories;
        
        return `
            <div class="page-header">
                <h1>Categories</h1>
                <p>Organize your products into categories for better management.</p>
            </div>

            <div class="page-actions">
                <button class="btn btn-primary" onclick="window.CategoryManager?.showAddCategoryModal()">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"/>
                    </svg>
                    Add Category
                </button>
            </div>

            <div class="categories-grid">
                ${categories.map(category => this.renderCategoryCard(category)).join('')}
            </div>
        `;
    }

    async loadSuppliers() {
        const suppliers = this.app.suppliers;
        
        return `
            <div class="page-header">
                <h1>Suppliers</h1>
                <p>Manage your supplier relationships and contacts.</p>
            </div>

            <div class="page-actions">
                <button class="btn btn-primary" onclick="window.SupplierManager?.showAddSupplierModal()">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6z"/>
                    </svg>
                    Add Supplier
                </button>
            </div>

            <div class="suppliers-grid">
                ${suppliers.map(supplier => this.renderSupplierCard(supplier)).join('')}
            </div>
        `;
    }

    async loadTransactions() {
        return `
            <div class="page-header">
                <h1>Stock Transactions</h1>
                <p>Record stock movements and track inventory changes with detailed transaction history.</p>
            </div>

            <div class="transaction-container">
                <div class="transaction-tabs">
                    <button class="tab-btn active" data-tab="in" onclick="window.NavigationManager.switchTransactionTab('in')">
                        <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/>
                        </svg>
                        Stock In
                        <span class="tab-description">Add inventory</span>
                    </button>
                    <button class="tab-btn" data-tab="out" onclick="window.NavigationManager.switchTransactionTab('out')">
                        <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clip-rule="evenodd"/>
                        </svg>
                        Stock Out
                        <span class="tab-description">Remove inventory</span>
                    </button>
                </div>

                <div class="transaction-form-card">
                    <div class="card">
                        <div class="card-header">
                            <h3 id="transaction-form-title">Record Stock In</h3>
                            <p class="form-description" id="transaction-form-description">Add products to your inventory</p>
                        </div>
                        <div class="card-body">
                            ${this.renderTransactionForm()}
                        </div>
                    </div>
                </div>

                <div class="transaction-history-card">
                    <div class="card">
                        <div class="card-header">
                            <h3>Transaction History</h3>
                            <div class="transaction-stats">
                                <span class="stat-item">
                                    <span class="stat-value">${this.app.transactions.length}</span>
                                    <span class="stat-label">Total</span>
                                </span>
                                <span class="stat-item">
                                    <span class="stat-value">${this.app.transactions.filter(t => t.type === 'in').length}</span>
                                    <span class="stat-label">Stock In</span>
                                </span>
                                <span class="stat-item">
                                    <span class="stat-value">${this.app.transactions.filter(t => t.type === 'out').length}</span>
                                    <span class="stat-label">Stock Out</span>
                                </span>
                            </div>
                        </div>
                        <div class="card-body">
                            ${this.renderTransactionHistory()}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    async loadReports() {
        const stats = this.app.calculateDashboardStats();
        const topProducts = this.app.getTopProductsByValue();
        
        return `
            <div class="page-header">
                <h1>Reports & Analytics</h1>
                <p>Insights and analytics for your inventory performance.</p>
            </div>

            <div class="reports-grid">
                <div class="card">
                    <div class="card-header">
                        <h3>Top Products by Value</h3>
                    </div>
                    <div class="card-body">
                        ${this.renderTopProducts(topProducts)}
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">
                        <h3>Category Performance</h3>
                    </div>
                    <div class="card-body">
                        ${this.renderCategoryPerformance(stats.categoryStats)}
                    </div>
                </div>
            </div>
        `;
    }

    async loadSettings() {
        return `
            <div class="page-header">
                <h1>Settings</h1>
                <p>Configure your application preferences and account settings.</p>
            </div>

            <div class="settings-grid">
                <div class="card">
                    <div class="card-header">
                        <h3>Profile Settings</h3>
                    </div>
                    <div class="card-body">
                        ${this.renderProfileSettings()}
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">
                        <h3>Application Settings</h3>
                    </div>
                    <div class="card-body">
                        ${this.renderAppSettings()}
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">
                        <h3>Data Management</h3>
                    </div>
                    <div class="card-body">
                        ${this.renderDataManagement()}
                    </div>
                </div>
            </div>
        `;
    }

    renderPageContent(content) {
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = content;
            mainContent.classList.add('fade-in');
            
            // Initialize page-specific functionality
            this.initializePageComponents();
        }
    }

    initializePageComponents() {
        // Initialize components based on current page
        switch (this.currentPage) {
            case 'inventory':
                // Initialize inventory manager
                setTimeout(() => {
                    if (window.InventoryManager) {
                        window.InventoryManager.initializePage();
                    }
                }, 100);
                break;
            case 'dashboard':
                // Initialize dashboard animations
                this.animateStatsCards();
                break;
            case 'stock-transactions':
                // Initialize transaction handlers
                this.setupTransactionHandlers();
                break;
        }
    }

    renderStatsCards(stats) {
        return `
            <div class="stat-card slide-up" style="animation-delay: 0.1s">
                <div class="stat-icon primary">
                    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20 7h-3V6a3 3 0 0 0-3-3h-4a3 3 0 0 0-3 3v1H4a1 1 0 0 0 0 2h1v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9h1a1 1 0 0 0 0-2Z"/>
                    </svg>
                </div>
                <div class="stat-info">
                    <div class="stat-value" data-target="${stats.totalProducts}">0</div>
                    <div class="stat-label">Total Products</div>
                </div>
            </div>

            <div class="stat-card slide-up" style="animation-delay: 0.2s">
                <div class="stat-icon warning">
                    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2L2 22h20L12 2zm0 3.236L19.382 20H4.618L12 5.236zM11 14h2v2h-2v-2zm0-6h2v4h-2V8z"/>
                    </svg>
                </div>
                <div class="stat-info">
                    <div class="stat-value" data-target="${stats.lowStockItems}">0</div>
                    <div class="stat-label">Low Stock Items</div>
                </div>
            </div>

            <div class="stat-card slide-up" style="animation-delay: 0.3s">
                <div class="stat-icon success">
                    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                </div>
                <div class="stat-info">
                    <div class="stat-value" data-target="${stats.totalValue}" data-currency="true">$0</div>
                    <div class="stat-label">Total Value</div>
                </div>
            </div>

            <div class="stat-card slide-up" style="animation-delay: 0.4s">
                <div class="stat-icon info">
                    <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                    </svg>
                </div>
                <div class="stat-info">
                    <div class="stat-value" data-target="${stats.activeSuppliers}">0</div>
                    <div class="stat-label">Active Suppliers</div>
                </div>
            </div>
        `;
    }

    renderCategoryOverview(categoryStats) {
        if (!categoryStats || categoryStats.length === 0) {
            return '<p class="text-center text-muted">No categories available</p>';
        }

        return categoryStats.map(category => `
            <div class="category-stat">
                <div class="category-info">
                    <span class="category-name">${category.name}</span>
                </div>
                <div class="category-numbers">
                    <div class="item-count">${category.itemCount} items</div>
                    <div class="total-value">${window.utils.formatCurrency(category.totalValue)}</div>
                </div>
            </div>
        `).join('');
    }

    renderLowStockAlerts(lowStockItems) {
        if (!lowStockItems || lowStockItems.length === 0) {
            return '<p class="text-center text-muted">No low stock alerts! All items are well stocked.</p>';
        }

        return lowStockItems.slice(0, 5).map(item => {
            const category = this.app.categories.find(c => c.id === item.categoryId);
            const status = this.app.getStockStatus(item.quantity, item.reorderLevel);
            
            return `
                <div class="low-stock-item">
                    <div class="item-info">
                        <div class="item-name">${item.name}</div>
                        <div class="item-meta">${category?.name || 'Uncategorized'} • SKU: ${item.sku}</div>
                    </div>
                    <div class="item-status">
                        <div class="quantity-info">
                            <span class="current-qty">${item.quantity}</span>
                            <span class="reorder-level">/ ${item.reorderLevel}</span>
                        </div>
                        ${this.app.getStatusBadge(status)}
                    </div>
                </div>
            `;
        }).join('');
    }

    renderTopProducts(topProducts) {
        if (!topProducts || topProducts.length === 0) {
            return '<p class="text-center text-muted">No products available</p>';
        }

        return topProducts.map((product, index) => `
            <div class="product-stat">
                <div class="rank">#${index + 1}</div>
                <div class="product-info">
                    <div class="product-name">${product.name}</div>
                    <div class="product-sku">${product.sku}</div>
                </div>
                <div class="product-value">
                    <div class="total-value">${window.utils.formatCurrency(product.totalValue)}</div>
                    <div class="unit-price">${product.quantity} × ${window.utils.formatCurrency(product.unitPrice)}</div>
                </div>
            </div>
        `).join('');
    }

    renderCategoryPerformance(categoryStats) {
        if (!categoryStats || categoryStats.length === 0) {
            return '<p class="text-center text-muted">No category data available</p>';
        }

        return categoryStats.map(category => `
            <div class="category-performance">
                <div class="category-header">
                    <span class="category-name">${category.name}</span>
                </div>
                <div class="category-metrics">
                    <div class="metric">
                        <span class="metric-label">Products</span>
                        <span class="metric-value">${category.itemCount}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Value</span>
                        <span class="metric-value">${window.utils.formatCurrency(category.totalValue)}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderProfileSettings() {
        const user = this.app.currentUser;
        return `
            <div class="form-group">
                <label for="profile-name">Full Name</label>
                <input type="text" id="profile-name" value="${user?.name || ''}" placeholder="Enter your full name">
            </div>
            <div class="form-group">
                <label for="profile-email">Email Address</label>
                <input type="email" id="profile-email" value="${user?.email || ''}" placeholder="Enter your email">
            </div>
            <div class="form-group">
                <label for="profile-company">Company Name</label>
                <input type="text" id="profile-company" placeholder="Enter your company name">
            </div>
            <button class="btn btn-primary" onclick="window.UIComponents?.showSuccessToast('Profile settings saved!')">
                Save Changes
            </button>
        `;
    }

    renderAppSettings() {
        return `
            <div class="form-group">
                <label for="app-currency">Default Currency</label>
                <select id="app-currency" class="form-control">
                    <option value="USD" selected>US Dollar ($)</option>
                    <option value="EUR">Euro (€)</option>
                    <option value="GBP">British Pound (£)</option>
                    <option value="INR">Indian Rupee (₹)</option>
                </select>
            </div>
            <div class="form-group">
                <label for="app-language">Language</label>
                <select id="app-language" class="form-control">
                    <option value="en" selected>English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                </select>
            </div>
            <div class="form-group">
                <label class="checkbox-label">
                    <input type="checkbox" checked>
                    <span class="checkmark"></span>
                    Enable email notifications for low stock
                </label>
            </div>
            <div class="form-group">
                <label class="checkbox-label">
                    <input type="checkbox" checked>
                    <span class="checkmark"></span>
                    Show dashboard animations
                </label>
            </div>
            <button class="btn btn-primary" onclick="window.UIComponents?.showSuccessToast('App settings saved!')">
                Save Settings
            </button>
        `;
    }

    renderDataManagement() {
        return `
            <p class="text-muted">Manage your inventory data and application settings.</p>
            <div class="data-actions" style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                <button class="btn btn-secondary" onclick="window.app?.exportData()">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"/>
                    </svg>
                    Export Data
                </button>
                <button class="btn btn-danger" onclick="window.app?.resetData()">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd"/>
                    </svg>
                    Reset All Data
                </button>
            </div>
        `;
    }

    renderTransactionForm() {
        return `
            <div class="transaction-form">
                <input type="hidden" id="transaction-type" value="in">
                
                <div class="form-row" style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 1rem; align-items: end;">
                    <div class="form-group">
                        <label>Select Product</label>
                        <select id="transaction-product" class="form-control">
                            <option value="">Choose a product</option>
                            ${this.app.inventory.map(item => `
                                <option value="${item.id}" data-current-stock="${item.quantity}">${item.name} (${item.sku}) - Stock: ${item.quantity}</option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Quantity</label>
                        <input type="number" id="transaction-quantity" class="form-control" min="1" placeholder="0">
                        <small id="quantity-helper" class="form-text"></small>
                    </div>
                    <div class="form-group">
                        <label>Reference</label>
                        <input type="text" id="transaction-reference" class="form-control" placeholder="REF-001">
                    </div>
                    <button class="btn btn-primary" onclick="window.NavigationManager?.recordTransaction()">Record</button>
                </div>
                <div class="form-row" style="display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 1rem;">
                    <div class="form-group">
                        <label id="transaction-reason-label">Reason (optional)</label>
                        <select id="transaction-reason" class="form-control">
                            <option value="">Select reason</option>
                            <option value="Purchase Order">Purchase Order</option>
                            <option value="Customer Order">Customer Order</option>
                            <option value="Return to Supplier">Return to Supplier</option>
                            <option value="Damage/Loss">Damage/Loss</option>
                            <option value="Adjustment">Adjustment</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Date</label>
                        <input type="date" id="transaction-date" class="form-control" value="${new Date().toISOString().split('T')[0]}">
                    </div>
                </div>
                <div class="form-group" style="margin-top: 1rem;">
                    <label>Notes (Optional)</label>
                    <textarea id="transaction-notes" rows="2" class="form-control" placeholder="Add notes about this transaction..."></textarea>
                </div>
            </div>
        `;
    }

    setupTransactionHandlers() {
        // Setup product selection change handler
        const productSelect = document.getElementById('transaction-product');
        const quantityInput = document.getElementById('transaction-quantity');
        const quantityHelper = document.getElementById('quantity-helper');

        if (productSelect && quantityInput) {
            productSelect.addEventListener('change', () => {
                const selectedOption = productSelect.selectedOptions[0];
                const currentStock = selectedOption ? parseInt(selectedOption.dataset.currentStock) : 0;
                const transactionType = document.getElementById('transaction-type').value;
                
                if (transactionType === 'out' && currentStock === 0) {
                    quantityHelper.textContent = 'No stock available for this product';
                    quantityHelper.style.color = 'var(--danger)';
                    quantityInput.max = 0;
                    quantityInput.value = ''; // Clear any existing value
                } else if (transactionType === 'out') {
                    quantityHelper.textContent = `Available stock: ${currentStock}`;
                    quantityHelper.style.color = 'var(--text-muted)';
                    quantityInput.max = currentStock;
                } else {
                    quantityHelper.textContent = `Current stock: ${currentStock}`;
                    quantityHelper.style.color = 'var(--text-muted)';
                    quantityInput.removeAttribute('max');
                }
            });

            quantityInput.addEventListener('input', () => {
                const transactionType = document.getElementById('transaction-type').value;
                const selectedOption = productSelect.selectedOptions[0];
                const currentStock = selectedOption ? parseInt(selectedOption.dataset.currentStock) : 0;
                let quantity = parseInt(quantityInput.value) || 0;

                if (transactionType === 'out') {
                    if (currentStock === 0) {
                        quantityHelper.textContent = 'No stock available for this product';
                        quantityHelper.style.color = 'var(--danger)';
                        quantityInput.style.borderColor = 'var(--danger)';
                        // Clear the input if trying to enter any value when no stock
                        if (quantity > 0) {
                            quantityInput.value = '';
                        }
                    } else if (quantity > currentStock) {
                        quantityHelper.textContent = `Cannot exceed available stock (${currentStock})`;
                        quantityHelper.style.color = 'var(--danger)';
                        quantityInput.style.borderColor = 'var(--danger)';
                        // Prevent entering more than available stock
                        quantityInput.value = quantityInput.value.slice(0, -1);
                    } else if (quantity > 0) {
                        quantityHelper.textContent = `Available stock: ${currentStock}`;
                        quantityHelper.style.color = 'var(--success)';
                        quantityInput.style.borderColor = 'var(--success)';
                    } else {
                        quantityHelper.textContent = `Available stock: ${currentStock}`;
                        quantityHelper.style.color = 'var(--text-muted)';
                        quantityInput.style.borderColor = 'var(--border)';
                    }
                } else {
                    // Stock in - no restrictions
                    if (quantity > 0) {
                        quantityHelper.textContent = `Current stock: ${currentStock}`;
                        quantityHelper.style.color = 'var(--text-muted)';
                        quantityInput.style.borderColor = 'var(--success)';
                    } else {
                        quantityHelper.textContent = `Current stock: ${currentStock}`;
                        quantityHelper.style.color = 'var(--text-muted)';
                        quantityInput.style.borderColor = 'var(--border)';
                    }
                }
            });
        }
    }

    switchTransactionTab(tabType) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tabType}"]`).classList.add('active');

        // Update hidden input
        document.getElementById('transaction-type').value = tabType;

        // Update form title and description
        const formTitle = document.getElementById('transaction-form-title');
        const formDescription = document.getElementById('transaction-form-description');
        const quantityInput = document.getElementById('transaction-quantity');
        const reasonLabel = document.getElementById('transaction-reason-label');
        const reasonSelect = document.getElementById('transaction-reason');

        if (tabType === 'in') {
            formTitle.textContent = 'Record Stock In';
            formDescription.textContent = 'Add products to your inventory';
            quantityInput.removeAttribute('max');
            quantityInput.placeholder = 'Enter quantity to add';
            if (reasonLabel) {
                reasonLabel.textContent = 'Reason (optional)';
            }
            if (reasonSelect) {
                reasonSelect.required = false;
            }
        } else {
            formTitle.textContent = 'Record Stock Out';
            formDescription.textContent = 'Remove products from your inventory';
            quantityInput.placeholder = 'Enter quantity to remove';
            if (reasonLabel) {
                reasonLabel.textContent = 'Reason (required for stock out)';
            }
            if (reasonSelect) {
                reasonSelect.required = true;
            }
        }

        // Clear form
        this.clearTransactionForm();

        // Re-evaluate quantity helper with the new mode
        const productSelect = document.getElementById('transaction-product');
        if (productSelect) {
            productSelect.dispatchEvent(new Event('change'));
        }
    }

    clearTransactionForm() {
        document.getElementById('transaction-product').value = '';
        document.getElementById('transaction-quantity').value = '';
        document.getElementById('transaction-reference').value = '';
        const reasonSelect = document.getElementById('transaction-reason');
        if (reasonSelect) {
            reasonSelect.value = '';
        }
        const dateInput = document.getElementById('transaction-date');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
        document.getElementById('transaction-notes').value = '';
        const quantityHelper = document.getElementById('quantity-helper');
        if (quantityHelper) {
            quantityHelper.textContent = '';
        }
    }

    recordTransaction() {
        const productId = document.getElementById('transaction-product')?.value;
        const quantity = parseInt(document.getElementById('transaction-quantity')?.value);
        const reference = document.getElementById('transaction-reference')?.value || `REF-${Date.now().toString().slice(-6)}`;
        const notes = document.getElementById('transaction-notes')?.value;
        const transactionType = document.getElementById('transaction-type')?.value;
        const reason = document.getElementById('transaction-reason')?.value;
        const date = document.getElementById('transaction-date')?.value;

        // Validation
        if (!productId || !quantity || quantity <= 0) {
            if (window.UIComponents) {
                window.UIComponents.showErrorToast('Please select a product and enter a valid quantity', 'Validation Error');
            }
            return;
        }

        const product = this.app.inventory.find(item => item.id === parseInt(productId));
        if (!product) {
            if (window.UIComponents) {
                window.UIComponents.showErrorToast('Product not found', 'Error');
            }
            return;
        }

        // Require a reason for stock out to keep history meaningful
        if (transactionType === 'out' && !reason) {
            if (window.UIComponents) {
                window.UIComponents.showWarningToast('Please provide a reason for stock out', 'Validation');
            }
            return;
        }

        // Additional validation for stock out
        if (transactionType === 'out') {
            if (product.quantity === 0) {
                if (window.UIComponents) {
                    window.UIComponents.showErrorToast(
                        `Cannot remove stock from "${product.name}". No stock available.`,
                        'Out of Stock'
                    );
                }
                return;
            }

            if (quantity > product.quantity) {
                if (window.UIComponents) {
                    window.UIComponents.showErrorToast(
                        `Cannot remove ${quantity} units from "${product.name}". Only ${product.quantity} units available in stock.`,
                        'Insufficient Stock'
                    );
                }
                return;
            }

            // Double check to prevent any negative stock
            if ((product.quantity - quantity) < 0) {
                if (window.UIComponents) {
                    window.UIComponents.showErrorToast(
                        `This transaction would result in negative stock. Current stock: ${product.quantity}, Requested: ${quantity}`,
                        'Invalid Transaction'
                    );
                }
                return;
            }
        }

        // Update inventory
        if (transactionType === 'in') {
            product.quantity += quantity;
        } else {
            product.quantity -= quantity;
        }

        // Create transaction record
        const transaction = {
            id: Date.now(),
            productId: parseInt(productId),
            productName: product.name,
            productSku: product.sku,
            quantity: quantity,
            type: transactionType,
            reason: transactionType === 'out' ? reason : null,
            reference: reference,
            notes: notes,
            date: date || new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString(),
            previousStock: transactionType === 'in' ? product.quantity - quantity : product.quantity + quantity,
            newStock: product.quantity
        };

        // Add to transactions array
        this.app.transactions = this.app.transactions || [];
        this.app.transactions.unshift(transaction); // Add to beginning for recent-first display

        // Save data
        this.app.saveData('inventory', this.app.inventory);
        this.app.saveData('transactions', this.app.transactions);

        // Show success message
        const actionText = transactionType === 'in' ? 'added to' : 'removed from';
        const statusText = transactionType === 'in' ? 'Stock In Recorded' : 'Stock Out Recorded';
        
        if (window.UIComponents) {
            window.UIComponents.showSuccessToast(
                `${quantity} units ${actionText} ${product.name}. Current stock: ${product.quantity}`,
                statusText
            );
        }

        // Clear form and refresh
        this.clearTransactionForm();
        
        // Refresh the transaction history display
        setTimeout(() => {
            const historyContainer = document.querySelector('.transaction-history-card .card-body');
            if (historyContainer) {
                historyContainer.innerHTML = this.renderTransactionHistory();
            }
            
            // Update transaction stats
            const statsContainer = document.querySelector('.transaction-stats');
            if (statsContainer) {
                statsContainer.innerHTML = `
                    <span class="stat-item">
                        <span class="stat-value">${this.app.transactions.length}</span>
                        <span class="stat-label">Total</span>
                    </span>
                    <span class="stat-item">
                        <span class="stat-value">${this.app.transactions.filter(t => t.type === 'in').length}</span>
                        <span class="stat-label">Stock In</span>
                    </span>
                    <span class="stat-item">
                        <span class="stat-value">${this.app.transactions.filter(t => t.type === 'out').length}</span>
                        <span class="stat-label">Stock Out</span>
                    </span>
                `;
            }
        }, 100);

        // Refresh navigation cache to update dashboard
        this.clearCache();
    }

    renderTransactionHistory() {
        if (!this.app.transactions || this.app.transactions.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-icon">
                        <svg width="64" height="64" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
                        </svg>
                    </div>
                    <h3>No transactions yet</h3>
                    <p>Start by recording your first stock movement using the form above.</p>
                </div>
            `;
        }

        return `
            <div class="transaction-list">
                ${this.app.transactions.slice(0, 10).map(transaction => `
                    <div class="transaction-item ${transaction.type}">
                        <div class="transaction-icon">
                            ${transaction.type === 'in' ? 
                                '<svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20"><path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"/></svg>' :
                                '<svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20"><path d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z"/></svg>'
                            }
                        </div>
                        <div class="transaction-details">
                            <div class="transaction-header">
                                <span class="transaction-type">${transaction.type === 'in' ? 'Stock In' : 'Stock Out'}</span>
                                <span class="transaction-date">${window.utils.formatDate(transaction.timestamp)}</span>
                            </div>
                            <div class="transaction-product">
                                <strong>${transaction.productName}</strong> (${transaction.productSku})
                            </div>
                            <div class="transaction-quantity">
                                ${transaction.type === 'in' ? '+' : '-'}${transaction.quantity} units
                                <span class="stock-change">
                                    ${transaction.previousStock} → ${transaction.newStock}
                                </span>
                            </div>
                            ${transaction.reason ? `<div class="transaction-reason">Reason: ${transaction.reason}</div>` : ''}
                            ${transaction.notes ? `<div class="transaction-notes">${transaction.notes}</div>` : ''}
                            <div class="transaction-reference">Ref: ${transaction.reference}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            ${this.app.transactions.length > 10 ? `
                <div class="transaction-footer">
                    <p class="text-muted">Showing 10 most recent transactions out of ${this.app.transactions.length} total</p>
                </div>
            ` : ''}
        `;
    }

    renderCategoryCard(category) {
        const itemCount = this.app.inventory.filter(item => item.categoryId === category.id).length;
        
        return `
            <div class="category-card slide-up">
                <div class="category-info">
                    <h3>${category.name}</h3>
                    <p>${itemCount} products</p>
                    <div class="category-actions">
                        <button class="btn-sm btn-secondary" onclick="window.CategoryManager?.editCategory(${category.id})">Edit</button>
                    </div>
                </div>
            </div>
        `;
    }

    renderSupplierCard(supplier) {
        const productCount = this.app.inventory.filter(item => item.supplierId === supplier.id).length;
        
        return `
            <div class="supplier-card slide-up">
                <div class="supplier-header">
                    <h3>${supplier.name}</h3>
                    <div class="supplier-badge">${productCount} products</div>
                </div>
                <div class="supplier-info">
                    <p class="supplier-contact">📧 ${supplier.email}</p>
                    <p class="supplier-contact">📞 ${supplier.phone}</p>
                    <p class="supplier-address">📍 ${supplier.address || 'No address provided'}</p>
                </div>
                <div class="supplier-actions">
                    <button class="btn-sm btn-secondary" onclick="window.SupplierManager?.editSupplier(${supplier.id})">Edit</button>
                    <button class="btn-sm btn-primary" onclick="window.SupplierManager?.viewProducts(${supplier.id})">View Products</button>
                </div>
            </div>
        `;
    }

    showLoadingState() {
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = `
                <div class="loading-spinner">
                    <div class="spinner"></div>
                    <p>Loading...</p>
                </div>
            `;
        }
    }

    hideLoadingState() {
        // Loading state is hidden when content is rendered
    }

    animateStatsCards() {
        setTimeout(() => {
            document.querySelectorAll('.stat-value[data-target]').forEach(counter => {
                const target = parseInt(counter.dataset.target);
                const isCurrency = counter.hasAttribute('data-currency');
                this.animateCounter(counter, target, isCurrency);
            });
        }, 500);
    }

    animateCounter(element, target, isCurrency = false) {
        const duration = 1000;
        const increment = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                element.textContent = isCurrency ? 
                    window.utils.formatCurrency(Math.floor(current)) : 
                    Math.floor(current).toLocaleString();
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = isCurrency ? 
                    window.utils.formatCurrency(target) : 
                    target.toLocaleString();
            }
        };
        
        updateCounter();
    }

    performGlobalSearch(query, showNotification = false) {
        if (!query.trim()) {
            if (showNotification && window.UIComponents) {
                window.UIComponents.showWarningToast('Please enter a search term', 'Search');
            }
            return;
        }

        const results = this.app.searchInventory(query);
        
        // Show notification only when Enter is pressed or explicitly requested
        if (showNotification && window.UIComponents) {
            if (results.length > 0) {
                window.UIComponents.showSuccessToast(`Found ${results.length} result${results.length > 1 ? 's' : ''} for "${query}"`, 'Search Results');
            } else {
                window.UIComponents.showWarningToast(`No results found for "${query}"`, 'Search Results');
            }
        }

        // Navigate to inventory page with search results
        if (results.length > 0 && this.currentPage !== 'inventory') {
            this.navigateTo('inventory');
            // Apply search filter after navigation
            setTimeout(() => {
                const searchInput = document.getElementById('inventory-search');
                if (searchInput) {
                    searchInput.value = query;
                    if (window.InventoryManager) {
                        window.InventoryManager.filterInventory();
                    }
                }
            }, 500);
        } else if (this.currentPage === 'inventory') {
            // If already on inventory page, just apply the filter
            const searchInput = document.getElementById('inventory-search');
            if (searchInput) {
                searchInput.value = query;
                if (window.InventoryManager) {
                    window.InventoryManager.filterInventory();
                }
            }
        }
    }

    getPageTitle(page) {
        const titles = {
            'dashboard': 'Dashboard',
            'inventory': 'Inventory',
            'categories': 'Categories',
            'suppliers': 'Suppliers',
            'stock-transactions': 'Stock Transactions',
            'reports': 'Reports',
            'settings': 'Settings'
        };
        return titles[page] || 'Dashboard';
    }

    triggerPageChangeEvent(newPage, oldPage) {
        const event = new CustomEvent('pageChange', {
            detail: { newPage, oldPage }
        });
        document.dispatchEvent(event);
    }

    clearCache() {
        this.pageCache.clear();
    }
}

// ===== INITIALIZE NAVIGATION MANAGER =====
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.app) {
            window.NavigationManager = new NavigationManager(window.app);
        }
    }, 100);
});