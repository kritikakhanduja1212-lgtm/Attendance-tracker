/**
 * Property-Based Tests for NavigationGuard
 * Tests universal correctness properties using fast-check
 * Feature: authentication-rbac
 */

const fc = require('fast-check');
const NavigationGuard = require('./NavigationGuard');
const AuthManagerClass = require('./AuthManager');
const SessionManagerClass = require('./storage/SessionManager');

// Helper generators for valid inputs
const validUsername = () => fc.stringMatching(/^[a-zA-Z0-9]{3,20}$/);
const validPassword = () => fc.stringMatching(/^[a-zA-Z0-9]{6,50}$/);

describe('NavigationGuard - Property-Based Tests', () => {
  let authManager;
  let sessionManager;

  beforeEach(() => {
    localStorage.clear();
    authManager = new AuthManagerClass();
    sessionManager = new SessionManagerClass();
  });

  // Property 10: Invalid Session Redirect
  describe('Property 10: Invalid Session Redirect', () => {
    it('should detect invalid or missing session', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant(null),
            fc.constant(undefined),
            fc.constant('invalid json'),
            fc.constant('not json at all')
          ),
          (invalidData) => {
            localStorage.clear();
            
            if (invalidData !== null && invalidData !== undefined) {
              localStorage.setItem('attendance_auth_session', invalidData);
            }
            
            // Validate session should return null for invalid data
            const session = sessionManager.getSession();
            expect(session).toBeNull();
            expect(sessionManager.hasValidSession()).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 20: Post-Logout Access Prevention
  describe('Property 20: Post-Logout Access Prevention', () => {
    it('should clear session after logout', async () => {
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
            expect(sessionManager.hasValidSession()).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 21: Unauthenticated Access Protection
  describe('Property 21: Unauthenticated Access Protection', () => {
    it('should detect unauthenticated state', () => {
      fc.assert(
        fc.property(
          fc.array(fc.constantFrom('student', 'teacher'), { minLength: 1, maxLength: 2 }),
          (allowedRoles) => {
            localStorage.clear();
            
            // Without authentication, session should be invalid
            const session = sessionManager.getSession();
            expect(session).toBeNull();
            expect(sessionManager.hasValidSession()).toBe(false);
            
            // Validate session should return null
            const validatedUser = authManager.validateSession();
            expect(validatedUser).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
