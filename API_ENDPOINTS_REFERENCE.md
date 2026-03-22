# 📋 API ENDPOINTS REFERENCE - Complete List

**Total Endpoints**: 66  
**Base URL**: `http://localhost:8080`  
**Authentication**: JWT Bearer Token  
**Content-Type**: `application/json`

---

## AUTHENTICATION ENDPOINTS

### Public Endpoints (No Auth Required)

```
POST /api/auth/register
- Body: { username, email, password, role }
- Response: { userId, token, role }

POST /api/auth/login
- Body: { email, password, role }
- Response: { userId, token, role, isApproved }

GET /api/auth/profile
- Headers: Authorization: Bearer {token}
- Response: { userId, username, email, role, isApproved }
```

---

## STUDENT ENDPOINTS (15)

**Base Path**: `/api/students`  
**Required Role**: STUDENT (ADMIN can also access)

### Profile Management
```
GET /api/students/profile
- Get student profile
- Response: StudentDTO

PUT /api/students/profile
- Update student profile
- Body: StudentDTO
- Response: StudentDTO
```

### Attendance
```
GET /api/students/attendance
- Get attendance records
- Query: rollNo, startDate, endDate
- Response: List<AttendanceDTO>

GET /api/students/attendance/statistics
- Get attendance statistics
- Query: rollNo
- Response: AttendanceStatisticsDTO

POST /api/students/attendance/qr-scan
- Mark attendance via QR code
- Body: { qrCode, rollNo }
- Response: { success, message, attendance }
```

### Leave Requests
```
POST /api/students/leave-request
- Submit leave request
- Body: { rollNo, reason, startDate, endDate }
- Response: LeaveRequestDTO

GET /api/students/leave-requests
- Get leave request history
- Query: rollNo
- Response: List<LeaveRequestDTO>
```

### Notifications
```
GET /api/students/notifications
- Get all notifications
- Response: List<NotificationDTO>

PUT /api/students/notifications/{id}/read
- Mark notification as read
- Response: 200 OK
```

### Additional Features
```
GET /api/students/schedule
- Get class schedule
- Response: List<ClassScheduleDTO>

GET /api/students/leaderboard
- Get attendance leaderboard
- Response: List<LeaderboardEntryDTO>

GET /api/students/certificate
- Download attendance certificate
- Response: PDF file

GET /api/students/classes
- Get enrolled classes
- Response: List<ClassDTO>

GET /api/students/timetable
- Get timetable
- Response: List<TimetableDTO>

GET /api/students/performance
- Get performance metrics
- Response: PerformanceDTO
```

---

## TEACHER ENDPOINTS (18)

**Base Path**: `/api/teachers`  
**Required Role**: TEACHER (ADMIN can also access)

### Student Management
```
GET /api/teachers/students
- Get assigned students
- Response: List<StudentDTO>
```

### Attendance Marking
```
POST /api/teachers/attendance/mark
- Mark single attendance
- Body: { rollNo, subjectId, date, status, remarks }
- Response: AttendanceDTO

POST /api/teachers/attendance/bulk
- Mark bulk attendance
- Body: { records: [{ rollNo, subjectId, date, status, remarks }] }
- Response: { success, totalRecords, successCount, failedCount }
```

### QR Code Management
```
POST /api/teachers/qrcode/generate
- Generate QR code
- Body: { subjectId, expiryMinutes }
- Response: QRCodeDTO

GET /api/teachers/qrcode/{id}
- Get QR code details
- Response: QRCodeDTO
```

### Attendance Records
```
GET /api/teachers/attendance
- Get attendance records
- Query: subjectId, startDate, endDate
- Response: List<AttendanceDTO>

GET /api/teachers/attendance/export
- Export attendance report
- Query: subjectId, startDate, endDate, format (csv/pdf/excel)
- Response: Report file
```

### Class Management
```
GET /api/teachers/classes/{id}
- Get class information
- Response: ClassDTO

PUT /api/teachers/classes/{id}
- Update class information
- Body: ClassDTO
- Response: { success, message }
```

### Performance & Statistics
```
GET /api/teachers/performance
- Get student performance
- Query: subjectId
- Response: List<PerformanceDTO>

GET /api/teachers/statistics
- Get class statistics
- Query: subjectId
- Response: StatisticsDTO
```

### Profile Management
```
GET /api/teachers/profile
- Get teacher profile
- Response: TeacherDTO

PUT /api/teachers/profile
- Update teacher profile
- Body: TeacherDTO
- Response: TeacherDTO

GET /api/teachers/subjects
- Get assigned subjects
- Response: List<SubjectDTO>
```

### Leave Request Management
```
GET /api/teachers/leave-requests
- Get leave requests
- Response: List<LeaveRequestDTO>

POST /api/teachers/leave-requests/{id}/approve
- Approve leave request
- Body: { remarks }
- Response: { success, message }

POST /api/teachers/leave-requests/{id}/reject
- Reject leave request
- Body: { reason }
- Response: { success, message }
```

### Notifications
```
POST /api/teachers/notifications/send
- Send notifications
- Body: { message, recipientIds }
- Response: { success, message, recipientCount }
```

---

## ADMIN ENDPOINTS (25)

**Base Path**: `/api/admin`  
**Required Role**: ADMIN

### User Approvals
```
GET /api/admin/approvals/pending
- Get pending user approvals
- Response: List<UserDTO>

POST /api/admin/approvals/{id}/approve
- Approve user
- Response: { success, message }

POST /api/admin/approvals/{id}/reject
- Reject user
- Body: { reason }
- Response: { success, message }
```

### User Management
```
GET /api/admin/users
- Get all users
- Response: List<UserDTO>

POST /api/admin/users
- Create user
- Body: { username, email, password, role }
- Response: { success, message, userId }

PUT /api/admin/users/{id}
- Update user
- Body: UserDTO
- Response: { success, message }

DELETE /api/admin/users/{id}
- Delete user
- Response: { success, message }

PUT /api/admin/users/{id}/deactivate
- Deactivate user
- Response: { success, message }
```

### Teacher Management
```
GET /api/admin/teachers
- Get all teachers
- Response: List<TeacherDTO>

POST /api/admin/teachers
- Add teacher
- Body: TeacherDTO
- Response: TeacherDTO
```

### Student Management
```
GET /api/admin/students
- Get all students
- Response: List<StudentDTO>

POST /api/admin/students
- Add student
- Body: StudentDTO
- Response: StudentDTO
```

### Subject Management
```
GET /api/admin/subjects
- Get all subjects
- Response: List<SubjectDTO>

POST /api/admin/subjects
- Create subject
- Body: SubjectDTO
- Response: { success, message, subjectId }

POST /api/admin/subjects/{id}/assign-teacher
- Assign teacher to subject
- Body: { teacherId }
- Response: { success, message }

PUT /api/admin/subjects/{id}/deactivate
- Deactivate subject
- Response: { success, message }
```

### Class Management
```
GET /api/admin/classes
- Get all classes
- Response: List<ClassDTO>

POST /api/admin/classes
- Create class
- Body: ClassDTO
- Response: { success, message, classId }

POST /api/admin/classes/{id}/enroll
- Enroll students in class
- Body: { studentIds }
- Response: { success, message, enrolledCount }
```

### Statistics & Reports
```
GET /api/admin/statistics
- Get system statistics
- Response: { totalUsers, totalStudents, totalTeachers, pendingApprovals, ... }

GET /api/admin/reports/generate
- Generate reports
- Query: reportType, startDate, endDate, format
- Response: Report file
```

### Policies & Configuration
```
GET /api/admin/policies/attendance
- Get attendance policies
- Response: { minimumAttendance, warningThreshold, ... }

PUT /api/admin/policies/attendance
- Update attendance policies
- Body: { minimumAttendance, warningThreshold, ... }
- Response: { success, message }
```

### Leave Request Management
```
GET /api/admin/leave-requests
- Get all leave requests
- Response: List<LeaveRequestDTO>

POST /api/admin/leave-requests/{id}/approve
- Approve leave request
- Body: { remarks }
- Response: { success, message }
```

---

## PARENT ENDPOINTS (8)

**Base Path**: `/api/parents`  
**Required Role**: PARENT (ADMIN can also access)

### Child Management
```
GET /api/parents/children
- Get children list
- Response: List<StudentDTO>

GET /api/parents/children/{id}/attendance
- Get child attendance
- Query: startDate (optional), endDate (optional)
- Response: List<AttendanceDTO>

GET /api/parents/children/{id}/notifications
- Get child notifications
- Response: List<NotificationDTO>

GET /api/parents/children/{id}/performance
- Get child performance
- Response: PerformanceDTO

GET /api/parents/children/{id}/timetable
- Get child timetable
- Response: List<TimetableDTO>
```

### Profile Management
```
GET /api/parents/profile
- Get parent profile
- Response: ParentDTO

PUT /api/parents/profile
- Update parent profile
- Body: { name, phone, address, occupation }
- Response: { success, message }
```

### Notifications
```
GET /api/parents/notifications
- Get parent notifications
- Response: List<NotificationDTO>
```

---

## ERROR RESPONSES

### Standard Error Format
```json
{
  "success": false,
  "message": "Error description",
  "errorCode": "ERROR_CODE",
  "timestamp": "2024-03-22T10:30:00Z"
}
```

### Common HTTP Status Codes
- `200 OK` - Request successful
- `201 Created` - Resource created
- `400 Bad Request` - Invalid request
- `401 Unauthorized` - Missing/invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## AUTHENTICATION HEADER

All protected endpoints require:
```
Authorization: Bearer {jwt_token}
```

Example:
```
GET /api/students/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## QUERY PARAMETERS

### Common Query Parameters
- `startDate` - Start date (YYYY-MM-DD)
- `endDate` - End date (YYYY-MM-DD)
- `rollNo` - Student roll number
- `subjectId` - Subject ID
- `format` - Export format (csv, pdf, excel)
- `page` - Page number (for pagination)
- `limit` - Records per page (for pagination)

---

## REQUEST BODY EXAMPLES

### Student Login
```json
{
  "email": "student@example.com",
  "password": "password123",
  "role": "STUDENT"
}
```

### Mark Attendance
```json
{
  "rollNo": "CS001",
  "subjectId": 1,
  "date": "2024-03-22",
  "status": "PRESENT",
  "remarks": "Present"
}
```

### Generate QR Code
```json
{
  "subjectId": 1,
  "expiryMinutes": 15
}
```

### Submit Leave Request
```json
{
  "rollNo": "CS001",
  "reason": "Medical emergency",
  "startDate": "2024-03-25",
  "endDate": "2024-03-27"
}
```

---

## RESPONSE EXAMPLES

### Successful Response
```json
{
  "success": true,
  "data": {
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "STUDENT"
  },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Invalid credentials",
  "errorCode": "AUTH_FAILED",
  "timestamp": "2024-03-22T10:30:00Z"
}
```

---

## TESTING WITH POSTMAN

### Import Collection
1. Create new Postman collection
2. Add all 66 endpoints
3. Set base URL: `http://localhost:8080`
4. Add Authorization header with JWT token
5. Test each endpoint with sample data

### Environment Variables
```
{
  "base_url": "http://localhost:8080",
  "token": "your_jwt_token_here",
  "student_roll_no": "CS001",
  "teacher_id": "1",
  "admin_id": "1"
}
```

---

## RATE LIMITING

- No rate limiting currently implemented
- Recommended: 100 requests per minute per user

---

## PAGINATION

Endpoints supporting pagination:
- `GET /api/admin/users`
- `GET /api/admin/teachers`
- `GET /api/admin/students`
- `GET /api/admin/classes`

Query parameters:
- `page` - Page number (0-indexed)
- `limit` - Records per page (default: 10, max: 100)

---

## SORTING

Endpoints supporting sorting:
- `GET /api/admin/users?sort=name,asc`
- `GET /api/admin/teachers?sort=department,desc`
- `GET /api/admin/students?sort=attendance_percentage,desc`

---

## FILTERING

Endpoints supporting filtering:
- `GET /api/admin/users?role=STUDENT`
- `GET /api/admin/teachers?department=CSE`
- `GET /api/admin/students?branch=CSE&batch=2022`

---

## NEXT STEPS

1. **Test all endpoints** with Postman
2. **Verify role-based access** control
3. **Test error scenarios**
4. **Implement frontend integration**
5. **Add real-time notifications**
6. **Implement offline support**

---

## SUPPORT

For issues or questions:
1. Check error response message
2. Verify JWT token validity
3. Check user role permissions
4. Review request body format
5. Check database connectivity

