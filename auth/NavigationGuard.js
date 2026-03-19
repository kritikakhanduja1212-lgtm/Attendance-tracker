/**
 * NavigationGuard - Page Access Protection
 * 
 * Protects pages from unauthorized access by validating authentication
 * and role-based permissions. Redirects users to appropriate pages based
 * on their authentication state and role.
 * 
 * Requirements: 9.1, 9.2, 9.3, 9.4
 */

// Import dependencies (for browser, these will be loaded via script tags)
// For Node.js testing, use require
if (typeof module !== 'undefined' && module.exports) {
  var AuthManager = require('./AuthManager');
}

class NavigationGuard {
  /**
   * Initialize guard on page load
   * Redirects to login if not authenticated or if role doesn't match
   * 
   * @param {string[]} allowedRoles - Roles allowed to access this page (e.g., ['teacher'], ['student'], or ['teacher', 'student'])
   */
  static init(allowedRoles = []) {
    // Create AuthManager instance
    const authManager = new AuthManager();
    
    // Validate current session
    const currentUser = authManager.validateSession();
    
    // If no valid session, redirect to login
    if (!currentUser) {
      this.redirectToLogin();
      return;
    }
    
    // If allowedRoles is specified and not empty, check role permissions
    if (allowedRoles.length > 0) {
      if (!allowedRoles.includes(currentUser.role)) {
        // User doesn't have permission for this page
        // Redirect to their appropriate dashboard
        this.redirectToDashboard(currentUser.role);
        return;
      }
    }
    
    // User is authenticated and has permission - allow access
    // Page can continue loading normally
  }
  
  /**
   * Redirect to appropriate page based on authentication state
   * This method can be called to manually trigger redirects
   */
  static redirect() {
    const authManager = new AuthManager();
    const currentUser = authManager.validateSession();
    
    if (!currentUser) {
      this.redirectToLogin();
    } else {
      this.redirectToDashboard(currentUser.role);
    }
  }
  
  /**
   * Redirect to login page
   * @private
   */
  static redirectToLogin() {
    // Check if we're already on a login or registration page to avoid redirect loops
    const currentPath = window.location.pathname;
    const publicPages = [
      '/login-student.html',
      '/login-teacher.html', 
      '/register.html'
    ];
    
    // Check if current page is already a public page
    const isPublicPage = publicPages.some(page => currentPath.endsWith(page));
    
    if (!isPublicPage) {
      // Default to student login page
      window.location.href = 'login-student.html';
    }
  }
  
  /**
   * Redirect to role-specific dashboard
   * @param {string} role - User role ('student' or 'teacher')
   * @private
   */
  static redirectToDashboard(role) {
    // Check if we're already on the correct dashboard to avoid redirect loops
    const currentPath = window.location.pathname;
    
    if (role === 'teacher') {
      if (!currentPath.endsWith('dashboard-teacher.html')) {
        window.location.href = 'dashboard-teacher.html';
      }
    } else if (role === 'student') {
      if (!currentPath.endsWith('dashboard-student.html')) {
        window.location.href = 'dashboard-student.html';
      }
    } else {
      // Unknown role - redirect to login
      this.redirectToLogin();
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = NavigationGuard;
}
