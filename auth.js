// ===== AUTHENTICATION MANAGER =====
class AuthManager {
    constructor(app) {
        this.app = app;
        this.init();
    }

    init() {
        this.setupLoginForm();
        this.setupLogoutHandler();
        this.setupPasswordToggle();
    }

    setupLoginForm() {
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
    }

    setupLogoutHandler() {
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleLogout();
            });
        }
    }

    setupPasswordToggle() {
        const togglePassword = document.querySelector('.toggle-password');
        if (togglePassword) {
            togglePassword.addEventListener('click', (e) => this.togglePassword(e));
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');
        
        // Show loading state
        this.setLoadingState(submitBtn, btnText, btnLoader, true);
        
        try {
            const formData = new FormData(e.target);
            const credentials = {
                email: formData.get('email'),
                password: formData.get('password'),
                remember: formData.get('remember') === 'on'
            };

            // Validate credentials
            const validationResult = this.validateCredentials(credentials);
            if (!validationResult.isValid) {
                throw new Error(validationResult.message);
            }

            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Create user object
            const user = {
                email: credentials.email,
                name: this.extractNameFromEmail(credentials.email),
                loginTime: new Date().toISOString(),
                rememberMe: credentials.remember
            };

            // Save user data
            this.app.currentUser = user;
            this.app.saveData('currentUser', user);

            // Show success and redirect
            if (window.UIComponents) {
                window.UIComponents.showSuccessToast('Login successful! Welcome back.', 'Success');
            }

            setTimeout(() => {
                this.app.showMainApp();
            }, 500);

        } catch (error) {
            // Show error
            if (window.UIComponents) {
                window.UIComponents.showErrorToast(error.message, 'Login Failed');
            }
            this.shakeForm(e.target);
        } finally {
            // Hide loading state
            this.setLoadingState(submitBtn, btnText, btnLoader, false);
        }
    }

    validateCredentials(credentials) {
        if (!credentials.email) {
            return { isValid: false, message: 'Email address is required' };
        }

        if (!this.isValidEmail(credentials.email)) {
            return { isValid: false, message: 'Please enter a valid email address' };
        }

        if (!credentials.password) {
            return { isValid: false, message: 'Password is required' };
        }

        if (credentials.password.length < 3) {
            return { isValid: false, message: 'Password must be at least 3 characters long' };
        }

        return { isValid: true };
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    extractNameFromEmail(email) {
        const username = email.split('@')[0];
        return username
            .split('.')
            .map(part => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ');
    }

    setLoadingState(button, textElement, loaderElement, isLoading) {
        if (isLoading) {
            textElement.style.display = 'none';
            loaderElement.style.display = 'flex';
            button.disabled = true;
        } else {
            textElement.style.display = 'block';
            loaderElement.style.display = 'none';
            button.disabled = false;
        }
    }

    shakeForm(form) {
        form.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            form.style.animation = '';
        }, 500);
    }

    togglePassword(e) {
        const passwordInput = e.target.closest('.password-input').querySelector('input');
        const isPassword = passwordInput.type === 'password';
        
        passwordInput.type = isPassword ? 'text' : 'password';
        
        // Update icon (optional - you could change the SVG here)
        const button = e.target.closest('.toggle-password');
        button.style.opacity = isPassword ? '0.7' : '1';
    }

    handleLogout() {
        // Show confirmation dialog
        if (window.UIComponents) {
            window.UIComponents.showConfirmDialog(
                'Sign Out',
                'Are you sure you want to sign out?',
                () => {
                    this.performLogout();
                },
                () => {
                    // Cancel - do nothing
                }
            );
        } else {
            this.performLogout();
        }
    }

    performLogout() {
        // Clear user data
        this.app.currentUser = null;
        localStorage.removeItem('stockflow_currentUser');
        
        // Show success message
        if (window.UIComponents) {
            window.UIComponents.showSuccessToast('Logged out successfully', 'Goodbye');
        }
        
        // Redirect to login
        setTimeout(() => {
            this.app.showLoginPage();
        }, 500);
    }

    // Check if user session is still valid
    isSessionValid() {
        const user = this.app.loadData('currentUser');
        if (!user) return false;

        // Check if remember me is disabled and session is old
        if (!user.rememberMe) {
            const loginTime = new Date(user.loginTime);
            const now = new Date();
            const hoursDifference = (now - loginTime) / (1000 * 60 * 60);
            
            // Session expires after 8 hours if remember me is not checked
            if (hoursDifference > 8) {
                localStorage.removeItem('stockflow_currentUser');
                return false;
            }
        }

        return true;
    }

    // Auto-login functionality for development/testing
    setupAutoLogin() {
        const loginPage = document.getElementById('login-page');
        if (loginPage) {
            loginPage.addEventListener('dblclick', (e) => {
                // Double-click outside the login form to auto-login
                if (!e.target.closest('.login-card')) {
                    this.autoLogin();
                }
            });
        }
    }

    autoLogin() {
        const user = {
            email: 'demo@stockflow.com',
            name: 'Demo User',
            loginTime: new Date().toISOString(),
            rememberMe: true
        };

        this.app.currentUser = user;
        this.app.saveData('currentUser', user);
        
        if (window.UIComponents) {
            window.UIComponents.showInfoToast('Auto-logged in as demo user', 'Development Mode');
        }
        
        setTimeout(() => {
            this.app.showMainApp();
        }, 500);
    }

    // Password strength checker
    checkPasswordStrength(password) {
        const strength = {
            score: 0,
            feedback: []
        };

        if (password.length >= 8) {
            strength.score += 1;
        } else {
            strength.feedback.push('Use at least 8 characters');
        }

        if (/[a-z]/.test(password)) {
            strength.score += 1;
        } else {
            strength.feedback.push('Add lowercase letters');
        }

        if (/[A-Z]/.test(password)) {
            strength.score += 1;
        } else {
            strength.feedback.push('Add uppercase letters');
        }

        if (/[0-9]/.test(password)) {
            strength.score += 1;
        } else {
            strength.feedback.push('Add numbers');
        }

        if (/[^a-zA-Z0-9]/.test(password)) {
            strength.score += 1;
        } else {
            strength.feedback.push('Add special characters');
        }

        return strength;
    }
}

// ===== INITIALIZE AUTH MANAGER =====
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.app) {
            window.AuthManager = new AuthManager(window.app);
            
            // Setup auto-login for development (remove in production)
            window.AuthManager.setupAutoLogin();
        }
    }, 100);
});