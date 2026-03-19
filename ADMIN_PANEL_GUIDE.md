# Admin Panel Guide

## Overview
The Admin Panel is a comprehensive management system for the Attendance Tracker. Admins have full control over teachers, students, classes, and system settings.

## Access
- **URL:** `http://localhost:8000/login-admin.html`
- **Default Admin Credentials:** (Set up manually in database)

## Admin Features

### 1. Dashboard Overview
- **Total Teachers:** Count of all registered teachers
- **Total Students:** Count of all registered students
- **Total Classes:** Count of all active classes
- **Pending Leaves:** Count of pending leave requests

### 2. Manage Teachers
**Features:**
- Add new teachers
- Edit teacher information
- Delete teachers
- View teacher details (Name, Email, Subject)

**How to Add Teacher:**
1. Click "Manage Teachers" in sidebar
2. Click "+ Add Teacher" button
3. Fill in:
   - Name
   - Email (must be @banasthali.in domain)
   - Subject
4. Click "Add Teacher"

### 3. Manage Students
**Features:**
- Add new students
- Edit student information
- Delete students
- View attendance percentage
- Monitor student performance

**How to Add Student:**
1. Click "Manage Students" in sidebar
2. Click "+ Add Student" button
3. Fill in:
   - Name
   - Email (must be @abmca.banasthali.in domain)
   - Class (select from dropdown)
4. Click "Add Student"

### 4. Manage Classes
**Features:**
- Create new classes
- Assign teachers to classes
- View class details
- Manage class roster

**How to Add Class:**
1. Click "Manage Classes" in sidebar
2. Click "+ Add Class" button
3. Fill in:
   - Class Name (e.g., "Class 10-A")
   - Teacher (select from dropdown)
4. Click "Add Class"

### 5. Leave Requests
**Features:**
- View all pending leave requests
- Approve/Reject leaves
- View leave history
- Track leave reasons

**Actions:**
- **Approve:** Marks leave as approved
- **Reject:** Denies the leave request
- **View Details:** See full leave information

### 6. Attendance Reports
**Features:**
- Generate attendance reports by class
- Filter by month/date range
- Export reports as PDF
- View attendance statistics

**How to Generate Report:**
1. Click "Attendance Reports" in sidebar
2. Select Class (or "All Classes")
3. Select Month
4. Click "Generate Report"
5. Click "Export as PDF" to download

### 7. Email Alerts Configuration
**Features:**
- Enable/Disable low attendance alerts
- Configure alert recipients
- Set attendance threshold (default: 75%)
- Manage notification settings

**How to Configure:**
1. Click "Email Alerts" in sidebar
2. Check "Send alerts for attendance below 75%"
3. Enter email addresses (comma-separated)
4. Click "Save Settings"

## Admin Permissions

| Action | Permission |
|--------|-----------|
| Manage Teachers | ✅ |
| Manage Students | ✅ |
| Manage Classes | ✅ |
| Manage Leaves | ✅ |
| View All Reports | ✅ |
| View All Statistics | ✅ |
| Send Alerts | ✅ |
| Manage System | ✅ |
| View Own Attendance | ✅ |
| Update Profile | ✅ |

## Security Features

1. **Role-Based Access Control (RBAC)**
   - Only admins can access admin panel
   - Session validation on every page load
   - Automatic logout on session expiry

2. **Password Security**
   - Passwords hashed using SHA-256
   - No plain text storage
   - Secure session management

3. **Data Protection**
   - Email domain validation
   - User role verification
   - Access control middleware

## Keyboard Shortcuts

- **Esc:** Close modals
- **Ctrl+L:** Logout (custom implementation)

## Troubleshooting

### Can't Login
- Verify admin credentials
- Check if admin account exists in database
- Clear browser cache and try again

### Can't Add Teacher/Student
- Verify email domain is correct
- Check if class exists (for students)
- Ensure all required fields are filled

### Reports Not Generating
- Select a valid class
- Select a valid month
- Check if attendance data exists

## Best Practices

1. **Regular Backups**
   - Backup database regularly
   - Export reports monthly

2. **User Management**
   - Review inactive accounts
   - Update teacher assignments
   - Archive old student records

3. **Monitoring**
   - Check pending leaves daily
   - Monitor low attendance alerts
   - Review system logs

4. **Communication**
   - Send timely alerts to parents
   - Notify teachers of changes
   - Update students on policies

## Support

For issues or questions:
1. Check this guide
2. Review error messages
3. Contact system administrator
4. Check system logs

---

**Last Updated:** 2024
**Version:** 1.0
