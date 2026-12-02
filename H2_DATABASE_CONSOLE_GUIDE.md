# 🗄️ H2 Database Console - Access Guide

## 📋 How to Access H2 Console

### Step 1: Make Sure Backend is Running
Backend must be running on port 8080 ✅

### Step 2: Open H2 Console in Browser
Open this URL in your browser:
```
http://localhost:8080/api/h2-console
```

### Step 3: Login to H2 Console

**Connection Settings:**
```
Driver Class: org.h2.Driver
JDBC URL: jdbc:h2:mem:attendance_db
User Name: SA
Password: (leave blank)
```

**Important:** Make sure the JDBC URL is exactly: `jdbc:h2:mem:attendance_db`

### Step 4: Click "Connect"
You'll see the database tables and can run SQL queries!

---

## 🗂️ Database Tables

Your attendance system has these tables:

### 1. **users**
Stores all user accounts (admin, teacher, student, parent)
```sql
SELECT * FROM users;
```

### 2. **students**
Stores student information
```sql
SELECT * FROM students;
```

### 3. **teachers**
Stores teacher information
```sql
SELECT * FROM teachers;
```

### 4. **parents**
Stores parent information
```sql
SELECT * FROM parents;
```

### 5. **attendance_records**
Stores all attendance data
```sql
SELECT * FROM attendance_records;
```

### 6. **leave_requests**
Stores student leave requests
```sql
SELECT * FROM leave_requests;
```

### 7. **notifications**
Stores system notifications
```sql
SELECT * FROM notifications;
```

---

## 🔍 Useful SQL Queries

### View All Admin Accounts:
```sql
SELECT user_id, username, email, role, is_active, is_approved 
FROM users 
WHERE role = 'ADMIN';
```

**Expected Result:**
```
user_id | username | email                    | role  | is_active | is_approved
--------|----------|--------------------------|-------|-----------|------------
1       | kritika  | kritika@banasthali.in    | ADMIN | true      | true
2       | lakshmi  | Lakshmi@banasthali.in    | ADMIN | true      | true
```

### View All Students:
```sql
SELECT * FROM students;
```

### View All Attendance Records:
```sql
SELECT ar.attendance_id, ar.roll_no, ar.date, ar.status, 
       ar.subject_name, ar.class_name, ar.semester, ar.branch
FROM attendance_records ar
ORDER BY ar.date DESC;
```

### View Attendance for Specific Student:
```sql
SELECT * FROM attendance_records 
WHERE roll_no = 'MCA001' 
ORDER BY date DESC;
```

### Count Total Classes by Student:
```sql
SELECT roll_no, 
       COUNT(*) as total_classes,
       SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as attended,
       SUM(CASE WHEN status = 'ABSENT' THEN 1 ELSE 0 END) as missed,
       ROUND(SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as percentage
FROM attendance_records
GROUP BY roll_no;
```

### View All Parents with Their Students:
```sql
SELECT p.parent_name, p.email, p.relationship, p.student_roll_no, p.phone
FROM parents p;
```

### View Leave Requests:
```sql
SELECT lr.leave_id, lr.student_roll_no, lr.start_date, lr.end_date, 
       lr.reason, lr.status, lr.created_at
FROM leave_requests lr
ORDER BY lr.created_at DESC;
```

### View All Users by Role:
```sql
SELECT role, COUNT(*) as count
FROM users
GROUP BY role;
```

---

## 🛠️ Useful Operations

### Add a New Admin Account:
```sql
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('newadmin', 'newadmin@banasthali.in', 
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO', 
        'ADMIN', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
```
**Note:** Password hash is for '123456'

### Update User Status:
```sql
UPDATE users 
SET is_active = true, is_approved = true 
WHERE email = 'student@banasthali.in';
```

### Delete Attendance Record:
```sql
DELETE FROM attendance_records 
WHERE attendance_id = 1;
```

### View Attendance Statistics:
```sql
SELECT 
    COUNT(*) as total_records,
    SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as total_present,
    SUM(CASE WHEN status = 'ABSENT' THEN 1 ELSE 0 END) as total_absent,
    ROUND(SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as overall_percentage
FROM attendance_records;
```

---

## 📊 Database Schema

### users table:
```
user_id (BIGINT, PRIMARY KEY)
username (VARCHAR)
email (VARCHAR, UNIQUE)
password (VARCHAR) - BCrypt hashed
role (VARCHAR) - ADMIN, TEACHER, STUDENT, PARENT
is_approved (BOOLEAN)
is_active (BOOLEAN)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

### students table:
```
student_id (BIGINT, PRIMARY KEY)
roll_no (VARCHAR, UNIQUE)
name (VARCHAR)
email (VARCHAR)
branch (VARCHAR)
semester (INTEGER)
batch (VARCHAR)
user_id (BIGINT, FOREIGN KEY)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

### attendance_records table:
```
attendance_id (BIGINT, PRIMARY KEY)
roll_no (VARCHAR)
date (DATE)
status (VARCHAR) - PRESENT, ABSENT
subject_id (BIGINT)
subject_name (VARCHAR)
class_name (VARCHAR)
semester (VARCHAR)
branch (VARCHAR)
remarks (VARCHAR)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

---

## ⚠️ Important Notes

### 1. In-Memory Database
- H2 database is **in-memory**
- Data is **lost when backend restarts**
- Admin accounts reload automatically from code

### 2. Password Hashing
- Passwords are stored as BCrypt hashes
- Cannot view plain text passwords
- Hash for '123456': `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO`

### 3. Foreign Keys
- `user_id` links users to students/teachers/parents
- `roll_no` links students to attendance records
- Be careful when deleting records

### 4. Auto-Generated IDs
- Most tables use auto-increment IDs
- Don't manually set IDs when inserting

---

## 🔧 Troubleshooting

### Can't Access H2 Console?
- ✅ Check backend is running on port 8080
- ✅ Use exact URL: `http://localhost:8080/api/h2-console`
- ✅ Check JDBC URL: `jdbc:h2:mem:attendance_db`
- ✅ Username: `SA` (uppercase)
- ✅ Password: leave blank

### Connection Failed?
- ✅ Restart backend
- ✅ Wait 10-15 seconds for backend to fully start
- ✅ Check terminal shows: "H2 console available at '/h2-console'"

### Tables Not Showing?
- ✅ Make sure you clicked "Connect"
- ✅ Check JDBC URL is correct
- ✅ Refresh the page

---

## 💡 Quick Tips

1. **Save Queries**: H2 console doesn't save queries, copy important ones
2. **Export Data**: Use `SELECT` queries to view data before deleting
3. **Test Queries**: Use `SELECT` before `UPDATE` or `DELETE`
4. **Backup**: H2 is in-memory, no backup needed (data resets anyway)
5. **Performance**: H2 is fast for development, perfect for testing

---

## 📝 Example Session

### 1. Connect to Database
```
URL: http://localhost:8080/api/h2-console
JDBC URL: jdbc:h2:mem:attendance_db
User: SA
Password: (blank)
```

### 2. View Admin Accounts
```sql
SELECT * FROM users WHERE role = 'ADMIN';
```

### 3. Check Attendance Records
```sql
SELECT COUNT(*) FROM attendance_records;
```

### 4. View Recent Attendance
```sql
SELECT * FROM attendance_records 
ORDER BY created_at DESC 
LIMIT 10;
```

### 5. Check Student Statistics
```sql
SELECT roll_no, COUNT(*) as classes, 
       SUM(CASE WHEN status='PRESENT' THEN 1 ELSE 0 END) as present
FROM attendance_records 
GROUP BY roll_no;
```

---

## ✅ Summary

**H2 Console Access:**
- URL: `http://localhost:8080/api/h2-console`
- JDBC URL: `jdbc:h2:mem:attendance_db`
- Username: `SA`
- Password: (blank)

**What You Can Do:**
- ✅ View all tables
- ✅ Run SQL queries
- ✅ Check admin accounts
- ✅ View attendance records
- ✅ Inspect student data
- ✅ Debug issues
- ✅ Test database operations

**Remember:** Data is in-memory and resets when backend restarts!

🎉 **Happy querying!**
