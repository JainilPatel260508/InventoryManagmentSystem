// ===== INVENTORY MANAGER =====
class InventoryManager {
    constructor(app) {
        this.app = app;
        this.currentFilters = {
            search: '',
            category: '',
            status: '',
            sortBy: 'name',
            sortOrder: 'asc'
        };
        this.filteredItems = [];
        this.init();
    }

    init() {
        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupEventListeners());
        } else {
            this.setupEventListeners();
        }
    }

    setupEventListeners() {
        // Listen for page changes
        document.addEventListener('pageChange', (e) => {
            if (e.detail.newPage === 'inventory') {
                setTimeout(() => this.initializePage(), 100);
            }
        });
    }

    initializePage() {
        this.renderInventoryContent();
        this.setupInventoryControls();
    }

    renderInventoryContent() {
        const container = document.getElementById('inventory-content');
        if (!container) return;

        container.innerHTML = `
            <div class="inventory-controls">
                <div class="controls-left">
                    <div class="search-box">
                        <input type="text" id="inventory-search" placeholder="Search products, SKU..." class="form-control">
                        <svg class="search-icon" width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd"/>
                        </svg>
                    </div>
                </div>
                <div class="controls-right">
                    <select id="category-filter" class="form-control">
                        <option value="">All Categories</option>
                        ${this.app.categories.map(cat => 
                            `<option value="${cat.id}">${cat.name}</option>`
                        ).join('')}
                    </select>
                    <select id="status-filter" class="form-control">
                        <option value="">All Status</option>
                        <option value="in-stock">In Stock</option>
                        <option value="low-stock">Low Stock</option>
                        <option value="out-of-stock">Out of Stock</option>
                    </select>
                    <select id="sort-by" class="form-control">
                        <option value="name">Sort by Name</option>
                        <option value="sku">Sort by SKU</option>
                        <option value="quantity">Sort by Stock</option>
                        <option value="unitPrice">Sort by Price</option>
                        <option value="createdAt">Sort by Date</option>
                    </select>
                    <button class="btn btn-primary" onclick="window.InventoryManager.showAddItemModal()">
                        <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"/>
                        </svg>
                        Add Product
                    </button>
                </div>
            </div>

            <div id="inventory-table-container">
                ${this.renderInventoryTable()}
            </div>

            <div class="inventory-pagination" id="inventory-pagination">
                <!-- Pagination will be added if needed -->
            </div>
        `;
    }

    setupInventoryControls() {
        // Search functionality
        const searchInput = document.getElementById('inventory-search');
        if (searchInput) {
            const debouncedFilter = window.utils.debounce(() => this.filterInventory(), 300);
            searchInput.addEventListener('input', (e) => {
                this.currentFilters.search = e.target.value;
                debouncedFilter();
            });
        }

        // Category filter
        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.currentFilters.category = e.target.value;
                this.filterInventory();
            });
        }

        // Status filter
        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.currentFilters.status = e.target.value;
                this.filterInventory();
            });
        }

        // Sort selector
        const sortBy = document.getElementById('sort-by');
        if (sortBy) {
            sortBy.addEventListener('change', (e) => {
                this.currentFilters.sortBy = e.target.value;
                this.filterInventory();
            });
        }
    }

    renderInventoryTable() {
        const items = this.app.inventory;

        if (items.length === 0) {
            return this.renderEmptyState();
        }

        return `
            <div class="table-container">
                <table class="inventory-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Category</th>
                            <th>Stock</th>
                            <th>Unit Price</th>
                            <th>Total Value</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map(item => this.renderInventoryRow(item)).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    renderInventoryRow(item) {
        const category = this.app.categories.find(c => c.id === item.categoryId);
        const supplier = this.app.suppliers.find(s => s.id === item.supplierId);
        const status = this.app.getStockStatus(item.quantity, item.reorderLevel);
        const totalValue = item.quantity * item.unitPrice;

        return `
            <tr class="inventory-row slide-up" data-item-id="${item.id}">
                <td>
                    <div class="product-cell">
                        <div class="product-info">
                            <div class="product-name">${item.name}</div>
                            <div class="product-description">${item.description}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <code class="sku-code">${item.sku}</code>
                </td>
                <td>
                    ${category ? `
                        <span class="category-tag" style="background-color: ${category.color}20; color: ${category.color}">
                            ${category.name}
                        </span>
                    ` : '<span class="text-muted">Uncategorized</span>'}
                </td>
                <td>
                    <div class="stock-cell">
                        <span class="stock-quantity ${status}">${item.quantity}</span>
                        <span class="stock-unit">units</span>
                        ${item.quantity <= item.reorderLevel ? 
                            '<div class="reorder-warning">⚠️ Low stock</div>' : ''
                        }
                    </div>
                </td>
                <td>
                    <span class="price">${window.utils.formatCurrency(item.unitPrice)}</span>
                </td>
                <td>
                    <span class="total-value">${window.utils.formatCurrency(totalValue)}</span>
                </td>
                <td>
                    ${this.app.getStatusBadge(status)}
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-edit" onclick="window.InventoryManager.editItem(${item.id})" title="Edit Product">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5L13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175l-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
                            </svg>
                        </button>
                        <button class="btn-icon btn-delete" onclick="window.InventoryManager.deleteItem(${item.id})" title="Delete Product">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5ZM11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H2.506a.58.58 0 0 0-.01 0H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84L13.962 3.5H14.5a.5.5 0 0 0 0-1h-1.004a.58.58 0 0 0-.01 0H11Zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5h9.916Zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47ZM8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5Z"/>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    renderEmptyState() {
        return `
            <div class="empty-state">
                <div class="empty-icon">
                    <svg width="64" height="64" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20 7h-3V6a3 3 0 0 0-3-3h-4a3 3 0 0 0-3 3v1H4a1 1 0 0 0 0 2h1v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9h1a1 1 0 0 0 0-2Z"/>
                    </svg>
                </div>
                <h3>No products in inventory</h3>
                <p>Start by adding your first product to get your inventory management started.</p>
                <button class="btn btn-primary" onclick="window.InventoryManager.showAddItemModal()">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"/>
                    </svg>
                    Add Your First Product
                </button>
            </div>
        `;
    }

    filterInventory() {
        let filtered = [...this.app.inventory];

        // Apply search filter
        if (this.currentFilters.search) {
            const searchTerm = this.currentFilters.search.toLowerCase();
            filtered = filtered.filter(item =>
                item.name.toLowerCase().includes(searchTerm) ||
                item.sku.toLowerCase().includes(searchTerm) ||
                item.description.toLowerCase().includes(searchTerm)
            );
        }

        // Apply category filter
        if (this.currentFilters.category) {
            filtered = filtered.filter(item => 
                item.categoryId.toString() === this.currentFilters.category
            );
        }

        // Apply status filter
        if (this.currentFilters.status) {
            filtered = filtered.filter(item => {
                const status = this.app.getStockStatus(item.quantity, item.reorderLevel);
                return status === this.currentFilters.status;
            });
        }

        // Apply sorting
        filtered.sort((a, b) => {
            let aVal = a[this.currentFilters.sortBy];
            let bVal = b[this.currentFilters.sortBy];

            if (typeof aVal === 'string') {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            }

            if (this.currentFilters.sortOrder === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        this.filteredItems = filtered;
        this.updateTableDisplay();
    }

    updateTableDisplay() {
        const tableContainer = document.getElementById('inventory-table-container');
        if (!tableContainer) return;

        if (this.filteredItems.length === 0) {
            tableContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">
                        <svg width="64" height="64" fill="currentColor" viewBox="0 0 24 24">
                            <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd"/>
                        </svg>
                    </div>
                    <h3>No products found</h3>
                    <p>Try adjusting your search terms or filters to find what you're looking for.</p>
                    <button class="btn btn-secondary" onclick="window.InventoryManager.clearFilters()">Clear Filters</button>
                </div>
            `;
            return;
        }

        tableContainer.innerHTML = `
            <div class="table-container">
                <table class="inventory-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Category</th>
                            <th>Stock</th>
                            <th>Unit Price</th>
                            <th>Total Value</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.filteredItems.map(item => this.renderInventoryRow(item)).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    clearFilters() {
        this.currentFilters = {
            search: '',
            category: '',
            status: '',
            sortBy: 'name',
            sortOrder: 'asc'
        };

        // Reset form controls
        document.getElementById('inventory-search').value = '';
        document.getElementById('category-filter').value = '';
        document.getElementById('status-filter').value = '';
        document.getElementById('sort-by').value = 'name';

        // Refresh display
        this.filterInventory();
    }

    showAddItemModal() {
        this.showItemModal();
    }

    editItem(id) {
        const item = this.app.inventory.find(i => i.id === id);
        if (item) {
            this.showItemModal(item);
        }
    }

    showItemModal(item = null) {
        const isEdit = !!item;
        const modalContainer = document.getElementById('modal-container');
        
        modalContainer.innerHTML = `
            <div class="modal-backdrop">
                <div class="modal item-modal">
                    <div class="modal-header">
                        <h3 class="modal-title">${isEdit ? 'Edit Product' : 'Add New Product'}</h3>
                        <button class="modal-close" onclick="window.app.closeModal()">
                            <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/>
                            </svg>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="item-form" class="item-form">
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="item-name">Product Name *</label>
                                    <input type="text" id="item-name" name="name" required value="${item?.name || ''}" placeholder="Enter product name">
                                </div>
                                <div class="form-group">
                                    <label for="item-sku">SKU/Product Code *</label>
                                    <div class="input-group">
                                        <input type="text" id="item-sku" name="sku" required value="${item?.sku || ''}" placeholder="Enter SKU">
                                        ${!isEdit ? '<button type="button" class="btn btn-secondary" onclick="window.InventoryManager.generateSKU()">Generate</button>' : ''}
                                    </div>
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label for="item-category">Category *</label>
                                    <select id="item-category" name="categoryId" required>
                                        <option value="">Select Category</option>
                                        ${this.app.categories.map(cat => `
                                            <option value="${cat.id}" ${item?.categoryId === cat.id ? 'selected' : ''}>
                                                ${cat.name}
                                            </option>
                                        `).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="item-supplier">Supplier</label>
                                    <select id="item-supplier" name="supplierId">
                                        <option value="">Select Supplier</option>
                                        ${this.app.suppliers.map(sup => `
                                            <option value="${sup.id}" ${item?.supplierId === sup.id ? 'selected' : ''}>
                                                ${sup.name}
                                            </option>
                                        `).join('')}
                                    </select>
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label for="item-quantity">Quantity in Stock *</label>
                                    <input type="number" id="item-quantity" name="quantity" required min="0" value="${item?.quantity || ''}" placeholder="0">
                                </div>
                                <div class="form-group">
                                    <label for="item-reorder">Reorder Level *</label>
                                    <input type="number" id="item-reorder" name="reorderLevel" required min="0" value="${item?.reorderLevel || ''}" placeholder="10">
                                </div>
                                <div class="form-group">
                                    <label for="item-price">Unit Price *</label>
                                    <input type="number" id="item-price" name="unitPrice" required min="0" step="0.01" value="${item?.unitPrice || ''}" placeholder="0.00">
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="item-description">Description</label>
                                <textarea id="item-description" name="description" rows="3" placeholder="Enter product description">${item?.description || ''}</textarea>
                            </div>

                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="item-active" name="active" ${(!item || item.status === 'active') ? 'checked' : ''}>
                                    <span class="checkmark"></span>
                                    Product is active
                                </label>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
                        <button class="btn btn-primary" onclick="window.InventoryManager.saveItem(${item?.id || 'null'})">
                            ${isEdit ? 'Update Product' : 'Add Product'}
                        </button>
                    </div>
                </div>
            </div>
        `;

        setTimeout(() => {
            modalContainer.querySelector('.modal-backdrop').classList.add('active');
        }, 10);
    }

    generateSKU() {
        const skuInput = document.getElementById('item-sku');
        if (skuInput) {
            skuInput.value = this.app.generateSKU();
        }
    }

    saveItem(id = null) {
        const form = document.getElementById('item-form');
        const formData = new FormData(form);
        
        // Validation
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const itemData = {
            name: formData.get('name').trim(),
            sku: formData.get('sku').trim().toUpperCase(),
            categoryId: parseInt(formData.get('categoryId')),
            supplierId: formData.get('supplierId') ? parseInt(formData.get('supplierId')) : null,
            quantity: parseInt(formData.get('quantity')),
            reorderLevel: parseInt(formData.get('reorderLevel')),
            unitPrice: parseFloat(formData.get('unitPrice')),
            description: formData.get('description').trim(),
            status: formData.get('active') ? 'active' : 'inactive'
        };

        // Check for duplicate SKU
        const existingItem = this.app.inventory.find(item => 
            item.sku === itemData.sku && item.id !== id
        );
        if (existingItem) {
            if (window.UIComponents) {
                window.UIComponents.showErrorToast('SKU already exists. Please use a different SKU.', 'Duplicate SKU');
            }
            return;
        }

        try {
            if (id) {
                // Update existing item
                const index = this.app.inventory.findIndex(item => item.id === id);
                this.app.inventory[index] = { ...this.app.inventory[index], ...itemData, updatedAt: new Date().toISOString() };
                if (window.UIComponents) {
                    window.UIComponents.showSuccessToast('Product updated successfully!', 'Success');
                }
            } else {
                // Add new item
                const newItem = {
                    id: Date.now(),
                    ...itemData,
                    createdAt: new Date().toISOString()
                };
                this.app.inventory.push(newItem);
                if (window.UIComponents) {
                    window.UIComponents.showSuccessToast('Product added successfully!', 'Success');
                }
            }

            this.app.saveData('inventory', this.app.inventory);
            this.app.closeModal();
            
            // Refresh inventory display
            this.initializePage();

            // Clear navigation cache to refresh dashboard stats
            if (window.NavigationManager) {
                window.NavigationManager.clearCache();
            }

        } catch (error) {
            console.error('Error saving item:', error);
            if (window.UIComponents) {
                window.UIComponents.showErrorToast('Failed to save product. Please try again.', 'Error');
            }
        }
    }

    deleteItem(id) {
        const item = this.app.inventory.find(i => i.id === id);
        if (!item) return;

        if (window.UIComponents) {
            window.UIComponents.showConfirmDialog(
                'Delete Product',
                `Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
                () => {
                    this.performDelete(id, item.name);
                }
            );
        } else {
            if (confirm(`Are you sure you want to delete "${item.name}"? This action cannot be undone.`)) {
                this.performDelete(id, item.name);
            }
        }
    }

    performDelete(id, itemName) {
        try {
            this.app.inventory = this.app.inventory.filter(i => i.id !== id);
            this.app.saveData('inventory', this.app.inventory);
            
            if (window.UIComponents) {
                window.UIComponents.showSuccessToast(`"${itemName}" deleted successfully!`, 'Deleted');
            }
            
            // Refresh inventory display
            this.initializePage();
            
            // Clear navigation cache to refresh dashboard stats
            if (window.NavigationManager) {
                window.NavigationManager.clearCache();
            }
            
        } catch (error) {
            console.error('Error deleting item:', error);
            if (window.UIComponents) {
                window.UIComponents.showErrorToast('Failed to delete product. Please try again.', 'Error');
            }
        }
    }
}

// ===== INITIALIZE INVENTORY MANAGER =====
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.app) {
            window.InventoryManager = new InventoryManager(window.app);
        }
    }, 100);
});