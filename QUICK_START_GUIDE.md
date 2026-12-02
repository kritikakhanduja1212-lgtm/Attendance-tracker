# Quick Start Guide - Attendance Management System

## How to Start the Project (Easy Steps)

### Step 1: Start Backend Server
**Double-click on `START_SERVER.bat` file**

The server will start automatically and show:
- Server URL: http://localhost:8080/api
- H2 Console: http://localhost:8080/api/h2-console
- All admin and test accounts

**Keep this window open!** Don't close it while using the application.

### Step 2: Open Frontend
Open `index.html` in your browser (or use Live Server in VS Code)

## Login Credentials

### Admin Accounts (Full Access)
1. **kritika@banasthali.in** / 123456
2. **Lakshmi@banasthali.in** / 123456

### Test Accounts (For Testing)
- **Student:** student@banasthali.in / student123
- **Teacher:** teacher@banasthali.in / teacher123
- **Parent:** parent@test.com / parent123

## Access H2 Database Console

1. Open: http://localhost:8080/api/h2-console
2. Enter these details:
   - **JDBC URL:** `jdbc:h2:mem:attendance_db`
   - **Username:** `SA`
   - **Password:** (leave blank)
3. Click "Connect"

## Important Notes

### Database Type: In-Memory (H2)
- Data is stored in RAM (memory)
- When you close the server, all data is lost
- When you restart the server, it creates fresh data again
- This is normal for development/testing

### Why Data Resets?
The project uses H2 in-memory database which is perfect for:
- Development and testing
- College projects and demos
- No installation required
- Fast and easy to use

### If You Want Permanent Data
To keep data permanently, you would need to:
1. Change to file-based H2 database, OR
2. Use MySQL/PostgreSQL database

But for college project demonstration, in-memory database is perfect!

## Troubleshooting

### Problem: Port 8080 already in use
**Solution:**
1. Open Command Prompt as Administrator
2. Run: `netstat -ano | findstr :8080`
3. Find the PID (last column number)
4. Run: `taskkill /F /PID [number]`
5. Start server again

### Problem: Java not found
**Solution:**
- Make sure Java 17 is installed
- Check: Open CMD and type `java -version`
- Should show Java 17 or higher

### Problem: Frontend not connecting to backend
**Solution:**
1. Make sure backend server is running (check START_SERVER.bat window)
2. Check if you see "Started AttendanceApplication" message
3. Try opening: http://localhost:8080/api in browser
4. Should show "Whitelabel Error Page" (this is normal - means server is running)

## Daily Usage

### Every Time You Want to Use the Project:
1. Double-click `START_SERVER.bat`
2. Wait for "Started AttendanceApplication" message
3. Open `index.html` in browser
4. Login with admin or test accounts
5. When done, close the server window

### For Demonstration/Presentation:
1. Start server 5 minutes before demo
2. Open all dashboards in different browser tabs:
   - Admin: http://localhost:5500/login-admin.html
   - Teacher: http://localhost:5500/login-teacher.html
   - Student: http://localhost:5500/login-student.html
   - Parent: http://localhost:5500/login-parent.html
3. Login to each with test accounts
4. Show features in each dashboard

## Features to Demonstrate

### Admin Dashboard
- View all users (teachers, students, parents)
- Approve/reject registrations
- Send notifications to students/parents
- Manage leave requests
- View attendance reports
- Create new admin accounts

### Teacher Dashboard
- Mark attendance for students
- View student list
- Check attendance records
- View timetable
- Export attendance reports

### Student Dashboard
- View attendance percentage
- Check attendance records
- View timetable
- Submit leave requests
- View notifications
- Check leaderboard

### Parent Dashboard
- View linked children
- Check child's attendance
- View leave requests
- See notifications
- View child's timetable

## Project Structure

```
Attendance-tracker/
├── START_SERVER.bat          ← Double-click to start server
├── index.html                ← Main landing page
├── home.html                 ← Home page
├── login-admin.html          ← Admin login
├── login-teacher.html        ← Teacher login
├── login-student.html        ← Student login
├── login-parent.html         ← Parent login
├── dashboard-admin.html      ← Admin dashboard
├── dashboard-teacher.html    ← Teacher dashboard
├── dashboard-student.html    ← Student dashboard
├── dashboard-parent.html     ← Parent dashboard
├── backend/                  ← Backend server folder
│   └── target/
│       └── attendance-management-1.0.0.jar
└── api/                      ← API service files
```

## Need Help?

### Server Not Starting?
- Check if Java 17 is installed
- Check if port 8080 is free
- Look at error messages in server window

### Can't Login?
- Make sure backend server is running
- Use exact credentials (case-sensitive)
- Check browser console for errors (F12)

### Data Lost After Restart?
- This is normal! H2 in-memory database resets on restart
- All test data is recreated automatically
- For demos, this is actually helpful (fresh start every time)

---

**Remember:** Keep the `START_SERVER.bat` window open while using the application!

**For Presentation:** Start server → Login to all dashboards → Show features → Close server when done
