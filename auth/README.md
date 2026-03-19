# Authentication Module

This directory contains the authentication and role-based access control (RBAC) system for the attendance tracker.

## Directory Structure

```
auth/
├── storage/
│   ├── UserStorage.js         # User data persistence in localStorage
│   ├── UserStorage.test.js    # Unit tests for UserStorage
│   ├── SessionManager.js      # Session management
│   └── SessionManager.test.js # Unit tests for SessionManager
├── utils/
│   ├── PasswordHasher.js      # Password hashing using Web Crypto API (SHA-256)
│   ├── PasswordHasher.test.js # Unit tests for PasswordHasher
│   ├── uuid.js                # UUID v4 generation utility
│   └── uuid.test.js           # Unit tests for UUID generation
├── AccessController.js        # Role-based access control
├── AccessController.test.js   # Unit tests for AccessController
├── AuthManager.js             # Main authentication manager ✓
├── AuthManager.test.js        # Unit tests for AuthManager ✓
└── README.md                  # This file
```

## Core Components

### AuthManager ✓

The central authentication component that coordinates all authentication operations.

**Methods:**
- `async register(username, password, role)` - Register a new user with validation
- `async login(username, password, expectedRole)` - Authenticate a user and create session
- `validateSession()` - Validate current session and return user data
- `hasPermission(action)` - Check if current user has permission for an action
- `logout()` - Clear current session
- `getCurrentUser()` - Get current authenticated user

**Features:**
- Input validation (empty/whitespace checks)
- Duplicate username detection
- Password hashing before storage
- Role-based login verification (student/teacher)
- Session creation and validation
- Permission delegation to AccessController

**Usage:**
```javascript
const authManager = new AuthManager();

// Register a new user
const result = await authManager.register('john', 'password123', 'student');
if (result.success) {
  console.log('Registration successful!');
}

// Login
const loginResult = await authManager.login('john', 'password123', 'student');
if (loginResult.success) {
  console.log('Logged in as:', loginResult.user.username);
}

// Check session
const user = authManager.validateSession();
if (user) {
  console.log('Current user:', user.username, user.role);
}

// Check permissions
if (authManager.hasPermission('mark_attendance')) {
  // Show attendance marking interface
}

// Logout
authManager.logout();
```

### UserStorage ✓

Manages user data persistence in localStorage.

**Methods:**
- `saveUser(user)` - Save a new user
- `getUserByUsername(username)` - Retrieve user by username
- `getUserById(userId)` - Retrieve user by ID
- `updateUser(userId, updates)` - Update user data
- `usernameExists(username)` - Check if username exists

**Storage Key:** `attendance_auth_users`

### SessionManager ✓

Manages user sessions using localStorage.

**Methods:**
- `createSession(user)` - Create a new session
- `getSession()` - Get current session
- `clearSession()` - Clear current session
- `hasValidSession()` - Check if valid session exists

**Storage Key:** `attendance_auth_session`

### AccessController ✓

Defines and enforces role-based permissions.

**Methods:**
- `static hasPermission(role, action)` - Check if role has permission
- `static getPermissions(role)` - Get all permissions for a role
- `static filterData(role, userId, data)` - Filter data based on role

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

## Core Utilities

### PasswordHasher

Provides secure password hashing using the Web Crypto API with SHA-256 algorithm.

**Methods:**
- `async hash(password)` - Hash a password and return hex-encoded string
- `async verify(password, hash)` - Verify a password against a stored hash

**Usage:**
```javascript
const hasher = new PasswordHasher();
const hash = await hasher.hash('myPassword');
const isValid = await hasher.verify('myPassword', hash); // true
```

### UUID Generation

Generates UUID v4 identifiers for user IDs.

**Usage:**
```javascript
const { generateUUID } = require('./utils/uuid');
const userId = generateUUID();
```

## Testing

All modules include comprehensive unit tests. Run tests with:

```bash
npm test                 # Run all tests (183 tests passing)
npm test -- auth/AuthManager.test.js  # Run AuthManager tests only (42 tests)
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Generate coverage report
```

**Test Coverage:**
- AuthManager: 42 tests covering registration, login, session validation, permissions, logout
- UserStorage: Comprehensive CRUD operation tests
- SessionManager: Session lifecycle tests
- AccessController: Permission matrix and data filtering tests
- PasswordHasher: Hashing and verification tests
- UUID: UUID v4 generation and uniqueness tests

**Total: 183 tests passing**

## Requirements

- Node.js with Web Crypto API support (Node.js 15+)
- Modern browser with Web Crypto API support

## Security Notes

- Passwords are hashed using SHA-256 before storage
- No plain text passwords are ever stored
- Session data is stored in localStorage with 'attendance_auth_' prefix
- All authentication operations are client-side for this implementation
- Input validation prevents empty/whitespace-only usernames and passwords
- Duplicate username detection prevents account conflicts
- Role-based access control enforces permission boundaries
- Generic error messages for login failures (security best practice)
- Session validation on every protected page access
