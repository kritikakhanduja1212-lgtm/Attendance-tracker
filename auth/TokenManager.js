/**
 * Token Manager - Secure token storage and management
 * Handles JWT token lifecycle, validation, and refresh
 */
class TokenManager {
  constructor() {
    this.token = null;
    this.user = null;
    this.expiresAt = null;
    this.refreshToken = null;
    this.loadFromStorage();
  }

  /**
   * Load token and user from localStorage
   */
  loadFromStorage() {
    try {
      this.token = localStorage.getItem('authToken');
      this.refreshToken = localStorage.getItem('refreshToken');
      this.user = JSON.parse(localStorage.getItem('user') || 'null');
      this.expiresAt = localStorage.getItem('tokenExpiresAt');
    } catch (error) {
      console.error('Error loading token from storage:', error);
      this.clear();
    }
  }

  /**
   * Save token and user to localStorage
   */
  saveToStorage() {
    try {
      if (this.token) {
        localStorage.setItem('authToken', this.token);
      }
      if (this.refreshToken) {
        localStorage.setItem('refreshToken', this.refreshToken);
      }
      if (this.user) {
        localStorage.setItem('user', JSON.stringify(this.user));
      }
      if (this.expiresAt) {
        localStorage.setItem('tokenExpiresAt', this.expiresAt);
      }
    } catch (error) {
      console.error('Error saving token to storage:', error);
    }
  }

  /**
   * Set token and user after login
   */
  setToken(token, user, expiresIn = 3600, refreshToken = null) {
    this.token = token;
    this.user = user;
    this.refreshToken = refreshToken;
    this.expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();
    this.saveToStorage();
  }

  /**
   * Get current token
   */
  getToken() {
    return this.token;
  }

  /**
   * Get current user
   */
  getUser() {
    return this.user;
  }

  /**
   * Get user role
   */
  getRole() {
    return this.user?.role || null;
  }

  /**
   * Get user ID
   */
  getUserId() {
    return this.user?.id || null;
  }

  /**
   * Check if token is valid (not expired)
   */
  isTokenValid() {
    if (!this.token || !this.expiresAt) {
      return false;
    }

    const now = new Date();
    const expiresAt = new Date(this.expiresAt);
    return now < expiresAt;
  }

  /**
   * Check if token is about to expire (within 5 minutes)
   */
  isTokenExpiringSoon() {
    if (!this.token || !this.expiresAt) {
      return true;
    }

    const now = new Date();
    const expiresAt = new Date(this.expiresAt);
    const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);

    return expiresAt < fiveMinutesFromNow;
  }

  /**
   * Get time until token expires (in seconds)
   */
  getTimeUntilExpiry() {
    if (!this.expiresAt) {
      return 0;
    }

    const now = new Date();
    const expiresAt = new Date(this.expiresAt);
    const secondsUntilExpiry = Math.floor((expiresAt - now) / 1000);

    return Math.max(0, secondsUntilExpiry);
  }

  /**
   * Decode JWT token (without verification)
   * Note: This is for client-side use only. Never trust decoded data without server verification.
   */
  decodeToken(token = this.token) {
    if (!token) {
      return null;
    }

    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const decoded = JSON.parse(atob(parts[1]));
      return decoded;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  /**
   * Check if user has specific role
   */
  hasRole(role) {
    return this.user?.role === role;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles) {
    return roles.includes(this.user?.role);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return this.isTokenValid() && this.user !== null;
  }

  /**
   * Clear token and user
   */
  clear() {
    this.token = null;
    this.user = null;
    this.expiresAt = null;
    this.refreshToken = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('tokenExpiresAt');
  }

  /**
   * Get token info for debugging
   */
  getTokenInfo() {
    return {
      hasToken: !!this.token,
      isValid: this.isTokenValid(),
      isExpiringSoon: this.isTokenExpiringSoon(),
      timeUntilExpiry: this.getTimeUntilExpiry(),
      user: this.user,
      expiresAt: this.expiresAt,
      decoded: this.decodeToken(),
    };
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TokenManager;
}
