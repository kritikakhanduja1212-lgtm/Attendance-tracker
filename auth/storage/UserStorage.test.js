/**
 * Unit tests for UserStorage class
 * Tests CRUD operations, edge cases, and data validation
 */

const UserStorage = require('./UserStorage');

describe('UserStorage', () => {
  let userStorage;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    userStorage = new UserStorage();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  describe('saveUser', () => {
    it('should save a valid user to localStorage', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hashed-password',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const result = userStorage.saveUser(user);
      expect(result).toBe(true);

      // Verify user was saved
      const savedUser = userStorage.getUserByUsername('testuser');
      expect(savedUser).toEqual(user);
    });

    it('should reject user with missing id', () => {
      const user = {
        username: 'testuser',
        passwordHash: 'hashed-password',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const result = userStorage.saveUser(user);
      expect(result).toBe(false);
    });

    it('should reject user with missing username', () => {
      const user = {
        id: 'test-id-123',
        passwordHash: 'hashed-password',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const result = userStorage.saveUser(user);
      expect(result).toBe(false);
    });

    it('should reject user with missing passwordHash', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const result = userStorage.saveUser(user);
      expect(result).toBe(false);
    });

    it('should reject user with missing role', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hashed-password',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const result = userStorage.saveUser(user);
      expect(result).toBe(false);
    });

    it('should reject duplicate username', () => {
      const user1 = {
        id: 'test-id-1',
        username: 'testuser',
        passwordHash: 'hashed-password-1',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const user2 = {
        id: 'test-id-2',
        username: 'testuser', // Same username
        passwordHash: 'hashed-password-2',
        role: 'teacher',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user1);
      const result = userStorage.saveUser(user2);
      
      expect(result).toBe(false);
      
      // Verify only first user was saved
      const users = userStorage.getAllUsers();
      expect(users.length).toBe(1);
      expect(users[0].id).toBe('test-id-1');
    });

    it('should save multiple users with different usernames', () => {
      const user1 = {
        id: 'test-id-1',
        username: 'user1',
        passwordHash: 'hash1',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const user2 = {
        id: 'test-id-2',
        username: 'user2',
        passwordHash: 'hash2',
        role: 'teacher',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user1);
      userStorage.saveUser(user2);

      const users = userStorage.getAllUsers();
      expect(users.length).toBe(2);
    });
  });

  describe('getUserByUsername', () => {
    it('should return user when username exists', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hashed-password',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      const result = userStorage.getUserByUsername('testuser');
      
      expect(result).toEqual(user);
    });

    it('should return null when username does not exist', () => {
      const result = userStorage.getUserByUsername('nonexistent');
      expect(result).toBeNull();
    });

    it('should return null for empty username', () => {
      const result = userStorage.getUserByUsername('');
      expect(result).toBeNull();
    });

    it('should return null for null username', () => {
      const result = userStorage.getUserByUsername(null);
      expect(result).toBeNull();
    });

    it('should return null for undefined username', () => {
      const result = userStorage.getUserByUsername(undefined);
      expect(result).toBeNull();
    });
  });

  describe('getUserById', () => {
    it('should return user when id exists', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hashed-password',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      const result = userStorage.getUserById('test-id-123');
      
      expect(result).toEqual(user);
    });

    it('should return null when id does not exist', () => {
      const result = userStorage.getUserById('nonexistent-id');
      expect(result).toBeNull();
    });

    it('should return null for empty id', () => {
      const result = userStorage.getUserById('');
      expect(result).toBeNull();
    });

    it('should return null for null id', () => {
      const result = userStorage.getUserById(null);
      expect(result).toBeNull();
    });

    it('should return null for undefined id', () => {
      const result = userStorage.getUserById(undefined);
      expect(result).toBeNull();
    });
  });

  describe('updateUser', () => {
    it('should update user password hash', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'old-hash',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      
      const result = userStorage.updateUser('test-id-123', {
        passwordHash: 'new-hash'
      });

      expect(result).toBe(true);

      const updatedUser = userStorage.getUserById('test-id-123');
      expect(updatedUser.passwordHash).toBe('new-hash');
      expect(updatedUser.username).toBe('testuser'); // Unchanged
      expect(updatedUser.role).toBe('student'); // Unchanged
    });

    it('should update user role', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      
      const result = userStorage.updateUser('test-id-123', {
        role: 'teacher'
      });

      expect(result).toBe(true);

      const updatedUser = userStorage.getUserById('test-id-123');
      expect(updatedUser.role).toBe('teacher');
    });

    it('should update updatedAt timestamp', () => {
      const originalTime = Date.now() - 10000; // 10 seconds ago
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: originalTime,
        updatedAt: originalTime
      };

      userStorage.saveUser(user);
      
      const result = userStorage.updateUser('test-id-123', {
        passwordHash: 'new-hash'
      });

      expect(result).toBe(true);

      const updatedUser = userStorage.getUserById('test-id-123');
      expect(updatedUser.updatedAt).toBeGreaterThan(originalTime);
    });

    it('should not update immutable id field', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      
      userStorage.updateUser('test-id-123', {
        id: 'new-id',
        passwordHash: 'new-hash'
      });

      const updatedUser = userStorage.getUserById('test-id-123');
      expect(updatedUser.id).toBe('test-id-123'); // ID unchanged
      expect(updatedUser.passwordHash).toBe('new-hash'); // Other field updated
    });

    it('should not update immutable username field', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      
      userStorage.updateUser('test-id-123', {
        username: 'newusername',
        passwordHash: 'new-hash'
      });

      const updatedUser = userStorage.getUserById('test-id-123');
      expect(updatedUser.username).toBe('testuser'); // Username unchanged
      expect(updatedUser.passwordHash).toBe('new-hash'); // Other field updated
    });

    it('should not update immutable createdAt field', () => {
      const originalTime = Date.now() - 10000;
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: originalTime,
        updatedAt: originalTime
      };

      userStorage.saveUser(user);
      
      userStorage.updateUser('test-id-123', {
        createdAt: Date.now(),
        passwordHash: 'new-hash'
      });

      const updatedUser = userStorage.getUserById('test-id-123');
      expect(updatedUser.createdAt).toBe(originalTime); // createdAt unchanged
      expect(updatedUser.passwordHash).toBe('new-hash'); // Other field updated
    });

    it('should return false when user does not exist', () => {
      const result = userStorage.updateUser('nonexistent-id', {
        passwordHash: 'new-hash'
      });

      expect(result).toBe(false);
    });

    it('should return false for null userId', () => {
      const result = userStorage.updateUser(null, {
        passwordHash: 'new-hash'
      });

      expect(result).toBe(false);
    });

    it('should return false for null updates', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      
      const result = userStorage.updateUser('test-id-123', null);
      expect(result).toBe(false);
    });
  });

  describe('usernameExists', () => {
    it('should return true when username exists', () => {
      const user = {
        id: 'test-id-123',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      
      const result = userStorage.usernameExists('testuser');
      expect(result).toBe(true);
    });

    it('should return false when username does not exist', () => {
      const result = userStorage.usernameExists('nonexistent');
      expect(result).toBe(false);
    });

    it('should return false for empty username', () => {
      const result = userStorage.usernameExists('');
      expect(result).toBe(false);
    });

    it('should return false for null username', () => {
      const result = userStorage.usernameExists(null);
      expect(result).toBe(false);
    });

    it('should return false for undefined username', () => {
      const result = userStorage.usernameExists(undefined);
      expect(result).toBe(false);
    });
  });

  describe('Edge cases', () => {
    it('should handle empty localStorage', () => {
      const users = userStorage.getAllUsers();
      expect(users).toEqual([]);
    });

    it('should handle corrupted localStorage data gracefully', () => {
      // Manually corrupt the data
      localStorage.setItem('attendance_auth_users', 'invalid json');
      
      const users = userStorage.getAllUsers();
      expect(users).toEqual([]);
    });

    it('should preserve existing users when saving new user', () => {
      const user1 = {
        id: 'id-1',
        username: 'user1',
        passwordHash: 'hash1',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      const user2 = {
        id: 'id-2',
        username: 'user2',
        passwordHash: 'hash2',
        role: 'teacher',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user1);
      userStorage.saveUser(user2);

      const users = userStorage.getAllUsers();
      expect(users.length).toBe(2);
      expect(users[0]).toEqual(user1);
      expect(users[1]).toEqual(user2);
    });

    it('should use correct storage key', () => {
      const user = {
        id: 'test-id',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);

      // Verify data is stored under correct key
      const data = localStorage.getItem('attendance_auth_users');
      expect(data).not.toBeNull();
      
      const parsed = JSON.parse(data);
      expect(parsed).toHaveLength(1);
      expect(parsed[0].username).toBe('testuser');
    });
  });

  describe('clearAll', () => {
    it('should remove all users from localStorage', () => {
      const user = {
        id: 'test-id',
        username: 'testuser',
        passwordHash: 'hash',
        role: 'student',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      userStorage.saveUser(user);
      expect(userStorage.getAllUsers().length).toBe(1);

      userStorage.clearAll();
      expect(userStorage.getAllUsers().length).toBe(0);
      expect(localStorage.getItem('attendance_auth_users')).toBeNull();
    });
  });
});
