/**
 * Property-Based Tests for AuthManager
 * Tests universal correctness properties using fast-check
 * Feature: authentication-rbac
 */

const fc = require('fast-check');
const AuthManagerClass = require('./AuthManager');
const UserStorageClass = require('./storage/UserStorage');
const SessionManagerClass = require('./storage/SessionManager');
const PasswordHasher = require('./utils/PasswordHasher');

// Helper generators for valid inputs
const validUsername = () => fc.stringMatching(/^[a-zA-Z0-9]{3,20}$/);
const validPassword = () => fc.stringMatching(/^[a-zA-Z0-9]{6,50}$/);

describe('AuthManager - Property-Based Tests', () => {
  let authManager;
  let sessionManager;
  let userStorage;
  let passwordHasher;

  beforeEach(() => {
    localStorage.clear();
    authManager = new AuthManagerClass();
    sessionManager = new SessionManagerClass();
    userStorage = new UserStorageClass();
    passwordHasher = new PasswordHasher();
  });

  // Property 1: Valid Registration Creates User Account
  describe('Property 1: Valid Registration Creates User Account', () => {
    it('should create user account for any valid registration data', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          fc.constantFrom('student', 'teacher'),
          async (username, password, role) => {
            localStorage.clear();
            
            const result = await authManager.register(username, password, role);
            
            expect(result.success).toBe(true);
            const user = userStorage.getUserByUsername(username);
            expect(user).not.toBeNull();
            expect(user.role).toBe(role);
            expect(user.passwordHash).not.toBe(password);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 2: Duplicate Username Rejection
  describe('Property 2: Duplicate Username Rejection', () => {
    it('should reject registration with duplicate username regardless of password or role', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          validPassword(),
          fc.constantFrom('student', 'teacher'),
          fc.constantFrom('student', 'teacher'),
          async (username, password1, password2, role1, role2) => {
            localStorage.clear();
            
            // First registration succeeds
            const result1 = await authManager.register(username, password1, role1);
            expect(result1.success).toBe(true);
            
            // Second registration with same username fails
            const result2 = await authManager.register(username, password2, role2);
            expect(result2.success).toBe(false);
            expect(result2.message).toContain('already');
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 3: Registration Input Validation
  describe('Property 3: Registration Input Validation', () => {
    it('should reject registration with invalid inputs', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.oneof(
            fc.constant(''),
            fc.constant('   ')
          ),
          fc.oneof(
            fc.constant(''),
            fc.constant('   ')
          ),
          async (username, password) => {
            localStorage.clear();
            
            const result = await authManager.register(username, password, 'student');
            // Should reject because username and password are empty or whitespace
            expect(result.success).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 5: Valid Login Creates Session
  describe('Property 5: Valid Login Creates Session', () => {
    it('should create session for any valid login with matching credentials and role', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          fc.constantFrom('student', 'teacher'),
          async (username, password, role) => {
            localStorage.clear();
            
            // Register user
            await authManager.register(username, password, role);
            
            // Login
            const result = await authManager.login(username, password, role);
            
            expect(result.success).toBe(true);
            expect(result.user).not.toBeNull();
            expect(result.user.username).toBe(username);
            expect(result.user.role).toBe(role);
            
            // Verify session exists
            const session = sessionManager.getSession();
            expect(session).not.toBeNull();
            expect(session.username).toBe(username);
            expect(session.role).toBe(role);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 6: Invalid Credentials Rejection
  describe('Property 6: Invalid Credentials Rejection', () => {
    it('should reject login with invalid credentials', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          validPassword(),
          async (username, correctPassword, wrongPassword) => {
            fc.pre(correctPassword !== wrongPassword);
            
            localStorage.clear();
            
            // Register user
            await authManager.register(username, correctPassword, 'student');
            
            // Try login with wrong password
            const result = await authManager.login(username, wrongPassword, 'student');
            
            expect(result.success).toBe(false);
            expect(result.user).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should reject login with non-existent username', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          async (username, password) => {
            localStorage.clear();
            
            const result = await authManager.login(username, password, 'student');
            
            expect(result.success).toBe(false);
            expect(result.user).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 8: Role Mismatch Rejection
  describe('Property 8: Role Mismatch Rejection', () => {
    it('should reject login when role does not match registered role', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          async (username, password) => {
            localStorage.clear();
            
            // Register as student
            await authManager.register(username, password, 'student');
            
            // Try to login as teacher
            const result = await authManager.login(username, password, 'teacher');
            
            expect(result.success).toBe(false);
            expect(result.user).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 9: Session Persistence
  describe('Property 9: Session Persistence', () => {
    it('should maintain valid session across page refreshes', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          fc.constantFrom('student', 'teacher'),
          async (username, password, role) => {
            localStorage.clear();
            
            // Register and login
            await authManager.register(username, password, role);
            const loginResult = await authManager.login(username, password, role);
            expect(loginResult.success).toBe(true);
            
            // Simulate page refresh by creating new instances
            const newAuthManager = new AuthManagerClass();
            const newSessionManager = new SessionManagerClass();
            
            // Session should still be valid
            const session = newSessionManager.getSession();
            expect(session).not.toBeNull();
            expect(session.username).toBe(username);
            expect(session.role).toBe(role);
            
            // validateSession should return user
            const validatedUser = newAuthManager.validateSession();
            expect(validatedUser).not.toBeNull();
            expect(validatedUser.username).toBe(username);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 11: Logout Clears Session
  describe('Property 11: Logout Clears Session', () => {
    it('should completely clear session data after logout', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          fc.constantFrom('student', 'teacher'),
          async (username, password, role) => {
            localStorage.clear();
            
            // Register and login
            await authManager.register(username, password, role);
            const loginResult = await authManager.login(username, password, role);
            expect(loginResult.success).toBe(true);
            
            // Verify session exists
            let session = sessionManager.getSession();
            expect(session).not.toBeNull();
            
            // Logout
            authManager.logout();
            
            // Verify session is cleared
            session = sessionManager.getSession();
            expect(session).toBeNull();
            
            // Verify validateSession returns null
            const validatedUser = authManager.validateSession();
            expect(validatedUser).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 15: Password Storage Security
  describe('Property 15: Password Storage Security', () => {
    it('should never store plain text passwords', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          async (username, password) => {
            localStorage.clear();
            
            await authManager.register(username, password, 'student');
            
            const user = userStorage.getUserByUsername(username);
            expect(user.passwordHash).not.toBe(password);
            expect(user.passwordHash).toHaveLength(64); // SHA-256 hex
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 16: Password Hashing Consistency (Round Trip)
  describe('Property 16: Password Hashing Consistency (Round Trip)', () => {
    it('should consistently hash and verify passwords', async () => {
      await fc.assert(
        fc.asyncProperty(
          validPassword(),
          async (password) => {
            const hash = await passwordHasher.hash(password);
            const isValid = await passwordHasher.verify(password, hash);
            
            expect(isValid).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should reject incorrect passwords during verification', async () => {
      await fc.assert(
        fc.asyncProperty(
          validPassword(),
          validPassword(),
          async (password1, password2) => {
            fc.pre(password1 !== password2);
            
            const hash = await passwordHasher.hash(password1);
            const isValid = await passwordHasher.verify(password2, hash);
            
            expect(isValid).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
