# 🔐 Admin Login Credentials

## ✅ Admin Accounts (Saved in Database)

Your system has **2 admin accounts** that can access the admin dashboard:

---

## 👤 Admin Account 1: Kritika

### Login Options (Any of these work):

**Option 1 - Using Email:**
```
Email: kritika@banasthali.in
Password: 123456
```

**Option 2 - Using Username:**
```
Username: kritika
Password: 123456
```

---

## 👤 Admin Account 2: Lakshmi

### Login Options (Any of these work):

**Option 1 - Using Email:**
```
Email: Lakshmi@banasthali.in
Password: 123456
```

**Option 2 - Using Username:**
```
Username: lakshmi
Password: 123456
```

---

## 🚀 How to Login

### Step 1: Open Admin Login Page
- Click "Admin Login" from home page
- Or go to: `login-admin.html`

### Step 2: Enter Credentials
You can use **either** username **or** email:

**Example 1:**
- Username or Email: `kritika@banasthali.in`
- Password: `123456`

**Example 2:**
- Username or Email: `kritika`
- Password: `123456`

**Example 3:**
- Username or Email: `Lakshmi@banasthali.in`
- Password: `123456`

**Example 4:**
- Username or Email: `lakshmi`
- Password: `123456`

### Step 3: Click "Login to Admin Panel"
You'll be redirected to the admin dashboard automatically.

---

## 📋 Quick Reference Table

| Admin | Username | Email | Password |
|-------|----------|-------|----------|
| Kritika | `kritika` | `kritika@banasthali.in` | `123456` |
| Lakshmi | `lakshmi` | `Lakshmi@banasthali.in` | `123456` |

---

## 🔒 Security Details

### Password Encryption:
- Passwords are stored using **BCrypt hashing**
- Original password: `123456`
- Encrypted in database: `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO`
- Backend automatically verifies during login

### Account Status:
- ✅ Both accounts are **approved**
- ✅ Both accounts are **active**
- ✅ Role: **ADMIN**
- ✅ Can access all admin features

---

## 🎯 Admin Dashboard Features

Once logged in, you can:

### 📊 Overview
- View total students, teachers, parents
- See attendance statistics
- Quick action buttons

### 👥 Student Management
- Add/edit/delete students
- View student details
- Manage programs (MCA/MBA/BBA/BCA/B.Tech)
- View attendance records

### 👨‍🏫 Teacher Management
- Add/edit/delete teachers
- Assign subjects
- View teacher profiles

### 👨‍👩‍👧 Parent Management
- View parent accounts
- Link parents to students
- Manage parent access

### 📢 Notifications
- Send notifications to students
- Send notifications to parents
- Send to all users
- Auto-notify parents (low attendance <75%)
- Set attendance threshold

### 📊 Attendance Records
- View all attendance data
- Filter by date, student, class
- Export reports

### 📥 Export Reports
- Download CSV reports
- Attendance summaries
- Student lists

---

## ⚠️ Important Notes

1. **Only these 2 accounts can login as admin**
   - kritika@banasthali.in
   - Lakshmi@banasthali.in

2. **No admin registration available**
   - Admin login page has NO registration option
   - New admins must be added to database manually

3. **Case Sensitivity**
   - Email: Use exact case (Lakshmi with capital L)
   - Username: lowercase (kritika, lakshmi)
   - Password: exactly `123456`

4. **H2 In-Memory Database**
   - Data persists while backend is running
   - Resets when backend restarts
   - Admin accounts reload automatically from `data.sql`

---

## 🧪 Testing the Login

### Quick Test:
1. Open `login-admin.html` in browser
2. Enter: `kritika@banasthali.in`
3. Enter: `123456`
4. Click "Login to Admin Panel"
5. Should redirect to admin dashboard

### Alternative Test:
1. Open `login-admin.html` in browser
2. Enter: `kritika` (just username)
3. Enter: `123456`
4. Click "Login to Admin Panel"
5. Should redirect to admin dashboard

---

## 🔧 Troubleshooting

### Login Fails?
- ✅ Check spelling: `kritika@banasthali.in` (all lowercase except domain)
- ✅ Check spelling: `Lakshmi@banasthali.in` (capital L)
- ✅ Password is exactly: `123456` (no spaces)
- ✅ Backend must be running on port 8080

### "Cannot connect to server"?
- ✅ Start backend: `java -jar target/attendance-management-1.0.0.jar`
- ✅ Check terminal shows: "Server running on: http://localhost:8080/api"
- ✅ Wait 10-15 seconds for backend to fully start

### "Invalid credentials"?
- ✅ Try using email instead of username
- ✅ Try using username instead of email
- ✅ Check password is exactly `123456`
- ✅ Clear browser cache and try again

---

## 📱 Login Page Features

The admin login page (`login-admin.html`) supports:

- ✅ Login with **email** or **username**
- ✅ Auto-redirect if already logged in
- ✅ Warning banner for security
- ✅ Loading spinner during login
- ✅ Success/error messages
- ✅ Enter key to submit
- ✅ Back to home button

---

## 💡 Pro Tips

1. **Bookmark the admin login page** for quick access
2. **Use username** for faster typing (kritika vs kritika@banasthali.in)
3. **Press Enter** after typing password (no need to click button)
4. **Check browser console** (F12) if login fails
5. **Keep backend running** in VS Code terminal

---

## ✨ Summary

**You have 2 admin accounts ready to use:**

1. **Kritika**: `kritika@banasthali.in` or `kritika` / `123456`
2. **Lakshmi**: `Lakshmi@banasthali.in` or `lakshmi` / `123456`

Both can login using either **email** or **username** with password `123456`.

The admin login page is already configured and working! Just open `login-admin.html` and use any of the credentials above. 🎉
