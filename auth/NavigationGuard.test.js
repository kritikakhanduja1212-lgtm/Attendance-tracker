/**
 * NavigationGuard Unit Tests
 * 
 * Tests the navigation guard functionality including:
 * - Redirect logic for authenticated users
 * - Redirect logic for unauthenticated users
 * - Role-based access control
 * - Prevention of redirect loops
 */

const NavigationGuard = require('./NavigationGuard');
const AuthManager = require('./AuthManager');
const UserStorage = require('./storage/UserStorage');
const SessionManager = require('./storage/SessionManager');

describe('NavigationGuard', () => {
  let authManager;
  let userStorage;
  let sessionManager;
  let originalLocation;
  
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Create fresh instances
    authManager = new AuthManager();
    userStorage = new UserStorage();
    sessionManager = new SessionManager();
    
    // Mock window.location
    originalLocation = window.location;
    delete window.location;
    window.location = {
      href: '',
      pathname: '/test.html'
    };
  });
  
  afterEach(() => {
    // Restore window.location
    window.location = originalLocation;
  });
  
  describe('init - Unauthenticated Users', () => {
    it('should redirect to login when no session exists', () => {
      // No session in localStorage
      NavigationGuard.init(['teacher']);
      
      expect(window.location.href).toBe('login-student.html');
    });
    
    it('should redirect to login when session is invalid', () => {
      // Create invalid session (missing required fields)
      localStorage.setItem('attendance_auth_session', JSON.stringify({
        userId: '123'
        // Missing username, role, timestamp
      }));
      
      NavigationGuard.init(['student']);
      
      expect(window.location.href).toBe('login-student.html');
    });
    
    it('should redirect to login when user no longer exists', async () => {
      // Create a user and session
      await authManager.register('testuser', 'password123', 'student');
      await authManager.login('testuser', 'password123', 'student');
      
      // Delete the user from storage
      localStorage.setItem('attendance_auth_users', JSON.stringify([]));
      
      NavigationGuard.init(['student']);
      
      expect(window.location.href).toBe('login-student.html');
    });
    
    it('should not redirect if already on login page', () => {
      window.location.pathname = '/login-student.html';
      window.location.href = 'login-student.html';
      
      NavigationGuard.init(['teacher']);
      
      // Should not change href (no redirect loop)
      expect(window.location.href).toBe('login-student.html');
    });
    
    it('should not redirect if already on registration page', () => {
      window.location.pathname = '/register.html';
      window.location.href = 'register.html';
      
      NavigationGuard.init(['teacher']);
      
      // Should not change href (no redirect loop)
      expect(window.location.href).toBe('register.html');
    });
  });
  
  describe('init - Authenticated Users with Correct Role', () => {
    it('should allow access for teacher on teacher-only page', async () => {
      // Register and login as teacher
      await authManager.register('teacher1', 'password123', 'teacher');
      await authManager.login('teacher1', 'password123', 'teacher');
      
      window.location.href = 'dashboard-teacher.html';
      
      NavigationGuard.init(['teacher']);
      
      // Should not redirect - access allowed
      expect(window.location.href).toBe('dashboard-teacher.html');
    });
    
    it('should allow access for student on student-only page', async () => {
      // Register and login as student
      await authManager.register('student1', 'password123', 'student');
      await authManager.login('student1', 'password123', 'student');
      
      window.location.href = 'dashboard-student.html';
      
      NavigationGuard.init(['student']);
      
      // Should not redirect - access allowed
      expect(window.location.href).toBe('dashboard-student.html');
    });
    
    it('should allow access for any role when allowedRoles is empty', async () => {
      // Register and login as student
      await authManager.register('student1', 'password123', 'student');
      await authManager.login('student1', 'password123', 'student');
      
      window.location.href = 'profile.html';
      
      NavigationGuard.init([]); // Empty array means any authenticated user
      
      // Should not redirect - access allowed
      expect(window.location.href).toBe('profile.html');
    });
    
    it('should allow access when user role is in allowedRoles array', async () => {
      // Register and login as teacher
      await authManager.register('teacher1', 'password123', 'teacher');
      await authManager.login('teacher1', 'password123', 'teacher');
      
      window.location.href = 'some-page.html';
      
      NavigationGuard.init(['teacher', 'student']); // Both roles allowed
      
      // Should not redirect - access allowed
      expect(window.location.href).toBe('some-page.html');
    });
  });
  
  describe('init - Authenticated Users with Wrong Role', () => {
    it('should redirect student to student dashboard when accessing teacher page', async () => {
      // Register and login as student
      await authManager.register('student1', 'password123', 'student');
      await authManager.login('student1', 'password123', 'student');
      
      window.location.href = 'dashboard-teacher.html';
      window.location.pathname = '/dashboard-teacher.html';
      
      NavigationGuard.init(['teacher']); // Only teachers allowed
      
      // Should redirect to student dashboard
      expect(window.location.href).toBe('dashboard-student.html');
    });
    
    it('should redirect teacher to teacher dashboard when accessing student page', async () => {
      // Register and login as teacher
      await authManager.register('teacher1', 'password123', 'teacher');
      await authManager.login('teacher1', 'password123', 'teacher');
      
      window.location.href = 'dashboard-student.html';
      window.location.pathname = '/dashboard-student.html';
      
      NavigationGuard.init(['student']); // Only students allowed
      
      // Should redirect to teacher dashboard
      expect(window.location.href).toBe('dashboard-teacher.html');
    });
    
    it('should not redirect if already on correct dashboard', async () => {
      // Register and login as student
      await authManager.register('student1', 'password123', 'student');
      await authManager.login('student1', 'password123', 'student');
      
      window.location.href = 'dashboard-student.html';
      window.location.pathname = '/dashboard-student.html';
      
      NavigationGuard.init(['teacher']); // Wrong role, but already on correct dashboard
      
      // Should not change href (no redirect loop)
      expect(window.location.href).toBe('dashboard-student.html');
    });
  });
  
  describe('redirect - Manual Redirect', () => {
    it('should redirect unauthenticated user to login', () => {
      NavigationGuard.redirect();
      
      expect(window.location.href).toBe('login-student.html');
    });
    
    it('should redirect authenticated teacher to teacher dashboard', async () => {
      // Register and login as teacher
      await authManager.register('teacher1', 'password123', 'teacher');
      await authManager.login('teacher1', 'password123', 'teacher');
      
      NavigationGuard.redirect();
      
      expect(window.location.href).toBe('dashboard-teacher.html');
    });
    
    it('should redirect authenticated student to student dashboard', async () => {
      // Register and login as student
      await authManager.register('student1', 'password123', 'student');
      await authManager.login('student1', 'password123', 'student');
      
      NavigationGuard.redirect();
      
      expect(window.location.href).toBe('dashboard-student.html');
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle corrupted session data gracefully', () => {
      // Set corrupted session data
      localStorage.setItem('attendance_auth_session', 'not valid json');
      
      NavigationGuard.init(['teacher']);
      
      // Should redirect to login
      expect(window.location.href).toBe('login-student.html');
    });
    
    it('should handle missing role in session', () => {
      // Create session without role
      localStorage.setItem('attendance_auth_session', JSON.stringify({
        userId: '123',
        username: 'test',
        timestamp: Date.now()
        // Missing role
      }));
      
      NavigationGuard.init(['teacher']);
      
      // Should redirect to login
      expect(window.location.href).toBe('login-student.html');
    });
    
    it('should handle unknown role in session', async () => {
      // Create a valid user and session
      await authManager.register('user1', 'password123', 'student');
      await authManager.login('user1', 'password123', 'student');
      
      // Manually corrupt the role in session
      const session = sessionManager.getSession();
      session.role = 'admin'; // Unknown role
      localStorage.setItem('attendance_auth_session', JSON.stringify(session));
      
      NavigationGuard.redirect();
      
      // Should redirect to login for unknown role
      expect(window.location.href).toBe('login-student.html');
    });
    
    it('should handle empty allowedRoles array', async () => {
      // Register and login
      await authManager.register('user1', 'password123', 'student');
      await authManager.login('user1', 'password123', 'student');
      
      window.location.href = 'some-page.html';
      
      NavigationGuard.init([]); // Empty array - any authenticated user allowed
      
      // Should allow access
      expect(window.location.href).toBe('some-page.html');
    });
    
    it('should handle multiple roles in allowedRoles', async () => {
      // Register and login as student
      await authManager.register('student1', 'password123', 'student');
      await authManager.login('student1', 'password123', 'student');
      
      window.location.href = 'shared-page.html';
      
      NavigationGuard.init(['teacher', 'student']); // Both roles allowed
      
      // Should allow access
      expect(window.location.href).toBe('shared-page.html');
    });
  });
  
  describe('Redirect Loop Prevention', () => {
    it('should not redirect when on login-teacher.html', () => {
      window.location.pathname = '/login-teacher.html';
      window.location.href = 'login-teacher.html';
      
      NavigationGuard.init(['teacher']);
      
      expect(window.location.href).toBe('login-teacher.html');
    });
    
    it('should not redirect teacher when already on teacher dashboard', async () => {
      await authManager.register('teacher1', 'password123', 'teacher');
      await authManager.login('teacher1', 'password123', 'teacher');
      
      window.location.pathname = '/dashboard-teacher.html';
      window.location.href = 'dashboard-teacher.html';
      
      NavigationGuard.redirect();
      
      expect(window.location.href).toBe('dashboard-teacher.html');
    });
    
    it('should not redirect student when already on student dashboard', async () => {
      await authManager.register('student1', 'password123', 'student');
      await authManager.login('student1', 'password123', 'student');
      
      window.location.pathname = '/dashboard-student.html';
      window.location.href = 'dashboard-student.html';
      
      NavigationGuard.redirect();
      
      expect(window.location.href).toBe('dashboard-student.html');
    });
  });
});
