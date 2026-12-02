# 🚀 Open Project in Chrome - Quick Guide

## ✅ Backend Status: RUNNING
Your backend is running on **http://localhost:8080/api**
Database (H2) is loaded with admin accounts and test data.

---

## 📋 Step-by-Step Instructions

### Method 1: Using Live Server (Recommended)

1. **Right-click** on `index.html` in VS Code
2. Select **"Open with Live Server"**
3. Chrome will open automatically at: `http://127.0.0.1:5500/index.html`

**OR use keyboard shortcut:**
- Press `Alt + L` then `Alt + O`

**OR click status bar:**
- Click "Go Live" button in VS Code bottom-right corner

---

### Method 2: Manual Chrome Opening

If Live Server doesn't work, you can open the file directly:

1. **Open Chrome browser**
2. **Press** `Ctrl + O` (Open File)
3. **Navigate to**: `C:\Users\kriti\OneDrive\Desktop\Attendance-tracker\`
4. **Select**: `index.html`
5. **Click**: Open

**Note**: Some features may not work without a local server.

---

## 🔐 Login Credentials

### Admin Login:
- **Email**: `kritika@banasthali.in`
- **Password**: `123456`

OR

- **Email**: `Lakshmi@banasthali.in`
- **Password**: `123456`

### Test Accounts:
| Role | Email/Username | Password |
|------|----------------|----------|
| Student | student@test.com | student123 |
| Teacher | teacher@test.com | teacher123 |
| Parent | parent@test.com | parent123 |

### Parent Smart Card Login:
- **Smart Card**: `abmca` + password
- **Roll Number**: `MCA001` + password

---

## 🌐 URLs to Access

Once Live Server is running:

- **Home Page**: http://127.0.0.1:5500/index.html
- **Admin Login**: http://127.0.0.1:5500/login-admin.html
- **Student Login**: http://127.0.0.1:5500/login-student.html
- **Teacher Login**: http://127.0.0.1:5500/login-teacher.html
- **Parent Login**: http://127.0.0.1:5500/login-parent.html

**Backend API**: http://localhost:8080/api

---

## 🎯 What to Do After Opening

1. **Click** on "Admin Login" button
2. **Enter** credentials: kritika@banasthali.in / 123456
3. **Explore** the admin dashboard:
   - View statistics
   - Manage students (with MCA/B.Tech/MBA programs)
   - Send notifications
   - View attendance records

---

## 🔧 Troubleshooting

### If Live Server doesn't start:
1. Check if Live Server extension is installed
2. Restart VS Code
3. Right-click `index.html` again

### If Chrome doesn't open automatically:
1. Manually open Chrome
2. Go to: `http://127.0.0.1:5500/index.html`

### If you see "Cannot connect to server":
- Backend is running on port 8080 ✅
- Check if port 5500 is available for frontend
- Try refreshing the page

### If login fails:
- Check browser console (F12) for errors
- Verify backend is running (check terminal)
- Try test credentials: student@test.com / student123

---

## 📱 Features Available

### Admin Dashboard:
- ✅ Overview statistics
- ✅ Student management (MCA/MBA/BBA/BCA/B.Tech)
- ✅ Teacher management
- ✅ Parent management
- ✅ Attendance records
- ✅ **Send notifications** to students/parents
- ✅ **Auto-notify** parents (low attendance <75%)
- ✅ Export reports

### Teacher Dashboard:
- ✅ Mark attendance with class/semester/subject selection
- ✅ View student records
- ✅ MCA timetable
- ✅ Export CSV

### Parent Dashboard:
- ✅ View student attendance
- ✅ View leave requests
- ✅ Student details with smart card ID
- ✅ Login with roll number or smart card

### Student Dashboard:
- ✅ View attendance
- ✅ Submit leave requests
- ✅ Program selection during registration

---

## 🎨 Logo Setup (Optional)

To add the Banasthali logo:
1. Save your logo as: `assets/banasthali-logo.png`
2. Refresh the browser
3. Logo will appear on home page

---

## ⚡ Quick Start Commands

**Backend is already running!** ✅

If you need to restart backend:
```bash
cd backend
java -jar target/attendance-management-1.0.0.jar
```

**Frontend**: Right-click `index.html` → "Open with Live Server"

---

## 🎉 You're Ready!

1. ✅ Backend running on port 8080
2. ⏳ Start Live Server on `index.html`
3. 🌐 Chrome opens automatically
4. 🔐 Login with: kritika@banasthali.in / 123456

**Enjoy your Attendance Management System!** 🚀
