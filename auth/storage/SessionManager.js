/**
 * SessionManager - Manages user sessions using localStorage
 * 
 * Storage Key: 'attendance_auth_session'
 * 
 * Session Data Structure:
 * {
 *   userId: string,      // References User.id
 *   username: string,    // Cached for quick access
 *   role: string,        // Cached for quick access
 *   timestamp: number    // Session creation time
 * }
 */

class SessionManager {
  constructor() {
    this.storageKey = 'attendance_auth_session';
  }

  /**
   * Create a new session for a user
   * @param {Object} user - User object with id, username, and role
   */
  createSession(user) {
    // Validate required fields
    if (!user || !user.id || !user.username || !user.role) {
      console.error('Invalid user object: missing required fields');
      return;
    }

    const session = {
      userId: user.id,
      username: user.username,
      role: user.role,
      timestamp: Date.now()
    };

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(session));
    } catch (error) {
      console.error('Error creating session in localStorage:', error);
    }
  }

  /**
   * Get current session
   * @returns {Object|null} Session object or null if not found
   */
  getSession() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading session from localStorage:', error);
      return null;
    }
  }

  /**
   * Clear current session
   */
  clearSession() {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Error clearing session from localStorage:', error);
    }
  }

  /**
   * Check if a valid session exists
   * @returns {boolean}
   */
  hasValidSession() {
    const session = this.getSession();
    
    // Check if session exists and has required fields
    if (!session || !session.userId || !session.username || !session.role || !session.timestamp) {
      return false;
    }

    return true;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SessionManager;
}

// Prevent redeclaration in browser
if (typeof window !== 'undefined' && !window.SessionManager) {
  window.SessionManager = SessionManager;
}
