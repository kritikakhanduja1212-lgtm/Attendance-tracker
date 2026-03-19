/**
 * Unit tests for SessionManager class
 * Tests session creation, retrieval, clearing, and validation
 */

const SessionManager = require('./SessionManager');

describe('SessionManager', () => {
  let sessionManager;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    sessionManager = new SessionManager();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  describe('createSession', () => {
    it('should create a valid session for a user', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);

      const session = sessionManager.getSession();
      expect(session).not.toBeNull();
      expect(session.userId).toBe('user-id-123');
      expect(session.username).toBe('testuser');
      expect(session.role).toBe('student');
      expect(session.timestamp).toBeDefined();
      expect(typeof session.timestamp).toBe('number');
    });

    it('should create session with current timestamp', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'teacher'
      };

      const beforeTime = Date.now();
      sessionManager.createSession(user);
      const afterTime = Date.now();

      const session = sessionManager.getSession();
      expect(session.timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(session.timestamp).toBeLessThanOrEqual(afterTime);
    });

    it('should not create session for user with missing id', () => {
      const user = {
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);

      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should not create session for user with missing username', () => {
      const user = {
        id: 'user-id-123',
        role: 'student'
      };

      sessionManager.createSession(user);

      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should not create session for user with missing role', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser'
      };

      sessionManager.createSession(user);

      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should not create session for null user', () => {
      sessionManager.createSession(null);

      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should not create session for undefined user', () => {
      sessionManager.createSession(undefined);

      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should overwrite existing session when creating new session', () => {
      const user1 = {
        id: 'user-id-1',
        username: 'user1',
        role: 'student'
      };

      const user2 = {
        id: 'user-id-2',
        username: 'user2',
        role: 'teacher'
      };

      sessionManager.createSession(user1);
      sessionManager.createSession(user2);

      const session = sessionManager.getSession();
      expect(session.userId).toBe('user-id-2');
      expect(session.username).toBe('user2');
      expect(session.role).toBe('teacher');
    });

    it('should create session for teacher role', () => {
      const user = {
        id: 'teacher-id',
        username: 'teacheruser',
        role: 'teacher'
      };

      sessionManager.createSession(user);

      const session = sessionManager.getSession();
      expect(session.role).toBe('teacher');
    });

    it('should create session for student role', () => {
      const user = {
        id: 'student-id',
        username: 'studentuser',
        role: 'student'
      };

      sessionManager.createSession(user);

      const session = sessionManager.getSession();
      expect(session.role).toBe('student');
    });
  });

  describe('getSession', () => {
    it('should return session when it exists', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);
      const session = sessionManager.getSession();

      expect(session).not.toBeNull();
      expect(session.userId).toBe('user-id-123');
      expect(session.username).toBe('testuser');
      expect(session.role).toBe('student');
    });

    it('should return null when no session exists', () => {
      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should return null when localStorage is empty', () => {
      localStorage.clear();
      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should handle corrupted session data gracefully', () => {
      // Manually corrupt the session data
      localStorage.setItem('attendance_auth_session', 'invalid json');

      const session = sessionManager.getSession();
      expect(session).toBeNull();
    });

    it('should return complete session object with all fields', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'teacher'
      };

      sessionManager.createSession(user);
      const session = sessionManager.getSession();

      expect(session).toHaveProperty('userId');
      expect(session).toHaveProperty('username');
      expect(session).toHaveProperty('role');
      expect(session).toHaveProperty('timestamp');
    });
  });

  describe('clearSession', () => {
    it('should remove session from localStorage', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);
      expect(sessionManager.getSession()).not.toBeNull();

      sessionManager.clearSession();
      expect(sessionManager.getSession()).toBeNull();
    });

    it('should not throw error when clearing non-existent session', () => {
      expect(() => {
        sessionManager.clearSession();
      }).not.toThrow();
    });

    it('should completely remove session key from localStorage', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);
      sessionManager.clearSession();

      const data = localStorage.getItem('attendance_auth_session');
      expect(data).toBeNull();
    });

    it('should allow creating new session after clearing', () => {
      const user1 = {
        id: 'user-id-1',
        username: 'user1',
        role: 'student'
      };

      const user2 = {
        id: 'user-id-2',
        username: 'user2',
        role: 'teacher'
      };

      sessionManager.createSession(user1);
      sessionManager.clearSession();
      sessionManager.createSession(user2);

      const session = sessionManager.getSession();
      expect(session.userId).toBe('user-id-2');
      expect(session.username).toBe('user2');
    });
  });

  describe('hasValidSession', () => {
    it('should return true when valid session exists', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);
      expect(sessionManager.hasValidSession()).toBe(true);
    });

    it('should return false when no session exists', () => {
      expect(sessionManager.hasValidSession()).toBe(false);
    });

    it('should return false after session is cleared', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);
      sessionManager.clearSession();
      
      expect(sessionManager.hasValidSession()).toBe(false);
    });

    it('should return false for session with missing userId', () => {
      // Manually create invalid session
      const invalidSession = {
        username: 'testuser',
        role: 'student',
        timestamp: Date.now()
      };
      localStorage.setItem('attendance_auth_session', JSON.stringify(invalidSession));

      expect(sessionManager.hasValidSession()).toBe(false);
    });

    it('should return false for session with missing username', () => {
      // Manually create invalid session
      const invalidSession = {
        userId: 'user-id-123',
        role: 'student',
        timestamp: Date.now()
      };
      localStorage.setItem('attendance_auth_session', JSON.stringify(invalidSession));

      expect(sessionManager.hasValidSession()).toBe(false);
    });

    it('should return false for session with missing role', () => {
      // Manually create invalid session
      const invalidSession = {
        userId: 'user-id-123',
        username: 'testuser',
        timestamp: Date.now()
      };
      localStorage.setItem('attendance_auth_session', JSON.stringify(invalidSession));

      expect(sessionManager.hasValidSession()).toBe(false);
    });

    it('should return false for session with missing timestamp', () => {
      // Manually create invalid session
      const invalidSession = {
        userId: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };
      localStorage.setItem('attendance_auth_session', JSON.stringify(invalidSession));

      expect(sessionManager.hasValidSession()).toBe(false);
    });

    it('should return false for corrupted session data', () => {
      localStorage.setItem('attendance_auth_session', 'invalid json');
      expect(sessionManager.hasValidSession()).toBe(false);
    });

    it('should return true for session with all required fields', () => {
      const validSession = {
        userId: 'user-id-123',
        username: 'testuser',
        role: 'student',
        timestamp: Date.now()
      };
      localStorage.setItem('attendance_auth_session', JSON.stringify(validSession));

      expect(sessionManager.hasValidSession()).toBe(true);
    });
  });

  describe('Edge cases', () => {
    it('should use correct storage key', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);

      // Verify data is stored under correct key
      const data = localStorage.getItem('attendance_auth_session');
      expect(data).not.toBeNull();

      const parsed = JSON.parse(data);
      expect(parsed.userId).toBe('user-id-123');
    });

    it('should handle special characters in username', () => {
      const user = {
        id: 'user-id-123',
        username: 'test@user.com',
        role: 'student'
      };

      sessionManager.createSession(user);
      const session = sessionManager.getSession();

      expect(session.username).toBe('test@user.com');
    });

    it('should handle very long usernames', () => {
      const longUsername = 'a'.repeat(1000);
      const user = {
        id: 'user-id-123',
        username: longUsername,
        role: 'student'
      };

      sessionManager.createSession(user);
      const session = sessionManager.getSession();

      expect(session.username).toBe(longUsername);
    });

    it('should preserve session data types', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      sessionManager.createSession(user);
      const session = sessionManager.getSession();

      expect(typeof session.userId).toBe('string');
      expect(typeof session.username).toBe('string');
      expect(typeof session.role).toBe('string');
      expect(typeof session.timestamp).toBe('number');
    });

    it('should not include extra user fields in session', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student',
        extraField: 'should not be in session',
        passwordHash: 'should not be in session'
      };

      sessionManager.createSession(user);
      const session = sessionManager.getSession();

      expect(session).not.toHaveProperty('extraField');
      expect(session).not.toHaveProperty('passwordHash');
      expect(Object.keys(session)).toEqual(['userId', 'username', 'role', 'timestamp']);
    });
  });

  describe('Session persistence', () => {
    it('should persist session across SessionManager instances', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'student'
      };

      const manager1 = new SessionManager();
      manager1.createSession(user);

      const manager2 = new SessionManager();
      const session = manager2.getSession();

      expect(session).not.toBeNull();
      expect(session.userId).toBe('user-id-123');
      expect(session.username).toBe('testuser');
    });

    it('should maintain session data after page refresh simulation', () => {
      const user = {
        id: 'user-id-123',
        username: 'testuser',
        role: 'teacher'
      };

      sessionManager.createSession(user);

      // Simulate page refresh by creating new instance
      const newSessionManager = new SessionManager();
      const session = newSessionManager.getSession();

      expect(session).not.toBeNull();
      expect(session.userId).toBe('user-id-123');
      expect(session.role).toBe('teacher');
    });
  });
});
