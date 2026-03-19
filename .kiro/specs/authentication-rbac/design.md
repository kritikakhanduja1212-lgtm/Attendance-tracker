# Design Document: Authentication and Role-Based Access Control

## Overview

This design specifies a client-side authentication and role-based access control (RBAC) system for an existing attendance tracking application. The system will use localStorage for data persistence, implement secure password hashing using the Web Crypto API, and provide separate interfaces for students and teachers based on their roles.

The authentication layer will act as a gateway to the existing attendance tracker, validating user identity and role before granting access to appropriate features. The design maintains backward compatibility with existing attendance tracking functionality while adding a security layer.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser Environment                      │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐      ┌──────────────┐                     │
│  │   Login/     │      │  Registration│                     │
│  │   Pages      │──────│    Page      │                     │
│  └──────┬───────┘      └──────┬───────┘                     │
│         │                     │                              │
│         └──────────┬──────────┘                              │
│                    │                                         │
│         ┌──────────▼──────────┐                             │
│         │   Auth Manager      │                             │
│         │  - authenticate()   │                             │
│         │  - register()       │                             │
│         │  - validateSession()│                             │
│         │  - logout()         │                             │
│         └──────────┬──────────┘                             │
│                    │                                         │
│         ┌──────────▼──────────┐                             │
│         │  Session Manager    │                             │
│         │  - createSession()  │                             │
│         │  - getSession()     │                             │
│         │  - clearSession()   │                             │
│         └──────────┬──────────┘                             │
│                    │                                         │
│    ┌───────────────┼───────────────┐                        │
│    │               │               │                        │
│    ▼               ▼               ▼                        │
│ ┌─────────┐  ┌─────────┐  ┌──────────────┐                │
│ │ Teacher │  │ Student │  │   Profile    │                │
│ │Dashboard│  │Dashboard│  │  Management  │                │
│ └────┬────┘  └────┬────┘  └──────────────┘                │
│      │            │                                         │
│      └────────┬───┘                                         │
│               │                                             │
│    ┌──────────▼──────────┐                                 │
│    │ Attendance Tracker  │                                 │
│    │  (Existing System)  │                                 │
│    │  - Student Mgmt     │                                 │
│    │  - Attendance       │                                 │
│    │  - Reports          │                                 │
│    └──────────┬──────────┘                                 │
│               │                                             │
│    ┌──────────▼──────────┐                                 │
│    │    localStorage      │                                 │
│    │  - users            │                                 │
│    │  - sessions         │                                 │
│    │  - attendance data  │                                 │
│    └─────────────────────┘                                 │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Component Interaction Flow

1. **Registration Flow**: User → Registration Page → Auth Manager → Password Hasher → localStorage
2. **Login Flow**: User → Login Page → Auth Manager → Session Manager → Role-based Dashboard
3. **Session Validation**: Page Load → Session Manager → Auth Manager → Continue/Redirect
4. **Access Control**: Feature Request → Auth Manager → Role Check → Allow/Deny

## Components and Interfaces

### 1. Auth Manager

The central authentication component responsible for user registration, login, and authorization.

**Interface:**
```javascript
class AuthManager {
  /**
   * Register a new user
   * @param {string} username - Unique username
   * @param {string} password - Plain text password (will be hashed)
   * @param {string} role - Either 'student' or 'teacher'
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async register(username, password, role)

  /**
   * Authenticate a user
   * @param {string} username - Username
   * @param {string} password - Plain text password
   * @param {string} expectedRole - Role attempting to log in as
   * @returns {Promise<{success: boolean, user: User|null, message: string}>}
   */
  async login(username, password, expectedRole)

  /**
   * Validate current session
   * @returns {User|null} - Current user or null if invalid
   */
  validateSession()

  /**
   * Check if user has permission for an action
   * @param {string} action - Action to check (e.g., 'mark_attendance', 'view_all_reports')
   * @returns {boolean}
   */
  hasPermission(action)

  /**
   * Log out current user
   */
  logout()

  /**
   * Get current authenticated user
   * @returns {User|null}
   */
  getCurrentUser()
}
```

**Responsibilities:**
- Validate registration inputs
- Check for duplicate usernames
- Coordinate password hashing
- Verify credentials during login
- Manage role-based permissions
- Coordinate with Session Manager

### 2. Password Hasher

Handles secure password hashing using the Web Crypto API (SHA-256).

**Interface:**
```javascript
class PasswordHasher {
  /**
   * Hash a password using SHA-256
   * @param {string} password - Plain text password
   * @returns {Promise<string>} - Hex-encoded hash
   */
  async hash(password)

  /**
   * Verify a password against a hash
   * @param {string} password - Plain text password
   * @param {string} hash - Stored hash
   * @returns {Promise<boolean>}
   */
  async verify(password, hash)
}
```

**Implementation Notes:**
- Uses Web Crypto API's `crypto.subtle.digest()` with SHA-256
- Returns hex-encoded hash strings for storage
- Consistent hashing ensures verification works correctly

### 3. Session Manager

Manages user sessions using localStorage.

**Interface:**
```javascript
class SessionManager {
  /**
   * Create a new session for a user
   * @param {User} user - User object
   */
  createSession(user)

  /**
   * Get current session
   * @returns {Session|null}
   */
  getSession()

  /**
   * Clear current session
   */
  clearSession()

  /**
   * Check if a valid session exists
   * @returns {boolean}
   */
  hasValidSession()
}
```

**Session Data Structure:**
```javascript
{
  userId: string,
  username: string,
  role: string,
  timestamp: number
}
```

**Storage Key:** `attendance_auth_session`

### 4. User Storage

Manages user data persistence in localStorage.

**Interface:**
```javascript
class UserStorage {
  /**
   * Save a new user
   * @param {User} user - User object
   * @returns {boolean} - Success status
   */
  saveUser(user)

  /**
   * Get user by username
   * @param {string} username
   * @returns {User|null}
   */
  getUserByUsername(username)

  /**
   * Get user by ID
   * @param {string} userId
   * @returns {User|null}
   */
  getUserById(userId)

  /**
   * Update user data
   * @param {string} userId
   * @param {Object} updates - Fields to update
   * @returns {boolean}
   */
  updateUser(userId, updates)

  /**
   * Check if username exists
   * @param {string} username
   * @returns {boolean}
   */
  usernameExists(username)
}
```

**User Data Structure:**
```javascript
{
  id: string,           // UUID
  username: string,
  passwordHash: string,
  role: string,         // 'student' or 'teacher'
  createdAt: number,
  updatedAt: number
}
```

**Storage Key:** `attendance_auth_users`

### 5. Role-Based Access Controller

Defines and enforces role-based permissions.

**Interface:**
```javascript
class AccessController {
  /**
   * Check if role has permission for action
   * @param {string} role - User role
   * @param {string} action - Action identifier
   * @returns {boolean}
   */
  static hasPermission(role, action)

  /**
   * Get all permissions for a role
   * @param {string} role
   * @returns {string[]} - Array of action identifiers
   */
  static getPermissions(role)

  /**
   * Filter data based on role and user
   * @param {string} role - User role
   * @param {string} userId - User ID
   * @param {Object[]} data - Data to filter
   * @returns {Object[]} - Filtered data
   */
  static filterData(role, userId, data)
}
```

**Permission Matrix:**

| Action | Teacher | Student |
|--------|---------|---------|
| mark_attendance | ✓ | ✗ |
| manage_students | ✓ | ✗ |
| view_all_reports | ✓ | ✗ |
| view_all_statistics | ✓ | ✗ |
| manage_schedule | ✓ | ✗ |
| view_own_attendance | ✓ | ✓ |
| view_own_statistics | ✓ | ✓ |
| view_own_schedule | ✓ | ✓ |
| update_profile | ✓ | ✓ |

### 6. UI Components

#### Registration Page (`register.html`)
- Username input field
- Password input field
- Password confirmation field
- Role selection (radio buttons: Student/Teacher)
- Submit button
- Link to login page

#### Login Pages
- **Student Login** (`login-student.html`): Username, password, submit
- **Teacher Login** (`login-teacher.html`): Username, password, submit
- Links to registration and alternate login page

#### Dashboard Pages
- **Teacher Dashboard** (`dashboard-teacher.html`): Full access to attendance tracker
- **Student Dashboard** (`dashboard-student.html`): Filtered view of personal data

#### Profile Page (`profile.html`)
- Display username and role
- Change password form
- Logout button

### 7. Navigation Guard

Protects pages from unauthorized access.

**Interface:**
```javascript
class NavigationGuard {
  /**
   * Initialize guard on page load
   * Redirects to login if not authenticated
   * @param {string[]} allowedRoles - Roles allowed to access this page
   */
  static init(allowedRoles = [])

  /**
   * Redirect to appropriate page based on authentication state
   */
  static redirect()
}
```

**Implementation:**
- Runs on every protected page load
- Checks session validity
- Verifies role permissions
- Redirects to login if unauthorized

## Data Models

### User Model
```javascript
{
  id: string,              // UUID v4
  username: string,        // Unique, 3-20 characters
  passwordHash: string,    // SHA-256 hex string
  role: 'student' | 'teacher',
  createdAt: number,       // Unix timestamp
  updatedAt: number        // Unix timestamp
}
```

### Session Model
```javascript
{
  userId: string,          // References User.id
  username: string,        // Cached for quick access
  role: string,            // Cached for quick access
  timestamp: number        // Session creation time
}
```

### localStorage Structure
```javascript
{
  // Authentication data
  'attendance_auth_users': User[],
  'attendance_auth_session': Session,
  
  // Existing attendance tracker data (unchanged)
  'students': Student[],
  'attendance': AttendanceRecord[],
  'schedules': Schedule[],
  // ... other existing keys
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid Registration Creates User Account
*For any* valid username, password, and role (student or teacher), when registration is submitted, a new user account should be created in localStorage with the specified role and a hashed password.
**Validates: Requirements 1.2, 1.6**

### Property 2: Duplicate Username Rejection
*For any* username that already exists in the system, attempting to register with that username should be rejected regardless of the password or role provided.
**Validates: Requirements 1.3**

### Property 3: Registration Input Validation
*For any* registration attempt with invalid inputs (empty username, empty password, mismatched password confirmation, or whitespace-only strings), the registration should be rejected.
**Validates: Requirements 1.4, 1.5**

### Property 4: Role-Based Registration Redirect
*For any* successful registration, the user should be redirected to the login page corresponding to their selected role (student login for students, teacher login for teachers).
**Validates: Requirements 1.7**

### Property 5: Valid Login Creates Session
*For any* registered user with valid credentials and matching role, successful login should create a session in localStorage containing the user's ID, username, and role.
**Validates: Requirements 2.2, 2.4**

### Property 6: Invalid Credentials Rejection
*For any* login attempt with credentials that don't match a registered user or with an incorrect password, the login should be rejected.
**Validates: Requirements 2.3**

### Property 7: Role-Based Login Redirect
*For any* successful login, the user should be redirected to their role-specific dashboard (teacher dashboard for teachers, student dashboard for students).
**Validates: Requirements 2.5**

### Property 8: Role Mismatch Rejection
*For any* user attempting to log in through a login page that doesn't match their registered role (e.g., a student trying to log in via teacher login), the login attempt should be rejected.
**Validates: Requirements 2.6**

### Property 9: Session Persistence
*For any* valid session stored in localStorage, when the page is refreshed or the browser is reopened, the session should remain valid and the user should stay authenticated.
**Validates: Requirements 3.2**

### Property 10: Invalid Session Redirect
*For any* invalid, corrupted, or missing session, attempting to access a protected page should redirect the user to the login page.
**Validates: Requirements 3.4**

### Property 11: Logout Clears Session
*For any* authenticated user, performing a logout operation should completely clear the session data from localStorage and redirect to the login page.
**Validates: Requirements 3.5, 8.2**

### Property 12: Teacher Permission Grant
*For any* user with the teacher role, all system actions (mark_attendance, manage_students, view_all_reports, view_all_statistics, manage_schedule, view_own_attendance, view_own_statistics, view_own_schedule, update_profile) should be permitted.
**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

### Property 13: Student Data Filtering
*For any* user with the student role, when accessing attendance records, statistics, or schedules, only data belonging to that specific student should be returned.
**Validates: Requirements 5.1, 5.2, 5.3**

### Property 14: Student Permission Denial
*For any* user with the student role, attempting to perform restricted actions (mark_attendance, manage_students, view_all_reports, view_all_statistics, manage_schedule, or access other students' data) should be denied.
**Validates: Requirements 5.4, 5.5, 5.6**

### Property 15: Password Storage Security
*For any* user in the system, the stored password should be a hash and should never equal the plain text password.
**Validates: Requirements 6.3**

### Property 16: Password Hashing Consistency (Round Trip)
*For any* password, hashing it and then verifying the original password against the hash should always succeed, demonstrating consistent hashing behavior.
**Validates: Requirements 6.4**

### Property 17: Password Change Requires Current Password
*For any* password change attempt, if the provided current password is incorrect, the password change should be rejected.
**Validates: Requirements 7.2, 7.4**

### Property 18: Password Change Round Trip
*For any* valid password change (with correct current password), the new password should be hashed and stored, and subsequent login with the new password should succeed while login with the old password should fail.
**Validates: Requirements 7.3**

### Property 19: Session Persistence During Profile Update
*For any* authenticated user updating their profile, the session should remain valid after the update without requiring re-authentication.
**Validates: Requirements 7.5**

### Property 20: Post-Logout Access Prevention
*For any* user who has logged out, attempting to access any protected page should redirect to the login page, demonstrating that logout properly revokes access.
**Validates: Requirements 8.3**

### Property 21: Unauthenticated Access Protection
*For any* protected page in the system, attempting to access it without a valid session should redirect to the login page.
**Validates: Requirements 9.1**

### Property 22: Data Isolation
*For any* authentication operation (register, login, logout, session management), the existing attendance tracking data in localStorage should remain unchanged and uncorrupted.
**Validates: Requirements 10.5**


## Error Handling

### Error Categories

1. **Validation Errors**
   - Empty or whitespace-only inputs
   - Password mismatch during registration
   - Invalid username format
   - Trigger: Input validation before processing
   - Response: Display user-friendly error message, maintain form state

2. **Authentication Errors**
   - Invalid credentials
   - Username not found
   - Role mismatch
   - Trigger: Login attempt with incorrect data
   - Response: Display generic "Invalid credentials" message (security best practice), clear password field

3. **Authorization Errors**
   - Insufficient permissions
   - Attempting to access restricted features
   - Trigger: Permission check before action execution
   - Response: Display "Access denied" message, redirect to appropriate dashboard

4. **Session Errors**
   - Invalid session token
   - Corrupted session data
   - Missing session
   - Trigger: Session validation on page load or action
   - Response: Clear invalid session, redirect to login page

5. **Storage Errors**
   - localStorage quota exceeded
   - localStorage unavailable
   - Data corruption
   - Trigger: Read/write operations to localStorage
   - Response: Display error message, attempt graceful degradation

6. **Duplicate Resource Errors**
   - Username already exists
   - Trigger: Registration with existing username
   - Response: Display "Username already taken" message, allow user to try different username

### Error Handling Strategy

**User-Facing Errors:**
- Display clear, actionable error messages
- Use consistent error styling across all pages
- Preserve user input when possible (except passwords)
- Provide guidance on how to resolve the error

**Security Considerations:**
- Don't reveal whether a username exists during login (use generic "Invalid credentials")
- Don't expose system internals in error messages
- Log security-relevant errors for monitoring

**Error Recovery:**
- Validate inputs on client-side before submission
- Provide clear paths to recover from errors
- Maintain application state during error conditions
- Clear sensitive data (passwords) after errors

### Error Message Examples

```javascript
const ERROR_MESSAGES = {
  // Registration
  EMPTY_USERNAME: 'Username is required',
  EMPTY_PASSWORD: 'Password is required',
  PASSWORD_MISMATCH: 'Passwords do not match',
  USERNAME_EXISTS: 'Username already taken',
  REGISTRATION_FAILED: 'Registration failed. Please try again.',
  
  // Login
  INVALID_CREDENTIALS: 'Invalid username or password',
  ROLE_MISMATCH: 'Invalid credentials for this login type',
  LOGIN_FAILED: 'Login failed. Please try again.',
  
  // Session
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  SESSION_INVALID: 'Invalid session. Please log in again.',
  
  // Authorization
  ACCESS_DENIED: 'You do not have permission to access this feature',
  UNAUTHORIZED: 'Please log in to access this page',
  
  // Profile
  INVALID_CURRENT_PASSWORD: 'Current password is incorrect',
  PASSWORD_CHANGE_FAILED: 'Failed to change password. Please try again.',
  
  // Storage
  STORAGE_ERROR: 'Unable to save data. Please check your browser settings.',
  STORAGE_FULL: 'Storage limit reached. Please clear some data.'
};
```

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining unit tests for specific scenarios and property-based tests for universal correctness guarantees. This ensures both concrete functionality and general system behavior are validated.

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) for JavaScript

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with feature name and property number
- Tag format: `Feature: authentication-rbac, Property N: [property description]`

**Property Test Coverage:**

1. **Registration Properties** (Properties 1-4)
   - Generate random valid/invalid usernames, passwords, roles
   - Test account creation, duplicate rejection, validation, redirects
   - Edge cases: whitespace strings, special characters, very long inputs

2. **Authentication Properties** (Properties 5-8)
   - Generate random user credentials and roles
   - Test session creation, credential validation, role matching
   - Edge cases: case sensitivity, special characters in passwords

3. **Session Management Properties** (Properties 9-11)
   - Generate random session states
   - Test persistence, invalidation, logout
   - Edge cases: corrupted session data, missing fields

4. **Authorization Properties** (Properties 12-14)
   - Generate random users with different roles
   - Test permission grants, denials, data filtering
   - Edge cases: boundary conditions between roles

5. **Security Properties** (Properties 15-16)
   - Generate random passwords
   - Test hashing, storage security, consistency
   - Edge cases: empty passwords, very long passwords, special characters

6. **Profile Management Properties** (Properties 17-19)
   - Generate random password change scenarios
   - Test validation, updates, session persistence
   - Edge cases: same old and new password, rapid updates

7. **Access Control Properties** (Properties 20-22)
   - Generate random access attempts
   - Test logout protection, unauthenticated access, data isolation
   - Edge cases: direct URL access, manipulated session data

**Example Property Test:**
```javascript
// Feature: authentication-rbac, Property 1: Valid Registration Creates User Account
describe('Property 1: Valid Registration Creates User Account', () => {
  it('should create user account for any valid registration data', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 3, maxLength: 20 }), // username
        fc.string({ minLength: 6, maxLength: 50 }), // password
        fc.constantFrom('student', 'teacher'),      // role
        async (username, password, role) => {
          // Clear storage
          localStorage.clear();
          
          // Register user
          const result = await authManager.register(username, password, role);
          
          // Verify account created
          expect(result.success).toBe(true);
          
          // Verify user in storage
          const user = userStorage.getUserByUsername(username);
          expect(user).not.toBeNull();
          expect(user.role).toBe(role);
          expect(user.passwordHash).not.toBe(password); // Hashed
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Unit Testing

**Framework:** Jest (or similar JavaScript testing framework)

**Unit Test Focus:**
- Specific examples demonstrating correct behavior
- Edge cases identified in requirements
- Integration points between components
- Error conditions and error messages
- UI rendering and user interactions

**Unit Test Coverage:**

1. **Component Tests**
   - AuthManager: registration, login, logout, validation
   - PasswordHasher: hash generation, verification
   - SessionManager: session CRUD operations
   - UserStorage: user CRUD operations
   - AccessController: permission checks, data filtering
   - NavigationGuard: redirect logic

2. **Integration Tests**
   - End-to-end registration flow
   - End-to-end login flow
   - Session persistence across page loads
   - Role-based dashboard access
   - Profile update flow

3. **UI Tests**
   - Form validation and error display
   - Redirect behavior
   - Button and link functionality
   - Data display filtering for students

4. **Edge Case Tests**
   - Empty localStorage
   - Corrupted localStorage data
   - Concurrent login attempts
   - Special characters in inputs
   - Very long inputs
   - localStorage quota exceeded

**Example Unit Test:**
```javascript
describe('AuthManager.register', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should reject registration with empty username', async () => {
    const result = await authManager.register('', 'password123', 'student');
    expect(result.success).toBe(false);
    expect(result.message).toContain('Username is required');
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
});
```

### Test Execution

**Development Workflow:**
1. Run unit tests during development for quick feedback
2. Run property tests before commits to ensure correctness
3. Run full test suite in CI/CD pipeline

**Coverage Goals:**
- 100% of correctness properties implemented as property tests
- 90%+ code coverage from combined unit and property tests
- All error paths tested
- All user-facing features tested

### Manual Testing Checklist

While automated tests provide comprehensive coverage, manual testing should verify:
- [ ] Visual appearance and styling of all pages
- [ ] User experience flow from registration through logout
- [ ] Error messages are clear and helpful
- [ ] Responsive design on different screen sizes
- [ ] Browser compatibility (Chrome, Firefox, Safari, Edge)
- [ ] localStorage persistence across browser restarts
- [ ] Accessibility (keyboard navigation, screen readers)

### Test Data Management

**Test Data Generation:**
- Use fast-check generators for property tests
- Create fixture data for unit tests
- Ensure test data covers edge cases

**Test Isolation:**
- Clear localStorage before each test
- Reset all global state
- Use fresh instances of managers/controllers
- Avoid test interdependencies

**Test Data Examples:**
```javascript
const TEST_USERS = {
  validStudent: {
    username: 'student1',
    password: 'studentPass123',
    role: 'student'
  },
  validTeacher: {
    username: 'teacher1',
    password: 'teacherPass123',
    role: 'teacher'
  },
  invalidEmpty: {
    username: '',
    password: '',
    role: 'student'
  },
  invalidWhitespace: {
    username: '   ',
    password: '   ',
    role: 'student'
  }
};
```

### Continuous Integration

**CI Pipeline Steps:**
1. Install dependencies
2. Run linter
3. Run unit tests
4. Run property tests
5. Generate coverage report
6. Fail build if coverage < 90%

**Test Reporting:**
- Generate HTML coverage reports
- Display property test statistics (iterations, failures)
- Track test execution time
- Alert on test failures
