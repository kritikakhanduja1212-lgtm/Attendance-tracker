# 🚀 Start Your Attendance Management System

## ✅ Backend Status: RUNNING
Your backend is already running on **http://localhost:8080/api**

---

## 📋 Step-by-Step Instructions

### Step 1: Start Frontend with Live Server

1. **Right-click** on `index.html` in VS Code
2. Select **"Open with Live Server"**
3. Your browser will open automatically at `http://127.0.0.1:5500/index.html`

**Alternative Method:**
- Press `Alt + L` then `Alt + O` (Live Server keyboard shortcut)
- Or click "Go Live" button in VS Code status bar (bottom right)

---

### Step 2: Test Admin Login

1. Click **"Admin Login"** on the home page
2. Use these credentials:

**Admin Account 1:**
- Email: `kritika@banasthali.in`
- Password: `123456`

**Admin Account 2:**
- Email: `Lakshmi@banasthali.in`
- Password: `123456`

---

## 🎯 What You Can Do Now

### As Admin:
- ✅ View dashboard overview
- ✅ Manage students, teachers, parents
- ✅ View attendance records
- ✅ Send notifications to students/parents
- ✅ Auto-notify parents of low attendance (<75%)
- ✅ Export reports

### Test Accounts (For Development):
- **Student**: student@test.com / student123
- **Teacher**: teacher@test.com / teacher123
- **Parent**: parent@test.com / parent123

---

## 🔧 Troubleshooting

### If Frontend Doesn't Start:
1. Make sure Live Server extension is installed
2. Right-click `index.html` → "Open with Live Server"
3. Check if port 5500 is available

### If Backend Stops:
Run this command in `backend` folder:
```bash
java -jar target/attendance-management-1.0.0.jar
```

### Check Backend Status:
Open in browser: http://localhost:8080/api/health

---

## 📝 Important Notes

- ⚠️ **H2 In-Memory Database**: Data resets when backend restarts
- 🔐 **Admin Accounts**: Only kritika@banasthali.in and Lakshmi@banasthali.in can login as admin
- 🚫 **No Admin Registration**: Admin portal is login-only
- 📱 **Parent Smart Card Login**: Use abmca, abbtbt, abmba as student IDs

---

## 🎨 Logo Setup (Optional)

Save your Banasthali logo as `assets/banasthali-logo.png` to see it on the home page.

---

## ✨ You're All Set!

Backend: ✅ Running on port 8080
Frontend: ⏳ Start with Live Server
Database: ✅ Loaded with admin accounts

**Next Step**: Right-click `index.html` → "Open with Live Server"
