# 🚀 Run Project - Complete Guide

## ✅ Current Status

- **Backend**: ✅ RUNNING on port 8080
- **Database**: ✅ Loaded with admin accounts
- **Frontend**: Ready to start

---

## 🎯 Quick Start (Choose One Method)

### Method 1: Double-Click Batch File (Easiest)
1. **Double-click** `OPEN_PROJECT.bat`
2. Chrome opens automatically with the start page
3. Click on any login portal (Admin/Teacher/Student/Parent)

### Method 2: Use Live Server in VS Code (Recommended)
1. **Right-click** on `START_HERE.html` in VS Code
2. Select **"Open with Live Server"**
3. Browser opens at: `http://127.0.0.1:5500/START_HERE.html`

### Method 3: Open Directly in Chrome
1. **Open Chrome**
2. **Press** `Ctrl + O`
3. **Navigate to**: `C:\Users\kriti\OneDrive\Desktop\Attendance-tracker\`
4. **Select**: `START_HERE.html`
5. **Click**: Open

---

## 🔐 Login Credentials

### Admin Accounts (Production):
```
Email: kritika@banasthali.in
Password: 123456
```
```
Email: Lakshmi@banasthali.in
Password: 123456
```

### Test Accounts:
| Role | Username/Email | Password |
|------|----------------|----------|
| Teacher | teacher@test.com | teacher123 |
| Student | student@test.com | student123 |
| Parent | MCA001 or abmca | parent123 |

---

## 📋 Available Portals

### 🛡️ Admin Portal
**Features:**
- View dashboard statistics
- Manage students (MCA/MBA/BBA/BCA/B.Tech)
- Manage teachers and parents
- Send notifications to students/parents
- Auto-notify parents (low attendance <75%)
- View attendance records
- Export reports

**Login**: kritika@banasthali.in / 123456

---

### 👨‍🏫 Teacher Portal
**Features:**
- Mark attendance with class/semester/subject selection
- View student records
- MCA class timetable
- Export CSV reports
- Manage profile

**Login**: teacher@test.com / teacher123

---

### 🎓 Student Portal
**Features:**
- View attendance records
- Submit leave requests
- View timetable
- Check attendance percentage
- Update profile

**Login**: student@test.com / student123

---

### 👨‍👩‍👧 Parent Portal
**Features:**
- View child's attendance
- View leave requests
- See student smart card ID
- View notifications
- Check attendance percentage

**Login**: MCA001 or abmca / parent123

---

## 🌐 URLs

Once Live Server is running:

- **Start Page**: http://127.0.0.1:5500/START_HERE.html
- **Home Page**: http://127.0.0.1:5500/index.html
- **Admin Login**: http://127.0.0.1:5500/login-admin.html
- **Teacher Login**: http://127.0.0.1:5500/login-teacher.html
- **Student Login**: http://127.0.0.1:5500/login-student.html
- **Parent Login**: http://127.0.0.1:5500/login-parent.html

**Backend API**: http://localhost:8080/api

---

## 🔧 Troubleshooting

### Backend Not Running?
Check the terminal - it should show:
```
==============================================
Attendance Management System API Started
Server running on: http://localhost:8080/api
==============================================
```

If not running, the system will show a warning on the start page.

### Can't Open in Chrome?
1. Make sure Chrome is installed
2. Try Method 2 (Live Server) instead
3. Or manually open `START_HERE.html` in any browser

### Login Not Working?
1. Check browser console (F12) for errors
2. Verify backend is running on port 8080
3. Try test credentials first
4. Clear browser cache and try again

### Port 8080 Already in Use?
1. Stop other Java applications
2. Restart the backend
3. Check Windows Task Manager for Java processes

---

## 📱 Features Summary

### ✅ What's Working:

**Admin:**
- ✅ Two admin accounts (kritika & Lakshmi)
- ✅ Student management with programs (MCA/MBA/BBA/BCA/B.Tech)
- ✅ Notification system
- ✅ Auto-notify parents for low attendance

**Teacher:**
- ✅ Mark attendance with class/semester/subject selection
- ✅ Support for 5 programs (MCA/MBA/BBA/BCA/B.Tech)
- ✅ 8 semesters
- ✅ Multiple subjects
- ✅ MCA timetable preserved

**Parent:**
- ✅ Login with student roll number (MCA001, BTECH001, etc.)
- ✅ Login with smart card ID (abmca, abbtbt, etc.)
- ✅ View student details with smart card ID
- ✅ View leave requests
- ✅ View attendance records

**Student:**
- ✅ Program selection during registration
- ✅ Submit leave requests
- ✅ View attendance

---

## 🎯 Recommended Testing Flow

1. **Start with Admin Login**
   - Login: kritika@banasthali.in / 123456
   - Explore dashboard
   - Try sending a notification

2. **Test Teacher Portal**
   - Login: teacher@test.com / teacher123
   - Try marking attendance
   - Select class, semester, subject

3. **Test Parent Portal**
   - Login: MCA001 / parent123
   - View student details
   - Check smart card ID display

4. **Test Student Portal**
   - Login: student@test.com / student123
   - View attendance
   - Submit a leave request

---

## 💡 Tips

- Use **Live Server** for best experience (auto-refresh on changes)
- Press **F12** in Chrome to open Developer Tools for debugging
- Backend logs appear in the VS Code terminal
- H2 database resets when backend restarts (in-memory)

---

## 🎉 You're All Set!

1. ✅ Backend running on port 8080
2. ✅ Database loaded with accounts
3. ✅ All features ready
4. 🚀 Just open `START_HERE.html` or `OPEN_PROJECT.bat`

**Enjoy your Attendance Management System!**
