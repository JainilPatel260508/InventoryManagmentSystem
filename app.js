// ===== MAIN APPLICATION CLASS =====
class InventoryApp {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'dashboard';
        this.inventory = this.loadData('inventory') || [];
        this.categories = this.loadData('categories') || [
            { id: 1, name: 'Electronics', color: '#1A73E8' },
            { id: 2, name: 'Clothing', color: '#10B981' },
            { id: 3, name: 'Books', color: '#F59E0B' },
            { id: 4, name: 'Food & Beverages', color: '#EF4444' },
            { id: 5, name: 'Home & Garden', color: '#8B5CF6' }
        ];
        this.suppliers = this.loadData('suppliers') || [
            { 
                id: 1, 
                name: 'Tech Solutions Inc.', 
                email: 'contact@techsolutions.com', 
                phone: '(555) 123-4567',
                address: '123 Tech Street, Silicon Valley, CA 94102'
            },
            { 
                id: 2, 
                name: 'Global Suppliers Ltd.', 
                email: 'info@globalsuppliers.com', 
                phone: '(555) 987-6543',
                address: '456 Commerce Ave, New York, NY 10001'
            }
        ];
        this.transactions = this.loadData('transactions') || [];
        this.init();
    }

    // ===== DATA PERSISTENCE =====
    saveData(key, data) {
        try {
            localStorage.setItem(`stockflow_${key}`, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving data:', error);
        }
    }

    loadData(key) {
        try {
            const data = localStorage.getItem(`stockflow_${key}`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading data:', error);
            return null;
        }
    }

    // ===== INITIALIZATION =====
    init() {
        this.addSampleData();
        this.setupEventListeners();
        this.checkAuthState();
    }

    addSampleData() {
        if (this.inventory.length === 0) {
            this.inventory = [
                {
                    id: 1,
                    name: 'iPhone 14 Pro',
                    sku: 'IPHONE14PRO-256',
                    categoryId: 1,
                    quantity: 25,
                    reorderLevel: 10,
                    unitPrice: 999.99,
                    supplierId: 1,
                    description: 'Latest iPhone model with Pro features and 256GB storage',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    name: 'Samsung Galaxy S23',
                    sku: 'GALAXY-S23-128',
                    categoryId: 1,
                    quantity: 5,
                    reorderLevel: 15,
                    unitPrice: 849.99,
                    supplierId: 2,
                    description: 'High-end Android smartphone with 128GB storage',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 3,
                    name: 'MacBook Pro 16"',
                    sku: 'MBP16-2023-M2',
                    categoryId: 1,
                    quantity: 0,
                    reorderLevel: 5,
                    unitPrice: 2499.99,
                    supplierId: 1,
                    description: 'Professional laptop for developers with M2 chip',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 4,
                    name: 'Nike Air Max 270',
                    sku: 'NIKE-AM270-BLK',
                    categoryId: 2,
                    quantity: 30,
                    reorderLevel: 12,
                    unitPrice: 129.99,
                    supplierId: 2,
                    description: 'Comfortable running shoes in black color',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 5,
                    name: 'JavaScript: The Good Parts',
                    sku: 'BOOK-JS-GOODPARTS',
                    categoryId: 3,
                    quantity: 8,
                    reorderLevel: 20,
                    unitPrice: 29.99,
                    supplierId: 1,
                    description: 'Classic programming book by Douglas Crockford',
                    status: 'active',
                    createdAt: new Date().toISOString()
                }
            ];
            this.saveData('inventory', this.inventory);
        }
    }

    // ===== EVENT LISTENERS =====
    setupEventListeners() {
        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Global click handlers
        document.addEventListener('click', (e) => this.handleGlobalClick(e));
        
        // Window resize for responsive adjustments
        window.addEventListener('resize', () => this.handleResize());
    }

    handleKeyboard(e) {
        // Escape to close modals and dropdowns
        if (e.key === 'Escape') {
            this.closeModal();
            document.getElementById('profile-menu')?.classList.remove('active');
            document.getElementById('sidebar')?.classList.remove('active');
        }

        // Ctrl+K for search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('global-search')?.focus();
        }

        // Ctrl+N for new item
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            if (window.InventoryManager) {
                window.InventoryManager.showAddItemModal();
            }
        }
    }

    handleGlobalClick(e) {
        // Close dropdowns when clicking outside
        if (!e.target.closest('.profile-dropdown')) {
            document.getElementById('profile-menu')?.classList.remove('active');
        }

        // Close sidebar on mobile when clicking outside
        if (window.innerWidth <= 768 && !e.target.closest('.sidebar') && !e.target.closest('.sidebar-toggle')) {
            document.getElementById('sidebar')?.classList.remove('active');
        }

        // Close modals when clicking on backdrop
        if (e.target.classList.contains('modal-backdrop')) {
            this.closeModal();
        }
    }

    handleResize() {
        // Auto-close sidebar on desktop
        if (window.innerWidth > 768) {
            document.getElementById('sidebar')?.classList.remove('active');
        }
    }

    // ===== AUTHENTICATION STATE =====
    checkAuthState() {
        const user = this.loadData('currentUser');
        if (user) {
            this.currentUser = user;
            this.showMainApp();
        } else {
            this.showLoginPage();
        }
    }

    showLoginPage() {
        const loginPage = document.getElementById('login-page');
        const mainApp = document.getElementById('main-app');
        
        if (loginPage && mainApp) {
            loginPage.classList.add('active');
            mainApp.classList.remove('active');
        }
    }

    showMainApp() {
        const loginPage = document.getElementById('login-page');
        const mainApp = document.getElementById('main-app');
        
        if (loginPage && mainApp) {
            loginPage.classList.remove('active');
            mainApp.classList.add('active');
            
            // Update user info in navbar
            this.updateUserInfo();
            
            // Load initial page
            setTimeout(() => {
                if (window.NavigationManager) {
                    window.NavigationManager.navigateTo('dashboard');
                }
            }, 100);
        }
    }

    updateUserInfo() {
        if (this.currentUser) {
            const userAvatar = document.getElementById('user-avatar');
            const userName = document.getElementById('user-name');
            
            if (userAvatar && userName) {
                const initials = this.currentUser.name
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase();
                    
                userAvatar.textContent = initials;
                userName.textContent = this.currentUser.name;
            }
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('stockflow_currentUser');
        this.showLoginPage();
        
        if (window.UIComponents) {
            window.UIComponents.showSuccessToast('Logged out successfully');
        }
    }

    // ===== MODAL MANAGEMENT =====
    closeModal() {
        const modalBackdrop = document.querySelector('.modal-backdrop');
        if (modalBackdrop) {
            modalBackdrop.classList.remove('active');
            setTimeout(() => {
                document.getElementById('modal-container').innerHTML = '';
            }, 300);
        }
    }

    // ===== UTILITY METHODS =====
    generateSKU() {
        return 'SKU-' + Date.now().toString().slice(-6) + Math.random().toString(36).substr(2, 3).toUpperCase();
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    }

    getStockStatus(quantity, reorderLevel) {
        if (quantity === 0) return 'out-of-stock';
        if (quantity <= reorderLevel) return 'low-stock';
        return 'in-stock';
    }

    getStatusBadge(status) {
        const badges = {
            'in-stock': '<span class="badge badge-success">In Stock</span>',
            'low-stock': '<span class="badge badge-warning">Low Stock</span>',
            'out-of-stock': '<span class="badge badge-danger">Out of Stock</span>'
        };
        return badges[status] || '';
    }

    calculateDashboardStats() {
        const totalProducts = this.inventory.length;
        const lowStockItems = this.inventory.filter(item => 
            item.quantity <= item.reorderLevel && item.quantity > 0
        ).length;
        const outOfStockItems = this.inventory.filter(item => item.quantity === 0).length;
        const totalValue = this.inventory.reduce((sum, item) => 
            sum + (item.quantity * item.unitPrice), 0
        );

        return {
            totalProducts,
            lowStockItems: lowStockItems + outOfStockItems,
            totalValue: Math.round(totalValue),
            activeSuppliers: this.suppliers.length,
            categoryStats: this.getCategoryStats()
        };
    }

    getCategoryStats() {
        return this.categories.map(category => {
            const items = this.inventory.filter(item => item.categoryId === category.id);
            const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
            
            return {
                ...category,
                itemCount: items.length,
                totalValue
            };
        });
    }

    getTopProductsByValue(limit = 5) {
        return [...this.inventory]
            .map(item => ({
                ...item,
                totalValue: item.quantity * item.unitPrice
            }))
            .sort((a, b) => b.totalValue - a.totalValue)
            .slice(0, limit);
    }

    getLowStockItems() {
        return this.inventory.filter(item => item.quantity <= item.reorderLevel);
    }

    // ===== SEARCH FUNCTIONALITY =====
    searchInventory(query) {
        if (!query) return this.inventory;
        
        const searchTerm = query.toLowerCase();
        return this.inventory.filter(item =>
            item.name.toLowerCase().includes(searchTerm) ||
            item.sku.toLowerCase().includes(searchTerm) ||
            item.description.toLowerCase().includes(searchTerm)
        );
    }

    // ===== DATA EXPORT/IMPORT =====
    exportData() {
        try {
            const data = {
                inventory: this.inventory,
                categories: this.categories,
                suppliers: this.suppliers,
                transactions: this.transactions,
                exportDate: new Date().toISOString(),
                version: '1.0.0'
            };

            const dataStr = JSON.stringify(data, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `stockflow-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);
            
            if (window.UIComponents) {
                window.UIComponents.showSuccessToast('Data exported successfully!', 'Export Complete');
            }
        } catch (error) {
            console.error('Export failed:', error);
            if (window.UIComponents) {
                window.UIComponents.showErrorToast('Failed to export data', 'Export Error');
            }
        }
    }

    resetData() {
        if (window.UIComponents) {
            window.UIComponents.showConfirmDialog(
                'Reset All Data',
                'Are you sure you want to reset all data? This will delete all products, categories, suppliers, and transactions. This action cannot be undone.',
                () => {
                    try {
                        // Clear all data
                        localStorage.clear();
                        
                        // Show success message
                        if (window.UIComponents) {
                            window.UIComponents.showSuccessToast('All data has been reset successfully!', 'Reset Complete');
                        }
                        
                        // Reload the page after a short delay
                        setTimeout(() => {
                            window.location.reload();
                        }, 2000);
                        
                    } catch (error) {
                        console.error('Reset failed:', error);
                        if (window.UIComponents) {
                            window.UIComponents.showErrorToast('Failed to reset data', 'Reset Error');
                        }
                    }
                }
            );
        } else {
            // Fallback if UIComponents not available
            if (confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
                localStorage.clear();
                window.location.reload();
            }
        }
    }
}

// ===== GLOBAL UTILITY FUNCTIONS =====
window.utils = {
    formatCurrency: (amount) => new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount),

    formatDate: (date) => new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    }).format(new Date(date)),

    formatDateTime: (date) => new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(date)),

    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// ===== INITIALIZE APP =====
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new InventoryApp();
    window.app = app; // Make app globally accessible
});