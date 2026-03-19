/**
 * Unit Tests for AuthManager
 */

const AuthManager = require('./AuthManager');
const UserStorage = require('./storage/UserStorage');
const SessionManager = require('./storage/SessionManager');

describe('AuthManager', () => {
  let authManager;
  let userStorage;
  let sessionManager;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    authManager = new AuthManager();
    userStorage = authManager.userStorage;
    sessionManager = authManager.sessionManager;
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('register', () => {
    it('should successfully register a valid user', async () => {
      const result = await authManager.register('john', 'password123', 'student');
      
      expect(result.success).toBe(true);
      expect(result.message).toBe('Registration successful');
      
      // Verify user was saved
      const user = userStorage.getUserByUsername('john');
      expect(user).not.toBeNull();
      expect(user.username).toBe('john');
      expect(user.role).toBe('student');
      expect(user.passwordHash).not.toBe('password123'); // Should be hashed
    });

    it('should reject registration with empty username', async () => {
      const result = await authManager.register('', 'password123', 'student');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Username is required');
    });

    it('should reject registration with whitespace-only username', async () => {
      const result = await authManager.register('   ', 'password123', 'student');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Username is required');
    });

    it('should reject registration with empty password', async () => {
      const result = await authManager.register('john', '', 'student');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Password is required');
    });

    it('should reject registration with whitespace-only password', async () => {
      const result = await authManager.register('john', '   ', 'student');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Password is required');
    });

    it('should reject registration with invalid role', async () => {
      const result = await authManager.register('john', 'password123', 'admin');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Invalid role');
    });

    it('should reject registration with duplicate username', async () => {
      await authManager.register('john', 'password123', 'student');
      const result = await authManager.register('john', 'different', 'teacher');
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('already taken');
    });

    it('should hash password before storage', async () => {
      const password = 'mySecretPassword';
      await authManager.register('jane', password, 'teacher');
      
      const user = userStorage.getUserByUsername('jane');
      expect(user.passwordHash).not.toBe(password);
      expect(user.passwordHash).toHaveLength(64); // SHA-256 hex length
    });

    it('should create user with correct timestamps', async () => {
      const beforeTime = Date.now();
      await authManager.register('john', 'password123', 'student');
      const afterTime = Date.now();
      
      const user = userStorage.getUserByUsername('john');
      expect(user.createdAt).toBeGreaterThanOrEqual(beforeTime);
      expect(user.createdAt).toBeLessThanOrEqual(afterTime);
      expect(user.updatedAt).toBe(user.createdAt);
    });

    it('should create user with UUID', async () => {
      await authManager.register('john', 'password123', 'student');
      
      const user = userStorage.getUserByUsername('john');
      expect(user.id).toBeDefined();
      expect(typeof user.id).toBe('string');
      expect(user.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('should register both student and teacher roles', async () => {
      const studentResult = await authManager.register('student1', 'pass123', 'student');
      const teacherResult = await authManager.register('teacher1', 'pass123', 'teacher');
      
      expect(studentResult.success).toBe(true);
      expect(teacherResult.success).toBe(true);
      
      const student = userStorage.getUserByUsername('student1');
      const teacher = userStorage.getUserByUsername('teacher1');
      
      expect(student.role).toBe('student');
      expect(teacher.role).toBe('teacher');
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      // Register test users
      await authManager.register('student1', 'studentPass', 'student');
      await authManager.register('teacher1', 'teacherPass', 'teacher');
    });

    it('should successfully login with valid credentials and matching role', async () => {
      const result = await authManager.login('student1', 'studentPass', 'student');
      
      expect(result.success).toBe(true);
      expect(result.user).not.toBeNull();
      expect(result.user.username).toBe('student1');
      expect(result.user.role).toBe('student');
      expect(result.message).toBe('Login successful');
    });

    it('should create session on successful login', async () => {
      await authManager.login('student1', 'studentPass', 'student');
      
      const session = sessionManager.getSession();
      expect(session).not.toBeNull();
      expect(session.username).toBe('student1');
      expect(session.role).toBe('student');
    });

    it('should reject login with invalid username', async () => {
      const result = await authManager.login('nonexistent', 'password', 'student');
      
      expect(result.success).toBe(false);
      expect(result.user).toBeNull();
      expect(result.message).toContain('Invalid username or password');
    });

    it('should reject login with invalid password', async () => {
      const result = await authManager.login('student1', 'wrongPassword', 'student');
      
      expect(result.success).toBe(false);
      expect(result.user).toBeNull();
      expect(result.message).toContain('Invalid username or password');
    });

    it('should reject login with role mismatch', async () => {
      const result = await authManager.login('student1', 'studentPass', 'teacher');
      
      expect(result.success).toBe(false);
      expect(result.user).toBeNull();
      expect(result.message).toContain('Invalid credentials for this login type');
    });

    it('should reject login with empty username', async () => {
      const result = await authManager.login('', 'password', 'student');
      
      expect(result.success).toBe(false);
      expect(result.user).toBeNull();
    });

    it('should reject login with empty password', async () => {
      const result = await authManager.login('student1', '', 'student');
      
      expect(result.success).toBe(false);
      expect(result.user).toBeNull();
    });

    it('should reject login with invalid role', async () => {
      const result = await authManager.login('student1', 'studentPass', 'admin');
      
      expect(result.success).toBe(false);
      expect(result.user).toBeNull();
      expect(result.message).toContain('Invalid credentials for this login type');
    });

    it('should not create session on failed login', async () => {
      await authManager.login('student1', 'wrongPassword', 'student');
      
      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should return user data without password hash', async () => {
      const result = await authManager.login('student1', 'studentPass', 'student');
      
      expect(result.user).toBeDefined();
      expect(result.user.id).toBeDefined();
      expect(result.user.username).toBe('student1');
      expect(result.user.role).toBe('student');
      expect(result.user.passwordHash).toBeUndefined();
    });

    it('should login teacher with correct credentials', async () => {
      const result = await authManager.login('teacher1', 'teacherPass', 'teacher');
      
      expect(result.success).toBe(true);
      expect(result.user.role).toBe('teacher');
    });

    it('should be case sensitive for passwords', async () => {
      const result = await authManager.login('student1', 'StudentPass', 'student');
      
      expect(result.success).toBe(false);
    });
  });

  describe('validateSession', () => {
    beforeEach(async () => {
      await authManager.register('student1', 'studentPass', 'student');
    });

    it('should return user data for valid session', async () => {
      await authManager.login('student1', 'studentPass', 'student');
      
      const user = authManager.validateSession();
      
      expect(user).not.toBeNull();
      expect(user.username).toBe('student1');
      expect(user.role).toBe('student');
    });

    it('should return null when no session exists', () => {
      const user = authManager.validateSession();
      
      expect(user).toBeNull();
    });

    it('should return null when session is invalid', () => {
      // Manually create invalid session
      localStorage.setItem('attendance_auth_session', 'invalid json');
      
      const user = authManager.validateSession();
      
      expect(user).toBeNull();
    });

    it('should return null and clear session when user no longer exists', async () => {
      await authManager.login('student1', 'studentPass', 'student');
      
      // Delete user from storage
      userStorage.clearAll();
      
      const user = authManager.validateSession();
      
      expect(user).toBeNull();
      expect(sessionManager.getSession()).toBeNull();
    });

    it('should return cached user data from session', async () => {
      await authManager.login('student1', 'studentPass', 'student');
      
      const user = authManager.validateSession();
      
      expect(user.id).toBeDefined();
      expect(user.username).toBe('student1');
      expect(user.role).toBe('student');
    });
  });

  describe('hasPermission', () => {
    beforeEach(async () => {
      await authManager.register('student1', 'studentPass', 'student');
      await authManager.register('teacher1', 'teacherPass', 'teacher');
    });

    it('should return true for teacher with mark_attendance permission', async () => {
      await authManager.login('teacher1', 'teacherPass', 'teacher');
      
      const hasPermission = authManager.hasPermission('mark_attendance');
      
      expect(hasPermission).toBe(true);
    });

    it('should return false for student with mark_attendance permission', async () => {
      await authManager.login('student1', 'studentPass', 'student');
      
      const hasPermission = authManager.hasPermission('mark_attendance');
      
      expect(hasPermission).toBe(false);
    });

    it('should return true for student with view_own_attendance permission', async () => {
      await authManager.login('student1', 'studentPass', 'student');
      
      const hasPermission = authManager.hasPermission('view_own_attendance');
      
      expect(hasPermission).toBe(true);
    });

    it('should return false when no session exists', () => {
      const hasPermission = authManager.hasPermission('mark_attendance');
      
      expect(hasPermission).toBe(false);
    });

    it('should return false for invalid action', async () => {
      await authManager.login('teacher1', 'teacherPass', 'teacher');
      
      const hasPermission = authManager.hasPermission('invalid_action');
      
      expect(hasPermission).toBe(false);
    });
  });

  describe('logout', () => {
    beforeEach(async () => {
      await authManager.register('student1', 'studentPass', 'student');
      await authManager.login('student1', 'studentPass', 'student');
    });

    it('should clear session on logout', () => {
      expect(sessionManager.getSession()).not.toBeNull();
      
      authManager.logout();
      
      expect(sessionManager.getSession()).toBeNull();
    });

    it('should invalidate session after logout', () => {
      authManager.logout();
      
      const user = authManager.validateSession();
      
      expect(user).toBeNull();
    });

    it('should not throw error when logging out without session', () => {
      authManager.logout();
      
      expect(() => authManager.logout()).not.toThrow();
    });
  });

  describe('getCurrentUser', () => {
    beforeEach(async () => {
      await authManager.register('student1', 'studentPass', 'student');
    });

    it('should return current user when logged in', async () => {
      await authManager.login('student1', 'studentPass', 'student');
      
      const user = authManager.getCurrentUser();
      
      expect(user).not.toBeNull();
      expect(user.username).toBe('student1');
      expect(user.role).toBe('student');
    });

    it('should return null when not logged in', () => {
      const user = authManager.getCurrentUser();
      
      expect(user).toBeNull();
    });

    it('should return null after logout', async () => {
      await authManager.login('student1', 'studentPass', 'student');
      authManager.logout();
      
      const user = authManager.getCurrentUser();
      
      expect(user).toBeNull();
    });
  });

  describe('integration scenarios', () => {
    it('should handle complete registration and login flow', async () => {
      // Register
      const registerResult = await authManager.register('newuser', 'password123', 'student');
      expect(registerResult.success).toBe(true);
      
      // Login
      const loginResult = await authManager.login('newuser', 'password123', 'student');
      expect(loginResult.success).toBe(true);
      
      // Validate session
      const user = authManager.validateSession();
      expect(user).not.toBeNull();
      expect(user.username).toBe('newuser');
    });

    it('should handle logout and re-login', async () => {
      await authManager.register('user1', 'pass123', 'student');
      await authManager.login('user1', 'pass123', 'student');
      
      authManager.logout();
      expect(authManager.getCurrentUser()).toBeNull();
      
      const loginResult = await authManager.login('user1', 'pass123', 'student');
      expect(loginResult.success).toBe(true);
      expect(authManager.getCurrentUser()).not.toBeNull();
    });

    it('should maintain separate sessions for different users', async () => {
      await authManager.register('user1', 'pass1', 'student');
      await authManager.register('user2', 'pass2', 'teacher');
      
      // Login as user1
      await authManager.login('user1', 'pass1', 'student');
      let currentUser = authManager.getCurrentUser();
      expect(currentUser.username).toBe('user1');
      
      // Logout and login as user2
      authManager.logout();
      await authManager.login('user2', 'pass2', 'teacher');
      currentUser = authManager.getCurrentUser();
      expect(currentUser.username).toBe('user2');
      expect(currentUser.role).toBe('teacher');
    });
  });
});
