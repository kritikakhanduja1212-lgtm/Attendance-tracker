# ✅ Admin Login Credentials - CONFIRMED & SAVED

## 🔐 Admin Accounts (Saved in Database)

Your admin accounts are **already configured and saved** in the backend database:

### Admin Account 1: Kritika
- **Email**: `kritika@banasthali.in`
- **Password**: `123456`
- **Status**: ✅ Active & Approved
- **Database**: Saved in `backend/src/main/resources/data.sql`

### Admin Account 2: Lakshmi
- **Email**: `Lakshmi@banasthali.in`
- **Password**: `123456`
- **Status**: ✅ Active & Approved
- **Database**: Saved in `backend/src/main/resources/data.sql`

---

## 🚀 How to Login

### Step 1: Start Frontend
Right-click `index.html` → **"Open with Live Server"**

### Step 2: Navigate to Admin Login
Click **"Admin Login"** button on home page

### Step 3: Enter Credentials
**Option 1 - Kritika:**
```
Email: kritika@banasthali.in
Password: 123456
```

**Option 2 - Lakshmi:**
```
Email: Lakshmi@banasthali.in
Password: 123456
```

### Step 4: Click "Login to Admin Panel"
You will be redirected to the admin dashboard automatically.

---

## 🔒 Security Details

### Password Encryption:
- Passwords are stored using **BCrypt hashing**
- Original password: `123456`
- Encrypted hash: `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO`
- Backend automatically verifies the password during login

### Database Storage:
```sql
-- Admin 1: Kritika
INSERT INTO users (username, email, password, role, is_approved, is_active)
VALUES ('kritika', 'kritika@banasthali.in', 
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO', 
        'ADMIN', true, true);

-- Admin 2: Lakshmi
INSERT INTO users (username, email, password, role, is_approved, is_active)
VALUES ('lakshmi', 'Lakshmi@banasthali.in', 
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO', 
        'ADMIN', true, true);
```

---

## ✅ What's Already Configured

1. ✅ **Admin accounts saved** in database
2. ✅ **Passwords encrypted** with BCrypt
3. ✅ **Login page ready** at `login-admin.html`
4. ✅ **Backend running** on port 8080
5. ✅ **No registration allowed** (login only)
6. ✅ **Auto-redirect** to dashboard after login

---

## 🎯 Login Flow

```
User enters credentials
    ↓
Frontend sends to: http://localhost:8080/api/auth/login
    ↓
Backend verifies email & password
    ↓
Backend checks role = ADMIN
    ↓
Backend returns JWT token
    ↓
Frontend stores token in localStorage
    ↓
User redirected to dashboard-admin.html
```

---

## ⚠️ Important Notes

1. **Only these 2 emails can login as admin**
   - kritika@banasthali.in
   - Lakshmi@banasthali.in

2. **No admin registration available**
   - Admin login page has NO registration form
   - New admins must be added directly to database

3. **H2 In-Memory Database**
   - Data persists while backend is running
   - Resets when backend restarts
   - Admin accounts reload automatically from data.sql

4. **Case Sensitive**
   - Email: Use exact case (Lakshmi with capital L)
   - Password: 123456 (all lowercase numbers)

---

## 🧪 Test the Login

### Quick Test Steps:
1. Open `index.html` with Live Server
2. Click "Admin Login"
3. Enter: `kritika@banasthali.in` / `123456`
4. Click "Login to Admin Panel"
5. Should redirect to admin dashboard

### If Login Fails:
- ✅ Check backend is running (port 8080)
- ✅ Check browser console for errors (F12)
- ✅ Verify email spelling (kritika@banasthali.in)
- ✅ Verify password is exactly: 123456

---

## 📱 After Login - Admin Features

Once logged in, you can:
- ✅ View dashboard statistics
- ✅ Manage students (with MCA/B.Tech/MBA programs)
- ✅ Manage teachers
- ✅ Manage parents
- ✅ View attendance records
- ✅ **Send notifications** to students/parents
- ✅ **Auto-notify parents** of low attendance (<75%)
- ✅ Export reports

---

## ✨ Summary

**Your admin accounts are ready to use!**

- Email: kritika@banasthali.in | Password: 123456 ✅
- Email: Lakshmi@banasthali.in | Password: 123456 ✅

Just start Live Server and login. Everything is configured and working! 🎉
