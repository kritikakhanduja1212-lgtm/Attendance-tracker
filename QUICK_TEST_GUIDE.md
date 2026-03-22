# 🚀 QUICK TEST GUIDE - Backend API Testing

**Purpose**: Quick reference for testing all 66 backend endpoints  
**Tools**: Postman, cURL, or any HTTP client  
**Base URL**: `http://localhost:8080`  
**Time to Complete**: 30-60 minutes

---

## SETUP

### 1. Start Backend Server
```bash
cd backend
./run.sh  # or run.bat on Windows
```

Expected output:
```
Started AttendanceApplication in X seconds
Tomcat started on port(s): 8080
```

### 2. Verify Server is Running
```bash
curl http://localhost:8080/api/auth/profile
# Should return 401 Unauthorized (no token)
```

### 3. Import Postman Collection
- Create new Postman collection
- Add all 66 endpoints
- Set base URL: `http://localhost:8080`
- Add Authorization header with JWT token

---

## AUTHENTICATION FLOW

### Step 1: Register a User

**Endpoint**: `POST /api/auth/register`

```json
{
  "username": "student1",
  "email": "student1@example.com",
  "password": "password123",
  "role": "STUDENT"
}
```

**Expected Response** (201 Created):
```json
{
  "userId": 1,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "STUDENT"
}
```

### Step 2: Login

**Endpoint**: `POST /api/auth/login`

```json
{
  "email": "student1@example.com",
  "password": "password123",
  "role": "STUDENT"
}
```

**Expected Response** (200 OK):
```json
{
  "userId": 1,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "STUDENT",
  "isApproved": false
}
```

### Step 3: Save Token

Copy the token from response and add to Postman:
- **Header Name**: `Authorization`
- **Header Value**: `Bearer {token}`

---

## TESTING BY ROLE

### STUDENT ENDPOINTS (15)

#### 1. Get Profile
```
GET /api/students/profile
Authorization: Bearer {student_token}
```
Expected: 200 OK with StudentDTO

#### 2. Get Attendance
```
GET /api/students/attendance?rollNo=CS001&startDate=2024-03-01&endDate=2024-03-31
Authorization: Bearer {student_token}
```
Expected: 200 OK with List<AttendanceDTO>

#### 3. Get Attendance Statistics
```
GET /api/students/attendance/statistics?rollNo=CS001
Authorization: Bearer {student_token}
```
Expected: 200 OK with AttendanceStatisticsDTO

#### 4. Scan QR Code
```
POST /api/students/attendance/qr-scan
Authorization: Bearer {student_token}
Content-Type: application/json

{
  "qrCode": "valid-qr-code-here",
  "rollNo": "CS001"
}
```
Expected: 200 OK with attendance marked

#### 5. Submit Leave Request
```
POST /api/students/leave-request
Authorization: Bearer {student_token}
Content-Type: application/json

{
  "rollNo": "CS001",
  "reason": "Medical emergency",
  "startDate": "2024-03-25",
  "endDate": "2024-03-27"
}
```
Expected: 200 OK with LeaveRequestDTO

#### 6. Get Leave Requests
```
GET /api/students/leave-requests?rollNo=CS001
Authorization: Bearer {student_token}
```
Expected: 200 OK with List<LeaveRequestDTO>

#### 7. Get Notifications
```
GET /api/students/notifications
Authorization: Bearer {student_token}
```
Expected: 200 OK with List<NotificationDTO>

#### 8. Mark Notification as Read
```
PUT /api/students/notifications/1/read
Authorization: Bearer {student_token}
```
Expected: 200 OK

#### 9. Update Profile
```
PUT /api/students/profile
Authorization: Bearer {student_token}
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "phone": "9876543210"
}
```
Expected: 200 OK with updated StudentDTO

#### 10-15. Other Endpoints
- GET /api/students/schedule
- GET /api/students/leaderboard
- GET /api/students/certificate
- GET /api/students/classes
- GET /api/students/timetable
- GET /api/students/performance

---

### TEACHER ENDPOINTS (18)

#### 1. Get Assigned Students
```
GET /api/teachers/students
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with List<StudentDTO>

#### 2. Mark Attendance
```
POST /api/teachers/attendance/mark
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "rollNo": "CS001",
  "subjectId": 1,
  "date": "2024-03-22",
  "status": "PRESENT",
  "remarks": "Present"
}
```
Expected: 200 OK with AttendanceDTO

#### 3. Mark Bulk Attendance
```
POST /api/teachers/attendance/bulk
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "records": [
    {
      "rollNo": "CS001",
      "subjectId": 1,
      "date": "2024-03-22",
      "status": "PRESENT",
      "remarks": "Present"
    },
    {
      "rollNo": "CS002",
      "subjectId": 1,
      "date": "2024-03-22",
      "status": "ABSENT",
      "remarks": "Absent"
    }
  ]
}
```
Expected: 200 OK with success count

#### 4. Generate QR Code
```
POST /api/teachers/qrcode/generate
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "subjectId": 1,
  "expiryMinutes": 15
}
```
Expected: 200 OK with QRCodeDTO

#### 5. Get QR Code Details
```
GET /api/teachers/qrcode/1
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with QRCodeDTO

#### 6. Get Attendance Records
```
GET /api/teachers/attendance?subjectId=1&startDate=2024-03-01&endDate=2024-03-31
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with List<AttendanceDTO>

#### 7. Export Attendance Report
```
GET /api/teachers/attendance/export?subjectId=1&startDate=2024-03-01&endDate=2024-03-31&format=csv
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with CSV file

#### 8. Get Class Info
```
GET /api/teachers/classes/1
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with ClassDTO

#### 9. Update Class Info
```
PUT /api/teachers/classes/1
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "className": "Class 10-A",
  "totalStudents": 45
}
```
Expected: 200 OK

#### 10. Get Student Performance
```
GET /api/teachers/performance?subjectId=1
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with List<PerformanceDTO>

#### 11. Get Teacher Profile
```
GET /api/teachers/profile
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with TeacherDTO

#### 12. Update Teacher Profile
```
PUT /api/teachers/profile
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "phone": "9876543210"
}
```
Expected: 200 OK with updated TeacherDTO

#### 13. Get Assigned Subjects
```
GET /api/teachers/subjects
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with List<SubjectDTO>

#### 14. Get Leave Requests
```
GET /api/teachers/leave-requests
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with List<LeaveRequestDTO>

#### 15. Approve Leave Request
```
POST /api/teachers/leave-requests/1/approve
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "remarks": "Approved"
}
```
Expected: 200 OK

#### 16. Reject Leave Request
```
POST /api/teachers/leave-requests/1/reject
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "reason": "Invalid reason"
}
```
Expected: 200 OK

#### 17. Get Statistics
```
GET /api/teachers/statistics?subjectId=1
Authorization: Bearer {teacher_token}
```
Expected: 200 OK with StatisticsDTO

#### 18. Send Notifications
```
POST /api/teachers/notifications/send
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "message": "Class cancelled tomorrow",
  "recipientIds": [1, 2, 3]
}
```
Expected: 200 OK

---

### ADMIN ENDPOINTS (25)

#### 1. Get Pending Approvals
```
GET /api/admin/approvals/pending
Authorization: Bearer {admin_token}
```
Expected: 200 OK with List<UserDTO>

#### 2. Approve User
```
POST /api/admin/approvals/1/approve
Authorization: Bearer {admin_token}
```
Expected: 200 OK

#### 3. Reject User
```
POST /api/admin/approvals/1/reject
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "reason": "Invalid documents"
}
```
Expected: 200 OK

#### 4. Get All Users
```
GET /api/admin/users
Authorization: Bearer {admin_token}
```
Expected: 200 OK with List<UserDTO>

#### 5. Create User
```
POST /api/admin/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "username": "newuser",
  "email": "newuser@example.com",
  "password": "password123",
  "role": "STUDENT"
}
```
Expected: 200 OK

#### 6. Update User
```
PUT /api/admin/users/1
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "username": "updateduser",
  "email": "updated@example.com"
}
```
Expected: 200 OK

#### 7. Delete User
```
DELETE /api/admin/users/1
Authorization: Bearer {admin_token}
```
Expected: 200 OK

#### 8. Deactivate User
```
PUT /api/admin/users/1/deactivate
Authorization: Bearer {admin_token}
```
Expected: 200 OK

#### 9. Get All Teachers
```
GET /api/admin/teachers
Authorization: Bearer {admin_token}
```
Expected: 200 OK with List<TeacherDTO>

#### 10. Add Teacher
```
POST /api/admin/teachers
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "New Teacher",
  "email": "teacher@example.com",
  "department": "CSE",
  "phone": "9876543210",
  "qualification": "M.Tech",
  "experienceYears": 5
}
```
Expected: 200 OK

#### 11. Get All Students
```
GET /api/admin/students
Authorization: Bearer {admin_token}
```
Expected: 200 OK with List<StudentDTO>

#### 12. Add Student
```
POST /api/admin/students
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "rollNo": "CS001",
  "name": "New Student",
  "email": "student@example.com",
  "branch": "CSE",
  "batch": "2022",
  "semester": 4,
  "phone": "9876543210"
}
```
Expected: 200 OK

#### 13. Get All Subjects
```
GET /api/admin/subjects
Authorization: Bearer {admin_token}
```
Expected: 200 OK with List<SubjectDTO>

#### 14. Create Subject
```
POST /api/admin/subjects
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "subjectCode": "CS101",
  "subjectName": "Data Structures",
  "branch": "CSE",
  "semester": 4,
  "credits": 3
}
```
Expected: 200 OK

#### 15. Assign Teacher to Subject
```
POST /api/admin/subjects/1/assign-teacher
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "teacherId": 1
}
```
Expected: 200 OK

#### 16. Deactivate Subject
```
PUT /api/admin/subjects/1/deactivate
Authorization: Bearer {admin_token}
```
Expected: 200 OK

#### 17. Get All Classes
```
GET /api/admin/classes
Authorization: Bearer {admin_token}
```
Expected: 200 OK with List<ClassDTO>

#### 18. Create Class
```
POST /api/admin/classes
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "className": "Class 10-A",
  "teacherId": 1,
  "semester": 4,
  "branch": "CSE",
  "roomNumber": "A101"
}
```
Expected: 200 OK

#### 19. Enroll Students
```
POST /api/admin/classes/1/enroll
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "studentIds": ["CS001", "CS002", "CS003"]
}
```
Expected: 200 OK

#### 20. Get Statistics
```
GET /api/admin/statistics
Authorization: Bearer {admin_token}
```
Expected: 200 OK with StatisticsDTO

#### 21. Generate Reports
```
GET /api/admin/reports/generate?reportType=attendance&startDate=2024-03-01&endDate=2024-03-31&format=pdf
Authorization: Bearer {admin_token}
```
Expected: 200 OK with PDF file

#### 22. Get Attendance Policies
```
GET /api/admin/policies/attendance
Authorization: Bearer {admin_token}
```
Expected: 200 OK with policies

#### 23. Update Attendance Policies
```
PUT /api/admin/policies/attendance
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "minimumAttendance": 75,
  "warningThreshold": 60,
  "criticalThreshold": 50
}
```
Expected: 200 OK

#### 24. Get Leave Requests
```
GET /api/admin/leave-requests
Authorization: Bearer {admin_token}
```
Expected: 200 OK with List<LeaveRequestDTO>

#### 25. Approve Leave Request
```
POST /api/admin/leave-requests/1/approve
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "remarks": "Approved"
}
```
Expected: 200 OK

---

### PARENT ENDPOINTS (8)

#### 1. Get Children
```
GET /api/parents/children
Authorization: Bearer {parent_token}
```
Expected: 200 OK with List<StudentDTO>

#### 2. Get Child Attendance
```
GET /api/parents/children/CS001/attendance?startDate=2024-03-01&endDate=2024-03-31
Authorization: Bearer {parent_token}
```
Expected: 200 OK with List<AttendanceDTO>

#### 3. Get Child Notifications
```
GET /api/parents/children/CS001/notifications
Authorization: Bearer {parent_token}
```
Expected: 200 OK with List<NotificationDTO>

#### 4. Get Child Performance
```
GET /api/parents/children/CS001/performance
Authorization: Bearer {parent_token}
```
Expected: 200 OK with PerformanceDTO

#### 5. Get Child Timetable
```
GET /api/parents/children/CS001/timetable
Authorization: Bearer {parent_token}
```
Expected: 200 OK with List<TimetableDTO>

#### 6. Get Parent Profile
```
GET /api/parents/profile
Authorization: Bearer {parent_token}
```
Expected: 200 OK with ParentDTO

#### 7. Update Parent Profile
```
PUT /api/parents/profile
Authorization: Bearer {parent_token}
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "9876543210",
  "address": "New Address",
  "occupation": "Engineer"
}
```
Expected: 200 OK

#### 8. Get Parent Notifications
```
GET /api/parents/notifications
Authorization: Bearer {parent_token}
```
Expected: 200 OK with List<NotificationDTO>

---

## ERROR TESTING

### Test 401 Unauthorized
```
GET /api/students/profile
# No Authorization header
```
Expected: 401 Unauthorized

### Test 403 Forbidden
```
GET /api/admin/users
Authorization: Bearer {student_token}
# Student trying to access admin endpoint
```
Expected: 403 Forbidden

### Test 404 Not Found
```
GET /api/students/profile/999
Authorization: Bearer {student_token}
```
Expected: 404 Not Found

### Test 400 Bad Request
```
POST /api/students/leave-request
Authorization: Bearer {student_token}
Content-Type: application/json

{
  "rollNo": "CS001"
  # Missing required fields
}
```
Expected: 400 Bad Request

---

## TESTING CHECKLIST

### Authentication
- [ ] Register new user
- [ ] Login with credentials
- [ ] Verify token in response
- [ ] Use token in subsequent requests
- [ ] Test expired token
- [ ] Test invalid token

### Student Endpoints
- [ ] Get profile
- [ ] Update profile
- [ ] Get attendance
- [ ] Get statistics
- [ ] Scan QR code
- [ ] Submit leave request
- [ ] Get notifications
- [ ] Mark as read

### Teacher Endpoints
- [ ] Get students
- [ ] Mark attendance
- [ ] Mark bulk attendance
- [ ] Generate QR code
- [ ] Get attendance records
- [ ] Export report
- [ ] Get performance
- [ ] Approve/reject leave

### Admin Endpoints
- [ ] Get pending approvals
- [ ] Approve/reject users
- [ ] Manage users
- [ ] Manage teachers
- [ ] Manage students
- [ ] Manage classes
- [ ] Get statistics
- [ ] Generate reports

### Parent Endpoints
- [ ] Get children
- [ ] Get child attendance
- [ ] Get child performance
- [ ] Get notifications
- [ ] Update profile

### Error Handling
- [ ] Test 401 Unauthorized
- [ ] Test 403 Forbidden
- [ ] Test 404 Not Found
- [ ] Test 400 Bad Request
- [ ] Test 500 Server Error

---

## POSTMAN COLLECTION TEMPLATE

```json
{
  "info": {
    "name": "Attendance Tracker API",
    "description": "Complete API for Attendance Tracking System",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Authentication",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/register"
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/login"
          }
        }
      ]
    },
    {
      "name": "Student",
      "item": [
        {
          "name": "Get Profile",
          "request": {
            "method": "GET",
            "url": "{{base_url}}/api/students/profile",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ]
          }
        }
      ]
    }
  ]
}
```

---

## TROUBLESHOOTING

### Server Not Starting
```bash
# Check if port 8080 is in use
lsof -i :8080

# Kill process on port 8080
kill -9 <PID>

# Start server again
./run.sh
```

### Database Connection Error
```bash
# Check database configuration
cat backend/src/main/resources/application.properties

# Verify H2 database
# Default: jdbc:h2:mem:testdb
```

### Token Expired
```bash
# Get new token
POST /api/auth/login

# Update Authorization header with new token
```

### CORS Error
```bash
# Check SecurityConfig.java
# Verify allowed origins
# Add your frontend URL to allowed origins
```

---

## PERFORMANCE TESTING

### Load Testing
```bash
# Using Apache JMeter or similar tool
# Test 100 concurrent users
# Test 1000 requests per second
# Monitor response times
```

### Stress Testing
```bash
# Gradually increase load
# Monitor system behavior
# Identify breaking point
# Document results
```

---

## CONCLUSION

This quick test guide covers:
- ✅ All 66 endpoints
- ✅ All 4 roles
- ✅ Error scenarios
- ✅ Authentication flow
- ✅ Troubleshooting

**Estimated Testing Time**: 30-60 minutes  
**Expected Result**: All endpoints working correctly

---

**Ready to test?** Start with authentication flow and proceed role by role!

