# Quick Reference Card

## 🚀 Start Here

```bash
# Start the server
python3 -m http.server 8000

# Open in browser
http://localhost:8000/home.html
```

---

## 📍 Quick Links

| Role | Register | Login | Dashboard |
|------|----------|-------|-----------|
| **Student** | `/register.html` | `/login-student.html` | `/dashboard-student.html` |
| **Teacher** | `/register.html` | `/login-teacher.html` | `/dashboard-teacher.html` |
| **Admin** | N/A | `/login-admin.html` | `/dashboard-admin.html` |
| **Home** | - | - | `/home.html` |

---

## 🧪 Test Credentials

### Create Test Account
1. Go to `http://localhost:8000/register.html`
2. Username: `testuser`
3. Password: `password123`
4. Role: Select Student or Teacher
5. Click "Create Account"

### Login
1. Go to appropriate login page
2. Username: `testuser`
3. Password: `password123`
4. Click "Sign In"

---

## 🔍 Verify in Browser

### Open DevTools (F12)

**Check Current User:**
```javascript
const authManager = new AuthManager();
console.log(authManager.getCurrentUser());
```

**Check All Users:**
```javascript
const storage = new UserStorage();
console.log(storage.getAllUsers());
```

**Check Session:**
```javascript
const sessionManager = new SessionManager();
console.log(sessionManager.getSession());
```

**Check localStorage:**
- DevTools → Application → Local Storage → http://localhost:8000
- Look for: `attendance_auth_users` and `attendance_auth_session`

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| `PRIORITY_FIX_COMPLETE.md` | Overview of what was fixed |
| `QUICK_START_GUIDE.md` | Complete setup guide |
| `STUDENT_LOGIN_DEBUG.md` | Troubleshooting guide |
| `ADMIN_PANEL_GUIDE.md` | Admin features guide |
| `COMPLETE_SETUP_GUIDE.md` | Full system setup |

---

## ✅ What Works

- ✅ Student registration & login
- ✅ Teacher registration & login
- ✅ Admin login
- ✅ Session management
- ✅ Password hashing
- ✅ Role-based access
- ✅ Logout functionality
- ✅ Data persistence

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| Can't login | Check browser console for errors |
| Dashboard doesn't load | Verify you're logged in |
| Data not saving | Check localStorage in DevTools |
| Private/Incognito mode | Use normal browser window |
| Cache issues | Clear browser cache (Ctrl+Shift+Delete) |

---

## 📁 File Structure

```
Root Directory
├── home.html                    ← Start here
├── register.html                ← Create account
├── login-student.html           ← Student login
├── login-teacher.html           ← Teacher login
├── login-admin.html             ← Admin login
├── dashboard-student.html       ← Student dashboard
├── dashboard-teacher.html       ← Teacher dashboard
├── dashboard-admin.html         ← Admin dashboard
├── auth/                        ← Authentication system
│   ├── AuthManager.js
│   ├── AccessController.js
│   ├── storage/
│   └── utils/
└── docs/                        ← Documentation
    ├── PRIORITY_FIX_COMPLETE.md
    ├── QUICK_START_GUIDE.md
    └── STUDENT_LOGIN_DEBUG.md
```

---

## 🎯 User Flow

### Student
```
home.html → login-student.html → dashboard-student.html
```

### Teacher
```
home.html → login-teacher.html → dashboard-teacher.html
```

### Admin
```
home.html → login-admin.html → dashboard-admin.html
```

---

## 🔐 Authentication Details

- **Password Hashing**: SHA-256
- **Session Storage**: localStorage
- **Session Key**: `attendance_auth_session`
- **Users Key**: `attendance_auth_users`
- **Roles**: student, teacher, admin

---

## 📞 Need Help?

1. **Login issues?** → See `STUDENT_LOGIN_DEBUG.md`
2. **Setup help?** → See `QUICK_START_GUIDE.md`
3. **Admin features?** → See `ADMIN_PANEL_GUIDE.md`
4. **Full setup?** → See `COMPLETE_SETUP_GUIDE.md`

---

## ✨ Status

**All systems operational!** ✅

- Authentication: Working
- Dashboards: Working
- Session management: Working
- Data persistence: Working

Ready to use! 🚀
