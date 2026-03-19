# NavigationGuard

## Overview

The `NavigationGuard` class protects pages from unauthorized access by validating authentication and role-based permissions. It automatically redirects users to appropriate pages based on their authentication state and role.

## Purpose

- **Requirement 9.1**: Redirect unauthenticated users to login page
- **Requirement 9.2**: Redirect users attempting direct access to protected pages
- **Requirement 9.3**: Redirect users when session expires
- **Requirement 9.4**: Validate authentication before rendering protected interfaces

## Usage

### Basic Usage

Add the NavigationGuard to any protected page by calling `init()` at the top of your page's JavaScript:

```javascript
// Allow any authenticated user (both students and teachers)
NavigationGuard.init([]);

// Allow only teachers
NavigationGuard.init(['teacher']);

// Allow only students
NavigationGuard.init(['student']);

// Allow both roles explicitly
NavigationGuard.init(['teacher', 'student']);
```

### Example: Teacher Dashboard

```html
<!DOCTYPE html>
<html>
<head>
  <title>Teacher Dashboard</title>
  <script src="auth/AuthManager.js"></script>
  <script src="auth/NavigationGuard.js"></script>
</head>
<body>
  <h1>Teacher Dashboard</h1>
  
  <script>
    // Protect this page - only teachers can access
    NavigationGuard.init(['teacher']);
    
    // Rest of your page logic...
  </script>
</body>
</html>
```

### Example: Student Dashboard

```html
<!DOCTYPE html>
<html>
<head>
  <title>Student Dashboard</title>
  <script src="auth/AuthManager.js"></script>
  <script src="auth/NavigationGuard.js"></script>
</head>
<body>
  <h1>Student Dashboard</h1>
  
  <script>
    // Protect this page - only students can access
    NavigationGuard.init(['student']);
    
    // Rest of your page logic...
  </script>
</body>
</html>
```

### Example: Profile Page (Any Authenticated User)

```html
<!DOCTYPE html>
<html>
<head>
  <title>Profile</title>
  <script src="auth/AuthManager.js"></script>
  <script src="auth/NavigationGuard.js"></script>
</head>
<body>
  <h1>Profile</h1>
  
  <script>
    // Protect this page - any authenticated user can access
    NavigationGuard.init([]);
    
    // Rest of your page logic...
  </script>
</body>
</html>
```

## API Reference

### `NavigationGuard.init(allowedRoles)`

Initialize the navigation guard on page load. This method should be called at the top of every protected page.

**Parameters:**
- `allowedRoles` (string[]): Array of roles allowed to access this page
  - Empty array `[]`: Any authenticated user can access
  - `['teacher']`: Only teachers can access
  - `['student']`: Only students can access
  - `['teacher', 'student']`: Both roles can access (same as empty array)

**Behavior:**
- If no valid session exists → Redirects to `login-student.html`
- If user role not in `allowedRoles` → Redirects to role-specific dashboard
- If user is authenticated and has permission → Allows page to load normally

**Example:**
```javascript
// Only allow teachers
NavigationGuard.init(['teacher']);
```

### `NavigationGuard.redirect()`

Manually trigger a redirect based on current authentication state. Useful for programmatic redirects.

**Behavior:**
- If no valid session → Redirects to `login-student.html`
- If authenticated as teacher → Redirects to `dashboard-teacher.html`
- If authenticated as student → Redirects to `dashboard-student.html`

**Example:**
```javascript
// After logout
authManager.logout();
NavigationGuard.redirect(); // Redirects to login
```

## Redirect Logic

### Unauthenticated Users

When a user without a valid session tries to access a protected page:
1. NavigationGuard validates the session
2. Finds no valid session
3. Redirects to `login-student.html`

### Wrong Role Access

When a user tries to access a page they don't have permission for:
1. NavigationGuard validates the session
2. Checks if user's role is in `allowedRoles`
3. If not, redirects to their appropriate dashboard:
   - Teachers → `dashboard-teacher.html`
   - Students → `dashboard-student.html`

### Redirect Loop Prevention

NavigationGuard prevents infinite redirect loops by:
- Not redirecting if already on a login page (`login-student.html`, `login-teacher.html`)
- Not redirecting if already on the registration page (`register.html`)
- Not redirecting if already on the correct dashboard for the user's role

## Integration with AuthManager

NavigationGuard uses `AuthManager.validateSession()` to check authentication:

```javascript
const authManager = new AuthManager();
const currentUser = authManager.validateSession();

if (!currentUser) {
  // User is not authenticated
  this.redirectToLogin();
}
```

## Error Handling

NavigationGuard handles various error conditions gracefully:

- **No session**: Redirects to login
- **Invalid session data**: Redirects to login
- **Corrupted session JSON**: Redirects to login
- **User deleted from storage**: Redirects to login
- **Unknown role**: Redirects to login

All errors are handled silently with appropriate redirects to maintain security.

## Testing

The NavigationGuard has comprehensive unit tests covering:

- ✅ Redirect logic for unauthenticated users
- ✅ Redirect logic for authenticated users with correct role
- ✅ Redirect logic for authenticated users with wrong role
- ✅ Manual redirect functionality
- ✅ Edge cases (corrupted data, missing fields, unknown roles)
- ✅ Redirect loop prevention

Run tests with:
```bash
npm test -- auth/NavigationGuard.test.js
```

## Security Considerations

1. **Always call `init()` first**: Place the NavigationGuard initialization at the top of your page's JavaScript, before any other logic that might expose sensitive data.

2. **Don't rely on client-side security alone**: NavigationGuard provides UX protection, but remember that client-side security can be bypassed. For production systems, always validate permissions on the server side as well.

3. **Session validation**: NavigationGuard validates sessions on every page load, ensuring expired or invalid sessions are caught immediately.

4. **Role verification**: NavigationGuard checks both authentication AND authorization, ensuring users can only access pages appropriate for their role.

## Common Patterns

### Protecting All Pages

For a fully protected application, add NavigationGuard to every page except login and registration:

```javascript
// In every protected page
NavigationGuard.init([]); // Any authenticated user
```

### Role-Specific Features

For pages with role-specific features:

```javascript
// Teacher-only page
NavigationGuard.init(['teacher']);

// Student-only page
NavigationGuard.init(['student']);
```

### Logout and Redirect

After logout, use redirect to send user to login:

```javascript
function handleLogout() {
  const authManager = new AuthManager();
  authManager.logout();
  NavigationGuard.redirect(); // Sends to login page
}
```

## Dependencies

NavigationGuard depends on:
- `AuthManager`: For session validation
- `window.location`: For redirects (browser environment)

## Browser Compatibility

NavigationGuard works in all modern browsers that support:
- localStorage
- ES6 classes
- window.location

## File Structure

```
auth/
├── NavigationGuard.js       # Main implementation
├── NavigationGuard.test.js  # Unit tests
└── NavigationGuard.md       # This documentation
```
