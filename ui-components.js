// ===== UI COMPONENTS MANAGER =====
class UIComponents {
    constructor() {
        this.toastContainer = null;
        this.init();
    }

    init() {
        this.createToastContainer();
        this.setupGlobalUIHandlers();
    }

    createToastContainer() {
        this.toastContainer = document.getElementById('toast-container');
        if (!this.toastContainer) {
            this.toastContainer = document.createElement('div');
            this.toastContainer.id = 'toast-container';
            this.toastContainer.className = 'toast-container';
            document.body.appendChild(this.toastContainer);
        }
    }

    setupGlobalUIHandlers() {
        // Close modals on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown')) {
                this.closeAllDropdowns();
            }
        });
    }

    // ===== TOAST NOTIFICATIONS =====
    showToast(message, type = 'info', title = '', duration = 5000) {
        const toastId = 'toast-' + Date.now() + Math.random().toString(36).substr(2, 5);
        
        const iconMap = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.id = toastId;
        toast.innerHTML = `
            <div class="toast-icon">${iconMap[type] || iconMap.info}</div>
            <div class="toast-content">
                ${title ? `<div class="toast-title">${title}</div>` : ''}
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" onclick="window.UIComponents.removeToast('${toastId}')">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
                </svg>
            </button>
        `;

        this.toastContainer.appendChild(toast);
        
        // Animate in
        requestAnimationFrame(() => {
            toast.classList.add('active');
        });
        
        // Auto remove
        if (duration > 0) {
            setTimeout(() => this.removeToast(toastId), duration);
        }

        return toastId;
    }

    removeToast(toastId) {
        const toast = document.getElementById(toastId);
        if (toast) {
            toast.classList.remove('active');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }
    }

    showSuccessToast(message, title = 'Success') {
        return this.showToast(message, 'success', title);
    }

    showErrorToast(message, title = 'Error') {
        return this.showToast(message, 'error', title);
    }

    showWarningToast(message, title = 'Warning') {
        return this.showToast(message, 'warning', title);
    }

    showInfoToast(message, title = 'Info') {
        return this.showToast(message, 'info', title);
    }

    // ===== CONFIRMATION DIALOGS =====
    showConfirmDialog(title, message, onConfirm, onCancel = null) {
        const modalContainer = document.getElementById('modal-container');
        const dialogId = 'confirm-dialog-' + Date.now();
        
        modalContainer.innerHTML = `
            <div class="modal-backdrop" id="${dialogId}">
                <div class="modal confirm-dialog">
                    <div class="modal-header">
                        <h3 class="modal-title">${title}</h3>
                    </div>
                    <div class="modal-body">
                        <p class="confirm-message">${message}</p>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="window.UIComponents.closeConfirmDialog('${dialogId}', false)">
                            Cancel
                        </button>
                        <button class="btn btn-danger" onclick="window.UIComponents.closeConfirmDialog('${dialogId}', true)">
                            Confirm
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Store callbacks
        this._confirmCallbacks = this._confirmCallbacks || {};
        this._confirmCallbacks[dialogId] = { onConfirm, onCancel };

        setTimeout(() => {
            document.getElementById(dialogId).classList.add('active');
        }, 10);
    }

    closeConfirmDialog(dialogId, confirmed) {
        const dialog = document.getElementById(dialogId);
        if (dialog) {
            dialog.classList.remove('active');
            
            setTimeout(() => {
                // Execute callbacks
                const callbacks = this._confirmCallbacks?.[dialogId];
                if (callbacks) {
                    if (confirmed && callbacks.onConfirm) {
                        callbacks.onConfirm();
                    } else if (!confirmed && callbacks.onCancel) {
                        callbacks.onCancel();
                    }
                    delete this._confirmCallbacks[dialogId];
                }
                
                // Remove dialog
                if (dialog.parentNode) {
                    dialog.parentNode.removeChild(dialog);
                }
            }, 300);
        }
    }

    // ===== LOADING STATES =====
    showLoadingOverlay(message = 'Loading...') {
        const overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="loading-content">
                <div class="spinner large"></div>
                <p class="loading-message">${message}</p>
            </div>
        `;

        document.body.appendChild(overlay);
        requestAnimationFrame(() => overlay.classList.add('active'));
        
        return overlay;
    }

    hideLoadingOverlay() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.classList.remove('active');
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            }, 300);
        }
    }

    // ===== PROGRESS BARS =====
    createProgressBar(container, options = {}) {
        const defaults = {
            value: 0,
            max: 100,
            animated: true,
            color: 'var(--primary)',
            height: '8px'
        };
        
        const config = { ...defaults, ...options };
        
        const progressBar = document.createElement('div');
        progressBar.className = 'progress-bar';
        progressBar.style.cssText = `
            width: 100%;
            height: ${config.height};
            background-color: var(--border-light);
            border-radius: 4px;
            overflow: hidden;
        `;
        
        const progressFill = document.createElement('div');
        progressFill.className = 'progress-fill';
        progressFill.style.cssText = `
            height: 100%;
            background-color: ${config.color};
            width: ${(config.value / config.max) * 100}%;
            transition: width 0.3s ease;
            ${config.animated ? 'background-image: linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent); background-size: 20px 20px; animation: progressMove 1s linear infinite;' : ''}
        `;
        
        progressBar.appendChild(progressFill);
        
        if (container) {
            container.appendChild(progressBar);
        }
        
        return {
            element: progressBar,
            setValue: (value) => {
                const percentage = Math.min(Math.max((value / config.max) * 100, 0), 100);
                progressFill.style.width = percentage + '%';
            },
            setColor: (color) => {
                progressFill.style.backgroundColor = color;
            }
        };
    }

    // ===== ACCORDION COMPONENT =====
    createAccordion(container, items) {
        const accordion = document.createElement('div');
        accordion.className = 'accordion';
        
        items.forEach((item, index) => {
            const accordionItem = document.createElement('div');
            accordionItem.className = 'accordion-item';
            accordionItem.innerHTML = `
                <div class="accordion-header" data-index="${index}">
                    <h3>${item.title}</h3>
                    <svg class="accordion-icon" width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/>
                    </svg>
                </div>
                <div class="accordion-content" data-index="${index}">
                    <div class="accordion-body">
                        ${item.content}
                    </div>
                </div>
            `;
            
            accordion.appendChild(accordionItem);
        });
        
        // Add click handlers
        accordion.addEventListener('click', (e) => {
            const header = e.target.closest('.accordion-header');
            if (header) {
                const index = header.dataset.index;
                const content = accordion.querySelector(`.accordion-content[data-index="${index}"]`);
                const icon = header.querySelector('.accordion-icon');
                
                // Toggle active state
                header.classList.toggle('active');
                content.classList.toggle('active');
                icon.style.transform = header.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0deg)';
                
                // Close other items if single mode
                if (header.classList.contains('active')) {
                    accordion.querySelectorAll('.accordion-header').forEach((otherHeader, otherIndex) => {
                        if (otherIndex !== parseInt(index)) {
                            otherHeader.classList.remove('active');
                            accordion.querySelector(`.accordion-content[data-index="${otherIndex}"]`).classList.remove('active');
                            otherHeader.querySelector('.accordion-icon').style.transform = 'rotate(0deg)';
                        }
                    });
                }
            }
        });
        
        if (container) {
            container.appendChild(accordion);
        }
        
        return accordion;
    }

    // ===== TABS COMPONENT =====
    createTabs(container, tabs) {
        const tabsContainer = document.createElement('div');
        tabsContainer.className = 'tabs-container';
        
        const tabsHeader = document.createElement('div');
        tabsHeader.className = 'tabs-header';
        
        const tabsContent = document.createElement('div');
        tabsContent.className = 'tabs-content';
        
        tabs.forEach((tab, index) => {
            // Create tab button
            const tabButton = document.createElement('button');
            tabButton.className = `tab-button ${index === 0 ? 'active' : ''}`;
            tabButton.textContent = tab.title;
            tabButton.dataset.index = index;
            tabsHeader.appendChild(tabButton);
            
            // Create tab content
            const tabContent = document.createElement('div');
            tabContent.className = `tab-content ${index === 0 ? 'active' : ''}`;
            tabContent.innerHTML = tab.content;
            tabContent.dataset.index = index;
            tabsContent.appendChild(tabContent);
        });
        
        // Add click handlers
        tabsHeader.addEventListener('click', (e) => {
            if (e.target.classList.contains('tab-button')) {
                const index = e.target.dataset.index;
                
                // Update active states
                tabsHeader.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
                tabsContent.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
                
                e.target.classList.add('active');
                tabsContent.querySelector(`.tab-content[data-index="${index}"]`).classList.add('active');
            }
        });
        
        tabsContainer.appendChild(tabsHeader);
        tabsContainer.appendChild(tabsContent);
        
        if (container) {
            container.appendChild(tabsContainer);
        }
        
        return tabsContainer;
    }

    // ===== UTILITY METHODS =====
    closeAllModals() {
        document.querySelectorAll('.modal-backdrop.active').forEach(modal => {
            modal.classList.remove('active');
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }, 300);
        });
    }

    closeAllDropdowns() {
        document.querySelectorAll('.dropdown-menu.active').forEach(dropdown => {
            dropdown.classList.remove('active');
        });
    }

    // ===== FORM VALIDATION =====
    validateForm(form) {
        const errors = [];
        const requiredFields = form.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                errors.push(`${this.getFieldLabel(field)} is required`);
                this.highlightField(field, true);
            } else {
                this.highlightField(field, false);
            }
        });
        
        // Email validation
        const emailFields = form.querySelectorAll('input[type="email"]');
        emailFields.forEach(field => {
            if (field.value && !this.isValidEmail(field.value)) {
                errors.push(`${this.getFieldLabel(field)} must be a valid email address`);
                this.highlightField(field, true);
            }
        });
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    getFieldLabel(field) {
        const label = field.closest('.form-group')?.querySelector('label');
        return label ? label.textContent.replace('*', '').trim() : field.name || field.id;
    }

    highlightField(field, hasError) {
        if (hasError) {
            field.classList.add('error');
        } else {
            field.classList.remove('error');
        }
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // ===== ANIMATION HELPERS =====
    animateNumber(element, from, to, duration = 1000, callback = null) {
        const start = Date.now();
        const range = to - from;
        
        const updateNumber = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out)
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const current = from + (range * easedProgress);
            
            element.textContent = Math.round(current);
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            } else if (callback) {
                callback();
            }
        };
        
        updateNumber();
    }

    // ===== RESPONSIVE HELPERS =====
    isMobile() {
        return window.innerWidth <= 768;
    }

    isTablet() {
        return window.innerWidth > 768 && window.innerWidth <= 1024;
    }

    isDesktop() {
        return window.innerWidth > 1024;
    }
}

// ===== INITIALIZE UI COMPONENTS =====
document.addEventListener('DOMContentLoaded', () => {
    window.UIComponents = new UIComponents();
});

// ===== ADDITIONAL CSS FOR UI COMPONENTS =====
const additionalStyles = `
<style>
/* Toast Notifications */
.toast-container {
    position: fixed;
    top: var(--space-6);
    right: var(--space-6);
    z-index: 1100;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
}

.toast {
    background: var(--surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    padding: var(--space-4) var(--space-6);
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 300px;
    max-width: 400px;
    transform: translateX(400px);
    opacity: 0;
    transition: all var(--transition-normal);
    border-left: 4px solid var(--primary);
}

.toast.active {
    transform: translateX(0);
    opacity: 1;
}

.toast.toast-success { border-left-color: var(--success); }
.toast.toast-error { border-left-color: var(--danger); }
.toast.toast-warning { border-left-color: var(--warning); }
.toast.toast-info { border-left-color: var(--primary); }

.toast-icon {
    flex-shrink: 0;
    font-size: var(--font-size-lg);
}

.toast-content {
    flex: 1;
}

.toast-title {
    font-weight: 600;
    font-size: var(--font-size-sm);
    color: var(--text-primary);
    margin-bottom: var(--space-1);
}

.toast-message {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
}

.toast-close {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    border-radius: var(--radius-sm);
    padding: var(--space-1);
    transition: all var(--transition-fast);
}

.toast-close:hover {
    background-color: var(--border-light);
    color: var(--text-secondary);
}

/* Loading Overlay */
.loading-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    opacity: 0;
    visibility: hidden;
    transition: all var(--transition-normal);
}

.loading-overlay.active {
    opacity: 1;
    visibility: visible;
}

.loading-content {
    background: var(--surface);
    padding: var(--space-8);
    border-radius: var(--radius-xl);
    text-align: center;
    box-shadow: var(--shadow-xl);
}

.spinner.large {
    width: 48px;
    height: 48px;
    border: 4px solid var(--border);
    border-top: 4px solid var(--primary);
    margin-bottom: var(--space-4);
}

.loading-message {
    color: var(--text-secondary);
    margin: 0;
}

/* Progress Bar Animation */
@keyframes progressMove {
    0% { background-position: 0 0; }
    100% { background-position: 20px 0; }
}

/* Confirm Dialog */
.confirm-dialog {
    max-width: 400px;
}

.confirm-message {
    margin: 0;
    color: var(--text-secondary);
    line-height: 1.6;
}
</style>
`;

// Inject additional styles
document.head.insertAdjacentHTML('beforeend', additionalStyles);