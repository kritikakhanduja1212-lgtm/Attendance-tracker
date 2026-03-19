# Quick Start Guide - Attendance Tracker

## Server Setup

### Start the Local Web Server
```bash
python3 -m http.server 8000
```

The server will start at `http://localhost:8000`

## Access the Application

### Student Flow
1. **Register**: `http://localhost:8000/register.html`
   - Select "Student" role
   - Create username and password
   - Click "Create Account"
   
2. **Login**: `http://localhost:8000/login-student.html`
   - Enter your username and password
   - Click "Sign In"
   - You'll be redirected to the Student Dashboard

3. **Dashboard**: `http://localhost:8000/dashboard-student.html`
   - View your attendance percentage
   - Access QR scanner, timetable, leaderboard, profile

### Teacher Flow
1. **Register**: `http://localhost:8000/register.html`
   - Select "Teacher" role
   - Create username and password
   - Click "Create Account"
   
2. **Login**: `http://localhost:8000/login-teacher.html`
   - Enter your username and password
   - Click "Sign In"
   - You'll be redirected to the Teacher Dashboard

3. **Dashboard**: `http://localhost:8000/dashboard-teacher.html`
   - View students, mark attendance, generate QR codes
   - View attendance records and export reports

### Admin Flow
1. **Login**: `http://localhost:8000/login-admin.html`
   - Use admin credentials (created in backend)
   - Click "Sign In"
   - You'll be redirected to the Admin Dashboard

2. **Dashboard**: `http://localhost:8000/dashboard-admin.html`
   - Manage teachers, students, classes
   - View reports and send alerts

## Troubleshooting

### Student Login Not Working
See `STUDENT_LOGIN_DEBUG.md` for detailed debugging steps.

**Quick checks:**
1. Open DevTools (F12) → Console tab
2. Check for JavaScript errors
3. Go to Application tab → Local Storage
4. Look for `attendance_auth_users` key
5. Verify your account is there with role "student"

### Page Not Loading
1. Verify server is running: `python3 -m http.server 8000`
2. Check URL is correct: `http://localhost:8000`
3. Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
4. Try in a different browser

### localStorage Issues
1. Make sure you're not in Private/Incognito mode
2. Clear browser storage and try again
3. Check browser storage settings

## File Structure

```
├── register.html              # Registration page (Student/Teacher)
├── login-student.html         # Student login
├── login-teacher.html         # Teacher login
├── login-admin.html           # Admin login
├── dashboard-student.html     # Student dashboard
├── dashboard-teacher.html     # Teacher dashboard
├── dashboard-admin.html       # Admin dashboard
├── auth/
│   ├── AuthManager.js         # Authentication logic
│   ├── AccessController.js    # Role-based access control
│   ├── storage/
│   │   ├── UserStorage.js     # User data persistence
│   │   └── SessionManager.js  # Session management
│   └── utils/
│       ├── PasswordHasher.js  # Password hashing
│       └── uuid.js            # UUID generation
└── backend/                   # Java Spring Boot backend (optional)
```

## Features

### Current Implementation
- ✅ User registration (Student/Teacher)
- ✅ User login with role-based access
- ✅ Session management
- ✅ Password hashing (SHA-256)
- ✅ Admin panel with full features
- ✅ Role-based access control (RBAC)
- ✅ Property-based testing (259 tests passing)

### Coming Soon
- QR code generation and scanning
- Attendance marking
- Attendance reports and analytics
- Email notifications
- Student leaderboard
- Class timetable management

## Testing

### Run Tests
```bash
npm test
```

### Run Property-Based Tests
```bash
npm run test:property
```

All 259 property-based tests should pass, validating:
- Registration correctness
- Login security
- Session management
- Access control
- Data isolation
- Profile management

## Backend (Optional)

The project includes a Java Spring Boot backend for production use.

See `backend/START_HERE.md` for setup instructions.

## Support

For issues or questions:
1. Check the relevant debug guide (e.g., `STUDENT_LOGIN_DEBUG.md`)
2. Review the console output in DevTools
3. Check localStorage for data persistence
4. Verify all files are present in the workspace
