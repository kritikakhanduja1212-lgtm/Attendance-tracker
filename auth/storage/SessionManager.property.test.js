/**
 * Property-Based Tests for SessionManager
 * Tests universal correctness properties using fast-check
 * Feature: authentication-rbac
 */

const fc = require('fast-check');
const SessionManagerClass = require('./SessionManager');

// Helper generators for valid inputs
const validId = () => fc.stringMatching(/^[a-zA-Z0-9]{1,20}$/);
const validUsername = () => fc.stringMatching(/^[a-zA-Z0-9]{1,20}$/);

describe('SessionManager - Property-Based Tests', () => {
  let sessionManager;

  beforeEach(() => {
    localStorage.clear();
    sessionManager = new SessionManagerClass();
  });

  // Property 9: Sesger specific)
  describe('Property 9: Session Persistence', () => {
    it('should persist session data in localStorage', () => {
      fc.assert(
        fc.property(
          validId(),
          validUsername(),
          fc.constantFrom('student', 'teacher'),
          (userId, username, role) => {
            localStorage.clear();
            
            const user = { id: userId, username, role };
            sessionManager.createSession(user);
            
            // Verify session exists
            const session = sessionManager.getSession();
            expect(session).not.toBeNull();
            expect(session.userId).toBe(userId);
            expect(session.username).toBe(username);
            expect(session.role).toBe(role);
            
            // Verify hasValidSession returns true
            expect(sessionManager.hasValidSession()).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 10: Invalid Session Redirect
  describe('Property 10: Invalid Session Redirect', () => {
    it('should return null for invalid or missing session', () => {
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
            
            const session = sessionManager.getSession();
            expect(session).toBeNull();
            expect(sessionManager.hasValidSession()).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return false for incomplete session objects', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant('{}'),
            fc.constant('{"userId": "123"}'),
            fc.constant('{"username": "test"}'),
            fc.constant('{"role": "student"}')
          ),
          (incompleteData) => {
            localStorage.clear();
            localStorage.setItem('attendance_auth_session', incompleteData);
            
            // hasValidSession should return false for incomplete data
            expect(sessionManager.hasValidSession()).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });t('should return false for incomplete session objects', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant('{}'),
            fc.constant('{"userId": "123"}'),
            fc.constant('{"username": "test"}'),
            fc.constant('{"role": "student"}')
          ),
          (incompleteData) => {
            localStorage.clear();
            localStorage.setItem('attendance_auth_session', incompleteData);
            
            // hasValidSession should return false for incomplete data
            expect(sessionManager.hasValidSession()).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
  // Property 11: Logout Clears Session
  describe('Property 11: Logout Clears Session', () => {
    it('should completely clear session data', () => {
      fc.assert(
        fc.property(
          validId(),
          validUsername(),
          fc.constantFrom('student', 'teacher'),
          (userId, username, role) => {
            localStorage.clear();
            
            // Create session
            const user = { id: userId, username, role };
            sessionManager.createSession(user);
            expect(sessionManager.hasValidSession()).toBe(true);
            
            // Clear session
            sessionManager.clearSession();
            
            // Verify session is cleared
            expect(sessionManager.getSession()).toBeNull();
            expect(sessionManager.hasValidSession()).toBe(false);
            
            // Verify localStorage key is removed
            expect(localStorage.getItem('attendance_auth_session')).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
