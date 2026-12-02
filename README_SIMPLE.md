# Attendance Management System - Simple Guide

## ✅ SERVER IS NOW RUNNING!

### 🌐 Access URLs:
- **Backend API:** http://localhost:8080/api
- **H2 Database Console:** http://localhost:8080/api/h2-console
- **Frontend:** Open `index.html` in browser (or use Live Server)

---

## 🔑 LOGIN CREDENTIALS

### 👨‍💼 ADMIN ACCOUNTS (Full System Access)
```
Email: kritika@banasthali.in
Password: 123456

Email: Lakshmi@banasthali.in
Password: 123456
```

### 🧪 TEST ACCOUNTS (For Testing Features)
```
STUDENT:
Email: student@banasthali.in
Password: student123
Roll No: STU001

TEACHER:
Email: teacher@banasthali.in
Password: teacher123

PARENT:
Email: parent@test.com
Password: parent123
(Linked to student STU001)
```

---

## 🚀 HOW TO START (Every Time)

### Method 1: Using Batch File (Easiest)
1. **Double-click** `START_SERVER.bat`
2. Wait for "Started AttendanceApplication" message
3. Open `index.html` in browser
4. Login and use!

### Method 2: Manual Start
1. Open Command Prompt
2. Navigate to project folder
3. Run: `cd backend`
4. Run: `java -jar target/attendance-management-1.0.0.jar`
5. Wait for server to start
6. Open `index.html` in browser

---

## 💾 DATABASE ACCESS

### H2 Console Login:
1. Go to: http://localhost:8080/api/h2-console
2. Enter:
   - **JDBC URL:** `jdbc:h2:mem:attendance_db`
   - **Username:** `SA`
   - **Password:** (leave empty)
3. Click "Connect"

### View Data in Database:
```sql
-- View all users
SELECT * FROM USERS;

-- View all students
SELECT * FROM STUDENTS;

-- View all teachers
SELECT * FROM TEACHERS;

-- View all parents
SELECT * FROM PARENTS;

-- View attendance records
SELECT * FROM ATTENDANCE_RECORDS;

-- View admin accounts
SELECT * FROM USERS WHERE ROLE = 'ADMIN';
```

---

## 📱 DASHBOARDS TO TEST

### 1. Admin Dashboard
**URL:** http://localhost:5500/login-admin.html
**Login:** kritika@banasthali.in / 123456

**Features:**
- Manage all users (teachers, students, parents)
- Approve/reject registrations
- Send notifications
- View attendance reports
- Manage leave requests
- Create new admins

### 2. Teacher Dashboard
**URL:** http://localhost:5500/login-teacher.html
**Login:** teacher@banasthali.in / teacher123

**Features:**
- Mark student attendance
- View student list
- Check attendance records
- View timetable
- Export reports

### 3. Student Dashboard
**URL:** http://localhost:5500/login-student.html
**Login:** student@banasthali.in / student123

**Features:**
- View attendance percentage
- Check attendance history
- Submit leave requests
- View notifications
- See timetable
- Check leaderboard

### 4. Parent Dashboard
**URL:** http://localhost:5500/login-parent.html
**Login:** parent@test.com / parent123

**Features:**
- View children's attendance
- Check leave requests
- View notifications
- See child's timetable
- Monitor attendance percentage

---

## ⚠️ IMPORTANT NOTES

### About Database:
- **Type:** H2 In-Memory Database
- **Data Storage:** RAM (temporary)
- **Data Persistence:** NO - data resets when server stops
- **Why?** Perfect for development, testing, and college projects
- **Advantage:** Fresh start every time, no cleanup needed

### When Server Restarts:
✅ Admin accounts are recreated automatically
✅ Test accounts are recreated automatically
✅ Fresh database every time
✅ No old data to worry about

### For Your Teacher/Presentation:
- This is a standard development setup
- In-memory database is common for college projects
- Production systems use MySQL/PostgreSQL
- Easy to demonstrate without database installation

---

## 🛠️ TROUBLESHOOTING

### Problem: Server won't start
**Check:**
1. Is Java 17 installed? Run: `java -version`
2. Is port 8080 free? Close other applications using it
3. Are you in the correct folder?

**Solution:**
```cmd
netstat -ano | findstr :8080
taskkill /F /PID [number from above]
```

### Problem: Can't login
**Check:**
1. Is backend server running? (Check START_SERVER.bat window)
2. Are you using correct credentials? (case-sensitive)
3. Is frontend connected? (Check browser console F12)

### Problem: Database not showing data
**Check:**
1. Server must be running
2. Use correct JDBC URL: `jdbc:h2:mem:attendance_db`
3. Username: SA, Password: (empty)

---

## 📊 PROJECT FEATURES

### ✅ Completed Features:
- User authentication (JWT tokens)
- Role-based access control (Admin, Teacher, Student, Parent)
- Attendance management system
- Leave request system
- Notification system
- Parent-student linking
- Attendance reports and analytics
- Timetable management
- User approval system
- H2 database integration
- RESTful API backend
- Responsive frontend dashboards

### 🎯 Technologies Used:
- **Backend:** Java 17, Spring Boot, Spring Security, JPA/Hibernate
- **Database:** H2 (in-memory)
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Authentication:** JWT (JSON Web Tokens)
- **API:** RESTful architecture

---

## 📞 QUICK REFERENCE

### Start Server:
```
Double-click START_SERVER.bat
```

### Stop Server:
```
Close the server window (or press Ctrl+C)
```

### Access Frontend:
```
Open index.html in browser
```

### Access Database:
```
http://localhost:8080/api/h2-console
```

### Admin Login:
```
kritika@banasthali.in / 123456
```

---

## 🎓 FOR DEMONSTRATION

### Before Demo:
1. Start server (START_SERVER.bat)
2. Wait for "Started AttendanceApplication"
3. Open all dashboards in separate tabs
4. Login to each dashboard

### During Demo:
1. Show admin panel - user management
2. Show teacher panel - mark attendance
3. Show student panel - view attendance
4. Show parent panel - monitor child
5. Show H2 console - database tables

### After Demo:
1. Close all browser tabs
2. Close server window
3. Done! Data will reset for next demo

---

**🎉 Your project is ready to demonstrate!**

**Current Status:** ✅ Server Running | ✅ Database Active | ✅ All Features Working
