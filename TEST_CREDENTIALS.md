# 🔐 TEST CREDENTIALS

## Default Test Users

### Admin Account
- **Email**: admin@test.com
- **Password**: admin123
- **Role**: ADMIN
- **URL**: http://localhost:8000/login-admin.html

### Teacher Account
- **Email**: teacher@test.com
- **Password**: teacher123
- **Role**: TEACHER
- **URL**: http://localhost:8000/login-teacher.html

### Student Account
- **Email**: student@test.com
- **Password**: student123
- **Role**: STUDENT
- **URL**: http://localhost:8000/login-student.html

---

## How to Create Test Users

### Option 1: Register New User
1. Go to http://localhost:8000/register.html
2. Fill in the form
3. Click Register
4. Use the same credentials to login

### Option 2: Use Backend API
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test@123",
    "role": "STUDENT"
  }'
```

### Option 3: Check Database
```bash
# H2 Console: http://localhost:8080/h2-console
# JDBC URL: jdbc:h2:mem:testdb
# User: sa
# Password: (leave empty)

SELECT * FROM users;
```

---

## Testing Flow

### Step 1: Test Login
1. Open http://localhost:8000/login-admin.html
2. Enter: admin@test.com / admin123
3. Click Login
4. Check browser console for logs
5. Should redirect to dashboard-admin.html

### Step 2: Check Token
1. Open DevTools (F12)
2. Go to Console
3. Run: `localStorage.getItem('authToken')`
4. Should show JWT token

### Step 3: Check User Data
1. In Console, run: `localStorage.getItem('user')`
2. Should show user object with userId, username, email, role

### Step 4: Check Dashboard
1. Dashboard should load
2. Check console for API calls
3. Should see real data from backend

---

## Debugging

### Check Backend is Running
```bash
curl http://localhost:8080/api/auth/health
```

### Check Frontend is Running
```bash
curl http://localhost:8000/login-admin.html
```

### Check API Response
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "admin123",
    "role": "ADMIN"
  }'
```

### Check Console Logs
1. Open DevTools (F12)
2. Go to Console tab
3. Look for [Login], [ApiClient], [AuthService] logs
4. Check for errors

---

## Common Issues

### "Login failed"
- Check email/password are correct
- Check backend is running
- Check console for error details

### "Error connecting to server"
- Backend not running on port 8080
- CORS issue
- Network error

### "Token not stored"
- Check localStorage in DevTools
- Check authToken key exists
- Check token value is not empty

### "Dashboard shows no data"
- Check token is sent in requests
- Check API response in Network tab
- Check backend logs for errors

