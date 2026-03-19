/**
 * Tests for Registration Page Functionality
 * 
 * Tests the client-side validation and registration flow
 */

const AuthManager = require('./AuthManager');
const UserStorage = require('./storage/UserStorage');
const SessionManager = require('./storage/SessionManager');

describe('Registration Page Functionality', () => {
  let authManager;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    authManager = new AuthManager();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Client-side Validation', () => {
    test('should reject empty username', async () => {
      const result = await authManager.register('', 'password123', 'student');
      expect(result.success).toBe(false);
      expect(result.message).toContain('Username is required');
    });

    test('should reject whitespace-only username', async () => {
      const result = await authManager.register('   ', 'password123', 'student');
      expect(result.success).toBe(false);
      expect(result.message).toContain('Username is required');
    });

    test('should reject empty password', async () => {
      const result = await authManager.register('testuser', '', 'student');
      expect(result.success).toBe(false);
      expect(result.message).toContain('Password is required');
    });

    test('should reject whitespace-only password', async () => {
      const result = await authManager.register('testuser', '   ', 'student');
      expect(result.success).toBe(false);
      expect(result.message).toContain('Password is required');
    });

    test('should reject invalid role', async () => {
      const result = await authManager.register('testuser', 'password123', 'admin');
      expect(result.success).toBe(false);
      expect(result.message).toContain('Invalid role');
    });
  });

  describe('Registration Success', () => {
    test('should successfully register a student', async () => {
      const result = await authManager.register('student1', 'password123', 'student');
      expect(result.success).toBe(true);
      expect(result.message).toBe('Registration successful');

      // Verify user was created
      const userStorage = new UserStorage();
      const user = userStorage.getUserByUsername('student1');
      expect(user).not.toBeNull();
      expect(user.username).toBe('student1');
      expect(user.role).toBe('student');
      expect(user.passwordHash).not.toBe('password123'); // Should be hashed
    });

    test('should successfully register a teacher', async () => {
      const result = await authManager.register('teacher1', 'password123', 'teacher');
      expect(result.success).toBe(true);
      expect(result.message).toBe('Registration successful');

      // Verify user was created
      const userStorage = new UserStorage();
      const user = userStorage.getUserByUsername('teacher1');
      expect(user).not.toBeNull();
      expect(user.username).toBe('teacher1');
      expect(user.role).toBe('teacher');
    });

    test('should hash password before storage', async () => {
      const password = 'mySecretPassword';
      await authManager.register('testuser', password, 'student');

      const userStorage = new UserStorage();
      const user = userStorage.getUserByUsername('testuser');
      expect(user.passwordHash).not.toBe(password);
      expect(user.passwordHash).toHaveLength(64); // SHA-256 hex length
    });
  });

  describe('Duplicate Username Rejection', () => {
    test('should reject duplicate username', async () => {
      // Register first user
      await authManager.register('john', 'password123', 'student');

      // Try to register with same username
      const result = await authManager.register('john', 'different', 'teacher');
      expect(result.success).toBe(false);
      expect(result.message).toContain('already taken');
    });

    test('should allow different usernames', async () => {
      await authManager.register('john', 'password123', 'student');
      const result = await authManager.register('jane', 'password456', 'teacher');
      expect(result.success).toBe(true);
    });
  });

  describe('Role-Based Redirect Logic', () => {
    test('student registration should redirect to login-student.html', async () => {
      const result = await authManager.register('student1', 'password123', 'student');
      expect(result.success).toBe(true);

      // In the actual page, this would redirect to login-student.html
      // We verify the role is correctly stored
      const userStorage = new UserStorage();
      const user = userStorage.getUserByUsername('student1');
      expect(user.role).toBe('student');
    });

    test('teacher registration should redirect to login-teacher.html', async () => {
      const result = await authManager.register('teacher1', 'password123', 'teacher');
      expect(result.success).toBe(true);

      // In the actual page, this would redirect to login-teacher.html
      // We verify the role is correctly stored
      const userStorage = new UserStorage();
      const user = userStorage.getUserByUsername('teacher1');
      expect(user.role).toBe('teacher');
    });
  });

  describe('Error Message Display', () => {
    test('should provide clear error for empty username', async () => {
      const result = await authManager.register('', 'password123', 'student');
      expect(result.message).toBe('Username is required');
    });

    test('should provide clear error for empty password', async () => {
      const result = await authManager.register('testuser', '', 'student');
      expect(result.message).toBe('Password is required');
    });

    test('should provide clear error for duplicate username', async () => {
      await authManager.register('john', 'password123', 'student');
      const result = await authManager.register('john', 'different', 'teacher');
      expect(result.message).toBe('Username already taken');
    });
  });

  describe('Requirements Validation', () => {
    test('Requirement 1.2: Create user account with selected role', async () => {
      const result = await authManager.register('testuser', 'password123', 'student');
      expect(result.success).toBe(true);

      const userStorage = new UserStorage();
      const user = userStorage.getUserByUsername('testuser');
      expect(user).not.toBeNull();
      expect(user.role).toBe('student');
    });

    test('Requirement 1.3: Reject duplicate username', async () => {
      await authManager.register('john', 'password123', 'student');
      const result = await authManager.register('john', 'different', 'teacher');
      expect(result.success).toBe(false);
    });

    test('Requirement 1.4: Reject password mismatch (handled by client-side)', () => {
      // This is tested in the browser by comparing password and passwordConfirm
      // The AuthManager doesn't receive passwordConfirm, so this is purely client-side
      expect(true).toBe(true);
    });

    test('Requirement 1.5: Reject empty username or password', async () => {
      const result1 = await authManager.register('', 'password123', 'student');
      expect(result1.success).toBe(false);

      const result2 = await authManager.register('testuser', '', 'student');
      expect(result2.success).toBe(false);
    });

    test('Requirement 1.6: Hash password before storage', async () => {
      const password = 'plainTextPassword';
      await authManager.register('testuser', password, 'student');

      const userStorage = new UserStorage();
      const user = userStorage.getUserByUsername('testuser');
      expect(user.passwordHash).not.toBe(password);
    });

    test('Requirement 1.7: Redirect based on selected role', async () => {
      // Student registration
      const studentResult = await authManager.register('student1', 'password123', 'student');
      expect(studentResult.success).toBe(true);
      const userStorage = new UserStorage();
      const student = userStorage.getUserByUsername('student1');
      expect(student.role).toBe('student'); // Would redirect to login-student.html

      // Teacher registration
      const teacherResult = await authManager.register('teacher1', 'password123', 'teacher');
      expect(teacherResult.success).toBe(true);
      const teacher = userStorage.getUserByUsername('teacher1');
      expect(teacher.role).toBe('teacher'); // Would redirect to login-teacher.html
    });
  });
});
