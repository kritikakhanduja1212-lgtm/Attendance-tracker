# 📊 DATABASE VIEWING GUIDE - EASY STEPS

## ✅ SERVER IS RUNNING!
**Backend:** http://localhost:8080/api
**Database Console:** http://localhost:8080/api/h2-console

---

## 🎯 EASIEST WAY TO SHOW DATABASE (FOR PRESENTATION)

### STEP 1: Open H2 Console
1. Open your browser
2. Go to: **http://localhost:8080/api/h2-console**
3. You will see a login screen

### STEP 2: Login to Database
Enter these details EXACTLY:
```
JDBC URL: jdbc:h2:mem:attendance_db
User Name: SA
Password: (leave empty - just press Connect)
```
4. Click **"Connect"** button

### STEP 3: You're In! 
You will see the database interface with all tables on the left side.

---

## 📋 TABLES TO SHOW IN PRESENTATION

### 1. USERS Table (All User Accounts)
**SQL Query:**
```sql
SELECT * FROM USERS;
```
**Shows:**
- All admin, teacher, student, and parent accounts
- Usernames and emails
- Roles (ADMIN, TEACHER, STUDENT, PARENT)
- Approval status

**What to Show:**
- Point out the 2 admin accounts (kritika and Lakshmi)
- Show different user roles
- Show approved vs pending users

---

### 2. STUDENTS Table (Student Details)
**SQL Query:**
```sql
SELECT * FROM STUDENTS;
```
**Shows:**
- Student names
- Roll numbers
- Email addresses
- Branch (MCA, B.Tech, MBA, etc.)
- Semester
- Batch

**What to Show:**
- Student information is properly stored
- Roll numbers are unique
- Branch and semester data

---

### 3. TEACHERS Table (Teacher Details)
**SQL Query:**
```sql
SELECT * FROM TEACHERS;
```
**Shows:**
- Teacher names
- Email addresses
- Department
- Subjects they teach

**What to Show:**
- Teacher profiles
- Department assignments

---

### 4. PARENTS Table (Parent Details)
**SQL Query:**
```sql
SELECT * FROM PARENTS;
```
**Shows:**
- Parent names
- Email addresses
- Student roll numbers they're linked to
- Relationship (Father/Mother/Guardian)

**What to Show:**
- Parent-student linking
- How parents are connected to students

---

### 5. ATTENDANCE_RECORDS Table (Attendance Data)
**SQL Query:**
```sql
SELECT * FROM ATTENDANCE_RECORDS ORDER BY ATTENDANCE_DATE DESC;
```
**Shows:**
- Student roll numbers
- Attendance dates
- Status (PRESENT/ABSENT)
- Subject names
- Remarks

**What to Show:**
- Daily attendance tracking
- Present/Absent status
- Subject-wise attendance

---

### 6. LEAVE_REQUESTS Table (Leave Applications)
**SQL Query:**
```sql
SELECT * FROM LEAVE_REQUESTS;
```
**Shows:**
- Student roll numbers
- Leave start and end dates
- Reason for leave
- Status (PENDING/APPROVED/REJECTED)
- Submission date

**What to Show:**
- Leave request management
- Approval workflow

---

### 7. NOTIFICATIONS Table (System Notifications)
**SQL Query:**
```sql
SELECT * FROM NOTIFICATIONS ORDER BY CREATED_AT DESC;
```
**Shows:**
- Notification messages
- Recipients (user IDs)
- Timestamps
- Read/unread status

**What to Show:**
- Notification system
- Communication between admin and users

---

## 🎓 USEFUL QUERIES FOR PRESENTATION

### Show Admin Accounts Only
```sql
SELECT USERNAME, EMAIL, ROLE, IS_APPROVED 
FROM USERS 
WHERE ROLE = 'ADMIN';
```

### Show All Students with Their Attendance
```sql
SELECT s.NAME, s.ROLL_NO, s.BRANCH, s.SEMESTER,
       COUNT(a.ID) as TOTAL_CLASSES,
       SUM(CASE WHEN a.STATUS = 'PRESENT' THEN 1 ELSE 0 END) as PRESENT_COUNT
FROM STUDENTS s
LEFT JOIN ATTENDANCE_RECORDS a ON s.ROLL_NO = a.STUDENT_ROLL_NO
GROUP BY s.ROLL_NO;
```

### Show Students with Low Attendance (<75%)
```sql
SELECT s.NAME, s.ROLL_NO,
       COUNT(a.ID) as TOTAL_CLASSES,
       SUM(CASE WHEN a.STATUS = 'PRESENT' THEN 1 ELSE 0 END) as PRESENT,
       (SUM(CASE WHEN a.STATUS = 'PRESENT' THEN 1 ELSE 0 END) * 100.0 / COUNT(a.ID)) as ATTENDANCE_PCT
FROM STUDENTS s
JOIN ATTENDANCE_RECORDS a ON s.ROLL_NO = a.STUDENT_ROLL_NO
GROUP BY s.ROLL_NO
HAVING ATTENDANCE_PCT < 75;
```

### Show Parent-Student Links
```sql
SELECT p.NAME as PARENT_NAME, p.EMAIL as PARENT_EMAIL, 
       p.STUDENT_ROLL_NO, s.NAME as STUDENT_NAME
FROM PARENTS p
LEFT JOIN STUDENTS s ON p.STUDENT_ROLL_NO = s.ROLL_NO;
```

### Show Recent Leave Requests
```sql
SELECT s.NAME, l.START_DATE, l.END_DATE, l.REASON, l.STATUS
FROM LEAVE_REQUESTS l
JOIN STUDENTS s ON l.STUDENT_ROLL_NO = s.ROLL_NO
ORDER BY l.CREATED_AT DESC;
```

---

## 🎬 PRESENTATION FLOW (RECOMMENDED)

### 1. Start with USERS Table
- Show all user accounts
- Point out admin accounts (kritika and Lakshmi)
- Show different roles

### 2. Show STUDENTS Table
- Display student information
- Show roll numbers and branches

### 3. Show ATTENDANCE_RECORDS Table
- Demonstrate attendance tracking
- Show present/absent records

### 4. Show PARENTS Table
- Demonstrate parent-student linking
- Show how parents are connected

### 5. Show LEAVE_REQUESTS Table
- Show leave management system
- Display approval workflow

### 6. Run Custom Query
- Show students with low attendance
- Demonstrate data analysis capability

---

## 💡 TIPS FOR PRESENTATION

### Before Starting:
1. Open H2 console in one browser tab
2. Open admin dashboard in another tab
3. Keep both visible for comparison

### During Presentation:
1. **Show Database First** - Prove data is stored
2. **Then Show Dashboard** - Show how it's displayed
3. **Make Changes in Dashboard** - Add attendance, send notification
4. **Refresh Database** - Show data updated in real-time

### What to Emphasize:
- ✅ Data persistence (stored in database)
- ✅ Relationships (parent-student links)
- ✅ Data integrity (unique roll numbers)
- ✅ Real-time updates (changes reflect immediately)
- ✅ Security (passwords are hashed)

---

## 🔄 REFRESH DATABASE VIEW

After making changes in the dashboard:
1. Go back to H2 console
2. Click the **"Refresh"** button (top right)
3. Or re-run your SQL query
4. New data will appear!

---

## 📸 SCREENSHOTS TO TAKE (OPTIONAL)

For documentation:
1. H2 Console login screen
2. USERS table with all accounts
3. STUDENTS table with data
4. ATTENDANCE_RECORDS table
5. Custom query results (low attendance)

---

## ⚠️ IMPORTANT NOTES

### Database Type:
- **H2 In-Memory Database**
- Data stored in RAM (temporary)
- Perfect for development and demos
- Data resets when server stops

### Why This is Good:
- ✅ No installation required
- ✅ Fast and lightweight
- ✅ Perfect for college projects
- ✅ Fresh start every time
- ✅ No cleanup needed

### For Your Teacher:
- This is standard for development
- Production systems use MySQL/PostgreSQL
- In-memory DB is common for demos
- Shows you understand database concepts

---

## 🚀 QUICK START CHECKLIST

Before presentation:
- [ ] Server is running (START_SERVER.bat)
- [ ] H2 console opens (http://localhost:8080/api/h2-console)
- [ ] Can login to database (SA / blank password)
- [ ] Can see all tables
- [ ] Can run SQL queries
- [ ] Admin dashboard works
- [ ] Can make changes and see in database

---

## 📞 EMERGENCY TROUBLESHOOTING

### Problem: Can't access H2 console
**Solution:** Make sure server is running (check START_SERVER.bat window)

### Problem: Wrong JDBC URL error
**Solution:** Use exactly: `jdbc:h2:mem:attendance_db`

### Problem: Can't see tables
**Solution:** Click "Refresh" button or reconnect

### Problem: No data in tables
**Solution:** Server just started - data is auto-created. Refresh the page.

---

## 🎯 SAMPLE PRESENTATION SCRIPT

**"Let me show you the database..."**

1. "Here's the H2 database console" (open http://localhost:8080/api/h2-console)
2. "I'll login with these credentials" (show SA / blank)
3. "Here are all the tables in our system" (point to left sidebar)
4. "Let's look at the USERS table" (run SELECT * FROM USERS)
5. "You can see our admin accounts here" (point to kritika and Lakshmi)
6. "Now let's check student data" (run SELECT * FROM STUDENTS)
7. "Here's the attendance records" (run SELECT * FROM ATTENDANCE_RECORDS)
8. "I can also run custom queries" (run low attendance query)
9. "And here's how parents are linked to students" (show PARENTS table)

**"Now let me show you how this works in the application..."**
(Switch to admin dashboard and demonstrate features)

---

## ✅ YOU'RE READY!

**Current Status:**
- ✅ Server Running
- ✅ Database Active
- ✅ Admin Accounts Created
- ✅ Test Data Loaded
- ✅ H2 Console Accessible

**Database URL:** http://localhost:8080/api/h2-console
**Login:** SA / (blank password)
**JDBC URL:** jdbc:h2:mem:attendance_db

**Good luck with your presentation! 🎉**
