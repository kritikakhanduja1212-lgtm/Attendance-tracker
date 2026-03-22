# 🧪 QUICK TEST STEPS

**Time**: 5 minutes  
**Goal**: Verify login works and token is stored  

---

## ✅ STEP 1: Verify Backend Running (30 seconds)

```bash
curl http://localhost:8080/api/auth/health
```

**Expected Response**:
```json
{"status":"UP","message":"Attendance Management API is running"}
```

If not working:
```bash
cd backend
./mvnw spring-boot:run
```

---

## ✅ STEP 2: Open Login Page (30 seconds)

Open in Chrome:
```
http://localhost:8000/login-admin.html
```

**Expected**: Login form appears

---

## ✅ STEP 3: Open DevTools Console (30 seconds)

1. Press `F12`
2. Click "Console" tab
3. You should see: `[Login] Page loaded`

---

## ✅ STEP 4: Enter Credentials (30 seconds)

1. Email field: `admin@test.com`
2. Password field: `admin123`
3. Click "Login" button

---

## ✅ STEP 5: Watch Console Logs (1 minute)

You should see these logs in order:

```
[Login] Page loaded
[Login] Form submitted
[Login] Calling authService.login()
[AuthService] Login attempt: admin@test.com, role: ADMIN
[ApiClient] POST http://localhost:8080/api/auth/login
[ApiClient] Request body: {email: "admin@test.com", password: "admin123", role: "ADMIN"}
[ApiClient] Response status: 200
[ApiClient] Response data: {success: true, token: "eyJ...", user: {...}}
[AuthService] Login successful, storing token
[AuthService] Token stored, user: {userId: 1, username: "admin", email: "admin@test.com", role: "ADMIN"}
[Login] Login result: {success: true, message: "Login successful", user: {...}, token: "eyJ..."}
[Login] Redirecting to dashboard
```

---

## ✅ STEP 6: Verify Token Stored (1 minute)

In Console, run:
```javascript
localStorage.getItem('authToken')
```

**Expected**: Shows JWT token starting with `eyJ`

Example:
```
"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbiIsImlhdCI6MTcxMTEyMzQ1MH0...."
```

---

## ✅ STEP 7: Verify User Data Stored (1 minute)

In Console, run:
```javascript
localStorage.getItem('user')
```

**Expected**: Shows user object

Example:
```json
{"userId":1,"username":"admin","email":"admin@test.com","role":"ADMIN","isApproved":true}
```

---

## ✅ STEP 8: Check Dashboard Loaded (1 minute)

After login, you should be redirected to:
```
http://localhost:8000/dashboard-admin.html
```

**Expected**: Dashboard page loads

---

## 🎯 SUCCESS CHECKLIST

- [ ] Backend health check returns UP
- [ ] Login page loads
- [ ] Console shows `[Login] Page loaded`
- [ ] After clicking Login, console shows all logs
- [ ] No errors in console
- [ ] Token is stored in localStorage
- [ ] User data is stored in localStorage
- [ ] Redirected to dashboard-admin.html
- [ ] Dashboard page loads

---

## ❌ IF SOMETHING FAILS

### Login Button Doesn't Work
1. Check console for errors
2. Check Network tab for API call
3. Verify backend is running

### No Console Logs
1. Refresh page (Ctrl+R)
2. Check console is open
3. Check scripts are loaded

### API Call Fails
1. Check backend is running
2. Check Network tab for response
3. Check backend logs for errors

### Token Not Stored
1. Check login was successful
2. Check localStorage in DevTools
3. Check authToken key exists

### Dashboard Doesn't Load
1. Check token is stored
2. Check Network tab for API calls
3. Check backend logs for errors

---

## 🔍 DEBUGGING COMMANDS

### Check Backend Health
```bash
curl http://localhost:8080/api/auth/health
```

### Test Login API Directly
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123","role":"ADMIN"}'
```

### Check Frontend is Running
```bash
curl http://localhost:8000/login-admin.html | head -20
```

### Check localStorage in Console
```javascript
// Check token
localStorage.getItem('authToken')

// Check user
localStorage.getItem('user')

// Check all storage
localStorage
```

---

## 📊 EXPECTED RESULTS

### Successful Login
```
✅ Console shows all logs
✅ No errors
✅ Token stored
✅ User data stored
✅ Redirected to dashboard
✅ Dashboard loads
```

### Failed Login
```
❌ Console shows error
❌ No token stored
❌ Not redirected
❌ Error message shown
```

---

## 🎉 NEXT STEPS

If login works:
1. Test student login
2. Test teacher login
3. Test dashboard data loading
4. Test other features

If login fails:
1. Check console logs
2. Check Network tab
3. Check backend logs
4. Verify credentials
5. Restart backend

---

**Time**: ~5 minutes  
**Difficulty**: Easy  
**Success Rate**: Should be 100% if all fixes applied  
