/**
 * UserStorage - Manages user data persistence in localStorage
 * 
 * Storage Key: 'attendance_auth_users'
 * 
 * User Data Structure:
 * {
 *   id: string,           // UUID
 *   username: string,
 *   passwordHash: string,
 *   role: string,         // 'student' or 'teacher'
 *   createdAt: number,
 *   updatedAt: number
 * }
 */

class UserStorage {
  constructor() {
    this.storageKey = 'attendance_auth_users';
  }

  /**
   * Get all users from localStorage
   * @returns {Array} Array of user objects
   * @private
   */
  _getAllUsers() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading users from localStorage:', error);
      return [];
    }
  }

  /**
   * Save all users to localStorage
   * @param {Array} users - Array of user objects
   * @private
   */
  _saveAllUsers(users) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(users));
      return true;
    } catch (error) {
      console.error('Error saving users to localStorage:', error);
      return false;
    }
  }

  /**
   * Save a new user
   * @param {Object} user - User object with id, username, passwordHash, role, createdAt, updatedAt
   * @returns {boolean} - Success status
   */
  saveUser(user) {
    // Validate required fields
    if (!user || !user.id || !user.username || !user.passwordHash || !user.role) {
      console.error('Invalid user object: missing required fields');
      return false;
    }

    // Check if username already exists
    if (this.usernameExists(user.username)) {
      console.error('Username already exists:', user.username);
      return false;
    }

    const users = this._getAllUsers();
    users.push(user);
    return this._saveAllUsers(users);
  }

  /**
   * Get user by username
   * @param {string} username
   * @returns {Object|null} User object or null if not found
   */
  getUserByUsername(username) {
    if (!username) {
      return null;
    }

    const users = this._getAllUsers();
    return users.find(user => user.username === username) || null;
  }

  /**
   * Get user by ID
   * @param {string} userId
   * @returns {Object|null} User object or null if not found
   */
  getUserById(userId) {
    if (!userId) {
      return null;
    }

    const users = this._getAllUsers();
    return users.find(user => user.id === userId) || null;
  }

  /**
   * Update user data
   * @param {string} userId - User ID
   * @param {Object} updates - Fields to update (e.g., { passwordHash: '...', updatedAt: timestamp })
   * @returns {boolean} - Success status
   */
  updateUser(userId, updates) {
    if (!userId || !updates) {
      console.error('Invalid parameters for updateUser');
      return false;
    }

    const users = this._getAllUsers();
    const userIndex = users.findIndex(user => user.id === userId);

    if (userIndex === -1) {
      console.error('User not found:', userId);
      return false;
    }

    // Prevent updating immutable fields
    const { id, username, createdAt, ...allowedUpdates } = updates;

    // Update the user with allowed fields
    users[userIndex] = {
      ...users[userIndex],
      ...allowedUpdates,
      updatedAt: Date.now() // Always update the timestamp
    };

    return this._saveAllUsers(users);
  }

  /**
   * Check if username exists
   * @param {string} username
   * @returns {boolean}
   */
  usernameExists(username) {
    if (!username) {
      return false;
    }

    const users = this._getAllUsers();
    return users.some(user => user.username === username);
  }

  /**
   * Get all users (for testing/admin purposes)
   * @returns {Array} Array of user objects
   */
  getAllUsers() {
    return this._getAllUsers();
  }

  /**
   * Clear all users (for testing purposes)
   */
  clearAll() {
    localStorage.removeItem(this.storageKey);
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UserStorage;
}

// Prevent redeclaration in browser
if (typeof window !== 'undefined' && !window.UserStorage) {
  window.UserStorage = UserStorage;
}
