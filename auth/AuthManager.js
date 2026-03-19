/**
 * AuthManager - Central authentication component
 * 
 * Responsible for user registration, login, session validation, and authorization.
 * Coordinates with UserStorage, SessionManager, PasswordHasher, and AccessController.
 */

// Import dependencies (for browser, these will be loaded via script tags)
// For Node.js testing, use require
if (typeof module !== 'undefined' && module.exports) {
  var UserStorage = require('./storage/UserStorage');
  var SessionManager = require('./storage/SessionManager');
  var PasswordHasher = require('./utils/PasswordHasher');
  var AccessController = require('./AccessController');
  var { generateUUID } = require('./utils/uuid');
}

class AuthManager {
  constructor() {
    this.userStorage = new UserStorage();
    this.sessionManager = new SessionManager();
    this.passwordHasher = new PasswordHasher();
  }

  /**
   * Register a new user
   * @param {string} username - Unique username
   * @param {string} password - Plain text password (will be hashed)
   * @param {string} role - Either 'student' or 'teacher'
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async register(username, password, role) {
    // Validate inputs
    // Check for empty or whitespace-only username
    if (!username || username.trim() === '') {
      return {
        success: false,
        message: 'Username is required'
      };
    }

    // Check for empty or whitespace-only password
    if (!password || password.trim() === '') {
      return {
        success: false,
        message: 'Password is required'
      };
    }

    // Validate role
    if (role !== 'student' && role !== 'teacher') {
      return {
        success: false,
        message: 'Invalid role. Must be either "student" or "teacher"'
      };
    }

    // Check if username already exists
    if (this.userStorage.usernameExists(username)) {
      return {
        success: false,
        message: 'Username already taken'
      };
    }

    try {
      // Hash the password
      const passwordHash = await this.passwordHasher.hash(password);

      // Create user object
      const user = {
        id: generateUUID(),
        username: username,
        passwordHash: passwordHash,
        role: role,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      // Save user to storage
      const saved = this.userStorage.saveUser(user);

      if (!saved) {
        return {
          success: false,
          message: 'Registration failed. Please try again.'
        };
      }

      return {
        success: true,
        message: 'Registration successful'
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: 'Registration failed. Please try again.'
      };
    }
  }

  /**
   * Authenticate a user
   * @param {string} username - Username
   * @param {string} password - Plain text password
   * @param {string} expectedRole - Role attempting to log in as
   * @returns {Promise<{success: boolean, user: Object|null, message: string}>}
   */
  async login(username, password, expectedRole) {
    // Validate inputs
    if (!username || !password) {
      return {
        success: false,
        user: null,
        message: 'Invalid username or password'
      };
    }

    // Validate expectedRole
    if (expectedRole !== 'student' && expectedRole !== 'teacher') {
      return {
        success: false,
        user: null,
        message: 'Invalid credentials for this login type'
      };
    }

    try {
      // Get user from storage
      const user = this.userStorage.getUserByUsername(username);

      // Check if user exists
      if (!user) {
        return {
          success: false,
          user: null,
          message: 'Invalid username or password'
        };
      }

      // Verify password
      const isValidPassword = await this.passwordHasher.verify(password, user.passwordHash);

      if (!isValidPassword) {
        return {
          success: false,
          user: null,
          message: 'Invalid username or password'
        };
      }

      // Check if role matches
      if (user.role !== expectedRole) {
        return {
          success: false,
          user: null,
          message: 'Invalid credentials for this login type'
        };
      }

      // Create session
      this.sessionManager.createSession(user);

      return {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        },
        message: 'Login successful'
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        user: null,
        message: 'Login failed. Please try again.'
      };
    }
  }

  /**
   * Validate current session
   * @returns {Object|null} - Current user or null if invalid
   */
  validateSession() {
    // Check if session exists and is valid
    if (!this.sessionManager.hasValidSession()) {
      return null;
    }

    // Get session data
    const session = this.sessionManager.getSession();

    if (!session) {
      return null;
    }

    // Verify user still exists in storage
    const user = this.userStorage.getUserById(session.userId);

    if (!user) {
      // User was deleted, clear invalid session
      this.sessionManager.clearSession();
      return null;
    }

    // Return user data from session (cached for performance)
    return {
      id: session.userId,
      username: session.username,
      role: session.role
    };
  }

  /**
   * Check if user has permission for an action
   * @param {string} action - Action to check (e.g., 'mark_attendance', 'view_all_reports')
   * @returns {boolean}
   */
  hasPermission(action) {
    // Get current user from session
    const user = this.validateSession();

    if (!user) {
      return false;
    }

    // Delegate to AccessController
    return AccessController.hasPermission(user.role, action);
  }

  /**
   * Log out current user
   */
  logout() {
    this.sessionManager.clearSession();
  }

  /**
   * Get current authenticated user
   * @returns {Object|null}
   */
  getCurrentUser() {
    return this.validateSession();
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AuthManager;
}

// Prevent redeclaration in browser
if (typeof window !== 'undefined' && !window.AuthManager) {
  window.AuthManager = AuthManager;
}
