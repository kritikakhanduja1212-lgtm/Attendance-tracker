/**
 * UI Helper - Handles toast notifications, loading states, and error display
 */
class UIHelper {
    /**
     * Show toast notification
     */
    static showToast(message, type = 'info', duration = 3000) {
        console.log(`[UIHelper] Toast: ${type} - ${message}`);
        
        // Create toast container if it doesn't exist
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                flex-direction: column;
                gap: 10px;
            `;
            document.body.appendChild(toastContainer);
        }

        // Create toast element
        const toast = document.createElement('div');
        const bgColor = {
            'success': '#4CAF50',
            'error': '#f44336',
            'warning': '#ff9800',
            'info': '#2196F3'
        }[type] || '#2196F3';

        toast.style.cssText = `
            background-color: ${bgColor};
            color: white;
            padding: 16px 24px;
            border-radius: 4px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            font-size: 14px;
            animation: slideIn 0.3s ease-in-out;
            min-width: 300px;
        `;
        toast.textContent = message;

        toastContainer.appendChild(toast);

        // Auto remove after duration
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease-in-out';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * Show loading spinner on button
     */
    static setButtonLoading(button, isLoading = true) {
        console.log(`[UIHelper] Button loading: ${isLoading}`);
        
        if (!button) {
            console.error('[UIHelper] Button element not found');
            return;
        }
        
        if (isLoading) {
            button.disabled = true;
            button.dataset.originalText = button.textContent;
            button.innerHTML = 'Loading...';
            button.style.opacity = '0.7';
        } else {
            button.disabled = false;
            button.textContent = button.dataset.originalText || 'Submit';
            button.style.opacity = '1';
        }
    }

    /**
     * Show loading overlay
     */
    static showLoadingOverlay(message = 'Loading...') {
        let overlay = document.getElementById('loading-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'loading-overlay';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9998;
            `;
            document.body.appendChild(overlay);
        }

        overlay.innerHTML = `
            <div style="
                background: white;
                padding: 30px;
                border-radius: 8px;
                text-align: center;
                box-shadow: 0 4px 16px rgba(0,0,0,0.2);
            ">
                <div class="spinner" style="margin-bottom: 15px;"></div>
                <p style="margin: 0; color: #333; font-size: 16px;">${message}</p>
            </div>
        `;
        overlay.style.display = 'flex';
    }

    /**
     * Hide loading overlay
     */
    static hideLoadingOverlay() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }

    /**
     * Show inline form error
     */
    static showFormError(fieldId, message) {
        const field = document.getElementById(fieldId);
        if (!field) return;

        field.style.borderColor = '#f44336';
        
        let errorElement = field.nextElementSibling;
        if (!errorElement || !errorElement.classList.contains('error-message')) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            errorElement.style.cssText = `
                color: #f44336;
                font-size: 12px;
                margin-top: 4px;
            `;
            field.parentNode.insertBefore(errorElement, field.nextSibling);
        }
        errorElement.textContent = message;
    }

    /**
     * Clear form errors
     */
    static clearFormErrors(formId) {
        const form = document.getElementById(formId);
        if (!form) return;

        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.style.borderColor = '';
        });

        const errors = form.querySelectorAll('.error-message');
        errors.forEach(error => error.remove());
    }

    /**
     * Disable form
     */
    static disableForm(formId) {
        const form = document.getElementById(formId);
        if (!form) return;

        const inputs = form.querySelectorAll('input, textarea, select, button');
        inputs.forEach(input => {
            input.disabled = true;
        });
    }

    /**
     * Enable form
     */
    static enableForm(formId) {
        const form = document.getElementById(formId);
        if (!form) return;

        const inputs = form.querySelectorAll('input, textarea, select, button');
        inputs.forEach(input => {
            input.disabled = false;
        });
    }

    /**
     * Update table with data
     */
    static updateTable(tableId, data, columns) {
        const table = document.getElementById(tableId);
        if (!table) return;

        const tbody = table.querySelector('tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (!data || data.length === 0) {
            const row = tbody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = columns.length;
            cell.textContent = 'No data available';
            cell.style.textAlign = 'center';
            cell.style.padding = '20px';
            return;
        }

        data.forEach(item => {
            const row = tbody.insertRow();
            columns.forEach(column => {
                const cell = row.insertCell();
                cell.textContent = item[column] || '-';
            });
        });
    }

    /**
     * Show confirmation dialog
     */
    static showConfirmDialog(message, onConfirm, onCancel) {
        const dialog = document.createElement('div');
        dialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
        `;

        dialog.innerHTML = `
            <div style="
                background: white;
                padding: 30px;
                border-radius: 8px;
                box-shadow: 0 4px 16px rgba(0,0,0,0.2);
                max-width: 400px;
                text-align: center;
            ">
                <p style="margin: 0 0 20px 0; color: #333; font-size: 16px;">${message}</p>
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button id="confirm-btn" style="
                        padding: 10px 20px;
                        background-color: #4CAF50;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 14px;
                    ">Confirm</button>
                    <button id="cancel-btn" style="
                        padding: 10px 20px;
                        background-color: #f44336;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 14px;
                    ">Cancel</button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        document.getElementById('confirm-btn').addEventListener('click', () => {
            dialog.remove();
            if (onConfirm) onConfirm();
        });

        document.getElementById('cancel-btn').addEventListener('click', () => {
            dialog.remove();
            if (onCancel) onCancel();
        });
    }

    /**
     * Add CSS animations
     */
    static addAnimations() {
        if (document.getElementById('ui-helper-styles')) return;

        const style = document.createElement('style');
        style.id = 'ui-helper-styles';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }

            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px);
                    opacity: 0;
                }
            }

            .spinner {
                display: inline-block;
                width: 20px;
                height: 20px;
                border: 3px solid rgba(0,0,0,0.1);
                border-radius: 50%;
                border-top-color: #2196F3;
                animation: spin 0.8s linear infinite;
            }

            @keyframes spin {
                to { transform: rotate(360deg); }
            }

            .error-message {
                color: #f44336;
                font-size: 12px;
                margin-top: 4px;
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize animations on load
document.addEventListener('DOMContentLoaded', () => {
    UIHelper.addAnimations();
});
