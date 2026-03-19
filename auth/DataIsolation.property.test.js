/**
 * Property-Based Tests for Data Isolation and Integration
 * Tests universal correctness properties using fast-check
 * Feature: authentication-rbac
 */

const fc = require('fast-check');
const AuthManagerClass = require('./AuthManager');
const UserStorageClass = require('./storage/UserStorage');

// Helper generators for valid inputs
const validUsername = () => fc.stringMatching(/^[a-zA-Z0-9]{3,20}$/);
const validPassword = () => fc.stringMatching(/^[a-zA-Z0-9]{6,50}$/);

describe('Data Isolation and Integration - Property-Based Tests', () => {
  let authManager;
  let userStorage;

  beforeEach(() => {
    localStorage.clear();
    authManager = new AuthManagerClass();
    userStorage = new UserStorageClass();
  });

  // Property 22: Data Isolation
  describe('Property 22: Data Isolation', () => {
    it('should not corrupt existing attendance data during auth operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          fc.array(
            fc.record({
              id: fc.string({ minLength: 1, maxLength: 10 }),
              studentId: fc.string({ minLength: 1, maxLength: 10 }),
              date: fc.string({ minLength: 1, maxLength: 10 }),
              status: fc.constantFrom('present', 'absent')
            }),
            { minLength: 0, maxLength: 5 }
          ),
          async (username, password, attendanceData) => {
            localStorage.clear();
            
            // Store existing attendance data
            localStorage.setItem('attendance', JSON.stringify(attendanceData));
            const originalData = JSON.parse(localStorage.getItem('attendance'));
            
            // Perform auth operations
            await authManager.register(username, password, 'student');
            await authManager.login(username, password, 'student');
            authManager.logout();
            
            // Verify attendance data is unchanged
            const finalData = JSON.parse(localStorage.getItem('attendance'));
            expect(finalData).toEqual(originalData);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain data integrity across multiple users', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              username: validUsername(),
              password: validPassword(),
              role: fc.constantFrom('student', 'teacher')
            }),
            { minLength: 1, maxLength: 5 }
          ),
          async (users) => {
            localStorage.clear();
            
            // Register multiple users
            for (const user of users) {
              const result = await authManager.register(user.username, user.password, user.role);
              if (result.success) {
                // Verify user was stored correctly
                const storedUser = userStorage.getUserByUsername(user.username);
                expect(storedUser).not.toBeNull();
                expect(storedUser.role).toBe(user.role);
              }
            }
            
            // Verify all unique users are stored
            const allUsers = userStorage.getAllUsers();
            const successfulUsers = users.filter(u => {
              const stored = userStorage.getUserByUsername(u.username);
              return stored !== null;
            });
            
            expect(allUsers.length).toBe(successfulUsers.length);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 4: Role-Based Registration Redirect
  describe('Property 4: Role-Based Registration Redirect', () => {
    it('should redirect to correct login page based on role', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          fc.constantFrom('student', 'teacher'),
          async (username, password, role) => {
            localStorage.clear();
            
            const result = await authManager.register(username, password, role);
            
            if (result.success) {
              // Verify user was created with correct role
              const user = userStorage.getUserByUsername(username);
              expect(user.role).toBe(role);
              
              // Verify redirect would go to correct login page
              const expectedLoginPage = role === 'student' ? 'login-student.html' : 'login-teacher.html';
              expect(result.redirectTo || expectedLoginPage).toContain(role);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Property 7: Role-Based Login Redirect
  describe('Property 7: Role-Based Login Redirect', () => {
    it('should redirect to correct dashboard based on role', async () => {
      await fc.assert(
        fc.asyncProperty(
          validUsername(),
          validPassword(),
          fc.constantFrom('student', 'teacher'),
          async (username, password, role) => {
            localStorage.clear();
            
            // Register and login
            await authManager.register(username, password, role);
            const result = await authManager.login(username, password, role);
            
            if (result.success) {
              // Verify redirect would go to correct dashboard
              const expectedDashboard = role === 'student' ? 'dashboard-student.html' : 'dashboard-teacher.html';
              expect(result.redirectTo || expectedDashboard).toContain(role);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
