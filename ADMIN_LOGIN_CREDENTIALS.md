# 🔐 Admin Login Credentials

## ✅ Your Admin Accounts Are Ready!

### 👤 Admin Account 1: Kritika
- **Email**: `kritika@banasthali.in`
- **Password**: `123456`
- **Status**: ✅ Active & Approved

### 👤 Admin Account 2: Lakshmi
- **Email**: `Lakshmi@banasthali.in`
- **Password**: `123456`
- **Status**: ✅ Active & Approved

---

## 🚀 How to Login

### Step 1: Open Frontend
1. In VS Code, install "Live Server" extension
2. Right-click on `index.html`
3. Click "Open with Live Server"
4. Browser opens at: `http://127.0.0.1:5500/`

### Step 2: Go to Admin Login
1. Click on **"Admin Login"** button
2. You'll be redirected to: `http://127.0.0.1:5500/login-admin.html`

### Step 3: Enter Credentials
**For Kritika:**
```
Email: kritika@banasthali.in
Password: 123456
```

**For Lakshmi:**
```
Email: Lakshmi@banasthali.in
Password: 123456
```

### Step 4: Click Login
- You'll be redirected to Admin Dashboard
- URL: `http://127.0.0.1:5500/dashboard-admin.html`

---

## ✅ Backend Status

Your backend is **RUNNING** with the new admin accounts!

- **Backend URL**: http://localhost:8080/api/
- **Database Console**: http://localhost:8080/api/h2-console
- **Status**: ✅ Active

---

## 🗄️ Verify in Database

### View Your Admin Accounts:

1. Open: http://localhost:8080/api/h2-console
2. Enter connection details:
   - **JDBC URL**: `jdbc:h2:mem:attendance_db`
   - **Username**: `sa`
   - **Password**: (leave empty)
3. Click "Connect"
4. Run this SQL query:

```sql
SELECT username, email, role, is_approved, is_active 
FROM users 
WHERE role = 'ADMIN';
```

**You should see:**
```
USERNAME  | EMAIL                    | ROLE  | IS_APPROVED | IS_ACTIVE
----------|--------------------------|-------|-------------|----------
kritika   | kritika@banasthali.in    | ADMIN | TRUE        | TRUE
lakshmi   | Lakshmi@banasthali.in    | ADMIN | TRUE        | TRUE
```

---

## 🎯 What You Can Do as Admin

Once logged in, you can:

✅ Manage Teachers
- Add, edit, delete teachers
- Approve/reject teacher registrations
- View teacher profiles

✅ Manage Students
- Add, edit, delete students
- Approve/reject student registrations
- View student attendance
- View student profiles

✅ Manage Parents
- Add, edit, delete parents
- Link parents to students
- View parent profiles

✅ Manage Admins
- Add new admin accounts
- Manage existing admins

✅ Approve Pending Users
- Approve/reject new registrations
- Manage user access

✅ View Leave Requests
- Approve/reject student leave requests
- View leave history

✅ Send Notifications
- Send notifications to students
- Send notifications to parents
- Send college updates
- Auto-notify parents for low attendance

✅ Generate Reports
- Attendance reports
- Student reports
- Teacher reports
- Export as PDF/CSV/Excel

✅ Configure Policies
- Set minimum attendance percentage
- Set warning thresholds
- Configure leave allowances

---

## 🔒 Security Notes

1. **Only these 2 emails can login as admin**:
   - kritika@banasthali.in
   - Lakshmi@banasthali.in

2. **Passwords are encrypted** in the database using BCrypt

3. **JWT tokens** are used for authentication

4. **Session expires** after 24 hours

---

## 📝 Test Accounts (For Development)

These accounts are also available for testing:

### Test Student
- Email: `student@test.com`
- Password: `student123`

### Test Teacher
- Email: `teacher@test.com`
- Password: `teacher123`

### Test Parent
- Email: `parent@test.com`
- Password: `parent123`

---

## 🆘 Troubleshooting

### Can't Login?

**Check 1: Backend Running?**
- Open: http://localhost:8080/api/
- Should see response (not error)

**Check 2: Frontend Running?**
- URL should be: `http://127.0.0.1:5500/` (not `file://`)
- Use Live Server extension

**Check 3: Correct Credentials?**
- Email: `kritika@banasthali.in` (lowercase)
- Password: `123456` (exactly 6 digits)

**Check 4: Browser Console**
- Press F12
- Check Console tab for errors
- Check Network tab for API calls

### "Invalid Credentials" Error?

1. Verify email is exactly: `kritika@banasthali.in`
2. Verify password is exactly: `123456`
3. Make sure backend is running
4. Check browser console for errors

### Backend Not Running?

Restart backend:
```bash
# In VS Code terminal
cd backend
java -jar target/attendance-management-1.0.0.jar
```

---

## 📱 Quick Access URLs

| Page | URL |
|------|-----|
| Home | http://127.0.0.1:5500/index.html |
| Admin Login | http://127.0.0.1:5500/login-admin.html |
| Admin Dashboard | http://127.0.0.1:5500/dashboard-admin.html |
| Backend API | http://localhost:8080/api/ |
| Database Console | http://localhost:8080/api/h2-console |

---

## ✨ Summary

✅ **2 Admin accounts created**:
   - kritika@banasthali.in / 123456
   - Lakshmi@banasthali.in / 123456

✅ **Backend is running** with new accounts

✅ **Database is populated** with admin data

✅ **Ready to login** and use the system!

---

**Now open the frontend with Live Server and login with your credentials! 🎉**
