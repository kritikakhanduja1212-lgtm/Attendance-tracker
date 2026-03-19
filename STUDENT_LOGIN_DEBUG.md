# Student Login Debugging Guide

## Issue Summary
Student account created via registration but cannot login.

## Troubleshooting Steps

### Step 1: Check Browser Console
1. Open Chrome DevTools (F12 or Cmd+Option+I)
2. Go to **Console** tab
3. Try to login and check for any JavaScript errors
4. Look for messages like:
   - "Registration error"
   - "Login error"
   - "Invalid username or password"

### Step 2: Check localStorage
1. In DevTools, go to **Application** tab
2. Click **Local Storage** → **http://localhost:8000**
3. Look for these keys:
   - `attendance_auth_users` - Should contain registered users
   - `attendance_auth_session` - Should contain current session after login

### Step 3: Verify Registration Saved Correctly
1. Open DevTools Console
2. Run this command:
```javascript
const storage = new UserStorage();
console.log('All users:', storage.getAllUsers());
```
3. Check if your student account appears with:
   - `username`: Your username
   - `role`: "student" (NOT "teacher")
   - `passwordHash`: A long hex string

### Step 4: Test Login Manually
1. In DevTools Console, run:
```javascript
const authManager = new AuthManager();
authManager.login('your_username', 'your_password', 'student').then(result => {
  console.log('Login result:', result);
});
```
2. Check the result object:
   - `success`: Should be `true`
   - `user`: Should contain `{id, username, role}`
   - `message`: Should be "Login successful"

### Step 5: Check Session Creation
1. After successful login, run:
```javascript
const sessionManager = new SessionManager();
console.log('Current session:', sessionManager.getSession());
```
2. Should show session with `userId`, `username`, `role`, `timestamp`

## Common Issues & Solutions

### Issue: "Invalid username or password"
**Possible Causes:**
1. Username doesn't exist in localStorage
2. Password hash doesn't match
3. Role mismatch (registered as teacher, trying to login as student)

**Solution:**
- Check Step 3 above to verify registration saved correctly
- Verify role is exactly "student"
- Try registering a new account and immediately login

### Issue: Login succeeds but page doesn't redirect
**Possible Causes:**
1. `dashboard-student.html` doesn't exist (FIXED - now created)
2. JavaScript error during redirect
3. Session not being created

**Solution:**
- Check browser console for errors
- Verify `dashboard-student.html` exists
- Check Step 5 to verify session creation

### Issue: localStorage not persisting
**Possible Causes:**
1. Private/Incognito mode (localStorage disabled)
2. Browser storage quota exceeded
3. localStorage disabled in browser settings

**Solution:**
- Try in normal (non-private) browser window
- Clear browser cache and try again
- Check browser storage settings

## Quick Test Script

Copy and paste this in DevTools Console to test the entire flow:

```javascript
async function testStudentLogin() {
  console.log('=== STUDENT LOGIN TEST ===');
  
  const authManager = new AuthManager();
  const storage = new UserStorage();
  
  // Clear previous data
  storage.clearAll();
  console.log('✓ Cleared previous users');
  
  // Register
  const regResult = await authManager.register('testuser', 'password123', 'student');
  console.log('Registration:', regResult);
  
  // Check storage
  const users = storage.getAllUsers();
  console.log('Users in storage:', users);
  
  // Login
  const loginResult = await authManager.login('testuser', 'password123', 'student');
  console.log('Login:', loginResult);
  
  // Check session
  const sessionManager = new SessionManager();
  const session = sessionManager.getSession();
  console.log('Session:', session);
  
  // Validate session
  const currentUser = authManager.getCurrentUser();
  console.log('Current user:', currentUser);
}

testStudentLogin();
```

## Files Involved
- `register.html` - Registration form
- `login-student.html` - Student login form
- `dashboard-student.html` - Student dashboard (destination after login)
- `auth/AuthManager.js` - Authentication logic
- `auth/storage/UserStorage.js` - User data persistence
- `auth/storage/SessionManager.js` - Session management
- `auth/utils/PasswordHasher.js` - Password hashing

## Next Steps
1. Follow the troubleshooting steps above
2. Run the quick test script
3. Share the console output if issues persist
