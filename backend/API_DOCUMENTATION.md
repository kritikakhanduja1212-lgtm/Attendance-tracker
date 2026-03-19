# Attendance Management System - API Documentation

## Base URL
```
http://localhost:8080/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Authentication Endpoints

### 1. Register User
**POST** `/auth/register`

Register a new user (student, teacher, or parent). Registration requires admin approval.

**Request Body:**
```json
{
  "username": "student123",
  "email": "student@banasthali.edu",
  "password": "password123",
  "role": "STUDENT",
  "rollNo": "ABMCA101",
  "name": "John Doe",
  "branch": "MCA",
  "batch": "2024",
  "semester": 1,
  "phone": "9876543210"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful. Awaiting admin approval.",
  "token": null,
  "user": {
    "userId": 1,
    "username": "student123",
    "email": "student@banasthali.edu",
    "role": "STUDENT",
    "isApproved": false
  }
}
```

### 2. Login
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "username": "student123",
  "password": "password123",
  "role": "STUDENT"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "userId": 1,
    "username": "student123",
    "email": "student@banasthali.edu",
    "role": "STUDENT",
    "isApproved": true
  }
}
```

### 3. Logout
**POST** `/auth/logout`

Logout current user (invalidate token on client side).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Student Endpoints

### 1. Get Student Profile
**GET** `/student/profile`

Get current student's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "rollNo": "ABMCA101",
  "name": "John Doe",
  "branch": "MCA",
  "batch": "2024",
  "semester": 1,
  "email": "student@banasthali.edu",
  "phone": "9876543210",
  "attendancePercentage": 85.50,
  "totalClasses": 40,
  "classesAttended": 34
}
```

### 2. Get Attendance Records
**GET** `/student/attendance?startDate=2024-01-01&endDate=2024-01-31`

Get student's attendance records for a date range.

**Query Parameters:**
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)

**Response:**
```json
{
  "rollNo": "ABMCA101",
  "records": [
    {
      "date": "2024-01-15",
      "subject": "Data Structures",
      "status": "PRESENT"
    },
    {
      "date": "2024-01-16",
      "subject": "Algorithms",
      "status": "ABSENT"
    }
  ],
  "summary": {
    "totalClasses": 40,
    "present": 34,
    "absent": 4,
    "late": 2,
    "percentage": 85.00
  }
}
```

### 3. Get Attendance Statistics
**GET** `/student/statistics`

Get detailed attendance statistics.

**Response:**
```json
{
  "overall": {
    "percentage": 85.50,
    "totalClasses": 40,
    "present": 34,
    "absent": 4,
    "late": 2
  },
  "subjectWise": [
    {
      "subjectName": "Data Structures",
      "percentage": 90.00,
      "present": 18,
      "total": 20
    }
  ],
  "monthlyTrend": [
    {
      "month": "January",
      "percentage": 88.00
    }
  ]
}
```

---

## Attendance Endpoints

### 1. Mark Attendance
**POST** `/attendance/mark`

Mark attendance for a student (Teacher/Admin only).

**Request Body:**
```json
{
  "rollNo": "ABMCA101",
  "subjectId": 1,
  "date": "2024-01-18",
  "status": "PRESENT",
  "remarks": "On time"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Attendance marked successfully",
  "attendanceId": 123
}
```

### 2. Bulk Mark Attendance
**POST** `/attendance/bulk`

Mark attendance for multiple students at once.

**Request Body:**
```json
{
  "subjectId": 1,
  "date": "2024-01-18",
  "records": [
    {
      "rollNo": "ABMCA101",
      "status": "PRESENT"
    },
    {
      "rollNo": "ABMCA102",
      "status": "ABSENT"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Bulk attendance marked successfully",
  "processed": 2,
  "failed": 0
}
```

### 3. Get Attendance by Date
**GET** `/attendance/date/2024-01-18`

Get all attendance records for a specific date.

**Response:**
```json
{
  "date": "2024-01-18",
  "records": [
    {
      "rollNo": "ABMCA101",
      "studentName": "John Doe",
      "status": "PRESENT",
      "subject": "Data Structures"
    }
  ]
}
```

---

## Admin Endpoints

### 1. Get Pending Approvals
**GET** `/admin/pending-approvals`

Get list of users awaiting approval.

**Response:**
```json
{
  "pending": [
    {
      "userId": 5,
      "username": "newstudent",
      "email": "new@banasthali.edu",
      "role": "STUDENT",
      "requestedAt": "2024-01-18T10:30:00"
    }
  ]
}
```

### 2. Approve User
**PUT** `/admin/approve/{userId}`

Approve a pending user registration.

**Response:**
```json
{
  "success": true,
  "message": "User approved successfully"
}
```

### 3. Reject User
**PUT** `/admin/reject/{userId}`

Reject a pending user registration.

**Request Body:**
```json
{
  "reason": "Invalid credentials"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registration rejected"
}
```

### 4. Generate Reports
**GET** `/admin/reports?type=attendance&startDate=2024-01-01&endDate=2024-01-31`

Generate various reports.

**Query Parameters:**
- `type`: Report type (attendance, student, subject)
- `startDate`: Start date
- `endDate`: End date
- `format`: Response format (json, pdf, excel)

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "username",
      "message": "Username already exists"
    }
  ]
}
```

### Common HTTP Status Codes
- `200 OK`: Success
- `201 Created`: Resource created
- `400 Bad Request`: Invalid input
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student123",
    "email": "student@banasthali.edu",
    "password": "password123",
    "role": "STUDENT",
    "rollNo": "ABMCA101",
    "name": "John Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student123",
    "password": "password123",
    "role": "STUDENT"
  }'
```

### Get Profile (with token)
```bash
curl -X GET http://localhost:8080/api/student/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```
