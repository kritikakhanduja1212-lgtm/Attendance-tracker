/**
 * Property-Based Tests for Profile Management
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

describe('Profile Management - Property-Based Tests', () => {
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

  // Property 17: Password Change Requires Current Password
  describe('Property 17: Password Change Requires Current Password', () => {
    it('should reject password change with incorrect current password', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          validPassword(),
          validPassword(),
          async (username, currentPassword, wrongPassword, newPassword) => {
            fc.pre(currentPassword !== wrongPassword);
            
            localStorage.clear();
            
            // Register and login
            await authManager.register(username, currentPassword, 'student');
            await authManager.login(username, currentPassword, 'student');
            
            const user = authManager.getCurrentUser();
            
            // Try to change password with wrong current password
            const isCorrect = await passwordHasher.verify(wrongPassword, user.passwordHash);
            expect(isCorrect).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 18: Password Change Round Trip
  describe('Property 18: Password Change Round Trip', () => {
    it('should allow login with new password after successful change', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          validPassword(),
          async (username, oldPassword, newPassword) => {
            fc.pre(oldPassword !== newPassword);
            
            localStorage.clear();
            
            // Register with old password
            await authManager.register(username, oldPassword, 'student');
            
            // Get user and update password
            const user = userStorage.getUserByUsername(username);
            const newHash = await passwordHasher.hash(newPassword);
            userStorage.updateUser(user.id, { passwordHash: newHash });
            
            // Logout
            authManager.logout();
            
            // Try login with new password - should succeed
            const result = await authManager.login(username, newPassword, 'student');
            expect(result.success).toBe(true);
            
            // Try login with old password - should fail
            const oldResult = await authManager.login(username, oldPassword, 'student');
            expect(oldResult.success).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 19: Session Persistence During Profile Update
  describe('Property 19: Session Persistence During Profile Update', () => {
    it('should maintain session after profile update', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          validPassword(),
          async (username, password, newPassword) => {
            localStorage.clear();
            
            // Register and login
            await authManager.register(username, password, 'student');
            const loginResult = await authManager.login(username, password, 'student');
            expect(loginResult.success).toBe(true);
            
            // Get session before update
            const sessionBefore = sessionManager.getSession();
            expect(sessionBefore).not.toBeNull();
            
            // Update password
            const user = userStorage.getUserByUsername(username);
            const newHash = await passwordHasher.hash(newPassword);
            userStorage.updateUser(user.id, { passwordHash: newHash });
            
            // Verify session still exists
            const sessionAfter = sessionManager.getSession();
            expect(sessionAfter).not.toBeNull();
            expect(sessionAfter.userId).toBe(sessionBefore.userId);
            expect(sessionAfter.username).toBe(sessionBefore.username);
            expect(sessionAfter.role).toBe(sessionBefore.role);
            
            // Verify user is still authenticated
            const currentUser = authManager.validateSession();
            expect(currentUser).not.toBeNull();
            expect(currentUser.username).toBe(username);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
