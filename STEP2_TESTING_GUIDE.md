# 🧪 STEP 2: CORE FEATURES TESTING GUIDE

**Purpose**: Complete testing guide for all core features  
**Tools**: Postman, cURL, or any HTTP client  
**Base URL**: `http://localhost:8080`  
**Time to Complete**: 60-90 minutes

---

## SETUP

### 1. Start Backend Server
```bash
cd backend
./run.sh  # or run.bat on Windows
```

### 2. Get Authentication Token
```bash
POST /api/auth/login
{
  "email": "teacher@example.com",
  "password": "password123",
  "role": "TEACHER"
}
```

Save the token for subsequent requests.

---

## TESTING WORKFLOWS

### WORKFLOW 1: QR CODE SYSTEM

#### Test 1.1: Generate QR Code
```
POST /api/core/qrcode/generate
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "subjectId": 1,
  "expiryMinutes": 15
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "QR code generated successfully",
  "qrCode": {
    "qrId": 1,
    "code": "uuid-string",
    "subjectId": 1,
    "teacherId": 1,
    "createdAt": "2024-03-22T10:30:00",
    "expiresAt": "2024-03-22T10:45:00",
    "isActive": true,
    "scanCount": 0,
    "isValid": true
  }
}
```

**Verification**:
- ✓ QR code created
- ✓ Expiry time set correctly
- ✓ Active status is true
- ✓ Scan count is 0

---

#### Test 1.2: Validate QR Code
```
POST /api/core/qrcode/validate
Content-Type: application/json

{
  "code": "uuid-string-from-test-1.1"
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "isValid": true,
  "message": "QR code is valid",
  "payload": {
    "id": 1,
    "code": "uuid-string",
    "subjectId": 1,
    "teacherId": 1,
    "createdAt": "2024-03-22T10:30:00",
    "expiresAt": "2024-03-22T10:45:00",
    "isActive": true,
    "scanCount": 0,
    "isExpired": false
  }
}
```

**Verification**:
- ✓ QR code is valid
- ✓ Payload contains correct data
- ✓ Not expired

---

#### Test 1.3: Get QR Code Details
```
GET /api/core/qrcode/1
Authorization: Bearer {teacher_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "qrCode": {
    "qrId": 1,
    "code": "uuid-string",
    "subjectId": 1,
    "teacherId": 1,
    "createdAt": "2024-03-22T10:30:00",
    "expiresAt": "2024-03-22T10:45:00",
    "isActive": true,
    "scanCount": 0,
    "isValid": true
  }
}
```

**Verification**:
- ✓ QR code details retrieved
- ✓ All fields present

---

#### Test 1.4: Deactivate QR Code
```
POST /api/core/qrcode/1/deactivate
Authorization: Bearer {teacher_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "QR code deactivated successfully"
}
```

**Verification**:
- ✓ QR code deactivated
- ✓ Can no longer be used

---

### WORKFLOW 2: ATTENDANCE MARKING

#### Test 2.1: Mark Single Attendance
```
POST /api/core/attendance/mark
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "rollNo": "CS001",
  "subjectId": 1,
  "date": "2024-03-22",
  "status": "PRESENT",
  "remarks": "Present in class"
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Attendance marked successfully",
  "attendance": {
    "attendanceId": 1,
    "rollNo": "CS001",
    "subjectId": 1,
    "attendanceDate": "2024-03-22",
    "status": "PRESENT",
    "remarks": "Present in class",
    "markedBy": 1
  }
}
```

**Verification**:
- ✓ Attendance marked
- ✓ Status is PRESENT
- ✓ Date is correct

---

#### Test 2.2: Mark Bulk Attendance
```
POST /api/core/attendance/bulk-mark
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "subjectId": 1,
  "date": "2024-03-22",
  "records": [
    {
      "rollNo": "CS001",
      "status": "PRESENT",
      "remarks": "Present"
    },
    {
      "rollNo": "CS002",
      "status": "ABSENT",
      "remarks": "Absent"
    },
    {
      "rollNo": "CS003",
      "status": "LATE",
      "remarks": "Late"
    }
  ]
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Bulk attendance marked",
  "totalRecords": 3,
  "successCount": 3,
  "failedCount": 0
}
```

**Verification**:
- ✓ All records marked
- ✓ Success count matches total
- ✓ No failures

---

#### Test 2.3: Get Attendance Statistics
```
GET /api/core/attendance/statistics/CS001
Authorization: Bearer {student_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "statistics": {
    "totalClasses": 10,
    "present": 9,
    "absent": 1,
    "late": 0,
    "excused": 0,
    "attendancePercentage": 90.00,
    "status": "GOOD"
  }
}
```

**Verification**:
- ✓ Statistics calculated correctly
- ✓ Percentage is accurate
- ✓ Status is GOOD (>75%)

---

#### Test 2.4: Check Minimum Attendance
```
GET /api/core/attendance/check-minimum/CS001?minimumPercentage=75
Authorization: Bearer {student_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "meetsMinimum": true,
  "minimumRequired": 75
}
```

**Verification**:
- ✓ Meets minimum requirement
- ✓ Correct minimum value

---

### WORKFLOW 3: LEAVE REQUEST

#### Test 3.1: Submit Leave Request
```
POST /api/core/leave/submit
Authorization: Bearer {student_token}
Content-Type: application/json

{
  "rollNo": "CS001",
  "reason": "Medical emergency",
  "startDate": "2024-03-25",
  "endDate": "2024-03-27"
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Leave request submitted successfully",
  "leaveRequest": {
    "leaveId": 1,
    "rollNo": "CS001",
    "reason": "Medical emergency",
    "startDate": "2024-03-25",
    "endDate": "2024-03-27",
    "status": "PENDING",
    "remarks": null,
    "approvedBy": null
  }
}
```

**Verification**:
- ✓ Leave request created
- ✓ Status is PENDING
- ✓ Dates are correct

---

#### Test 3.2: Get Leave Balance
```
GET /api/core/leave/balance/CS001
Authorization: Bearer {student_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "leaveBalance": 7
}
```

**Verification**:
- ✓ Leave balance calculated
- ✓ Balance is positive

---

#### Test 3.3: Get Leave Statistics
```
GET /api/core/leave/statistics/CS001
Authorization: Bearer {student_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "statistics": {
    "pending": 1,
    "approved": 0,
    "rejected": 0,
    "balance": 7
  }
}
```

**Verification**:
- ✓ Statistics calculated
- ✓ Pending count is 1
- ✓ Balance is correct

---

#### Test 3.4: Approve Leave Request
```
POST /api/core/leave/1/approve
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "remarks": "Approved - medical certificate provided"
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Leave request approved successfully"
}
```

**Verification**:
- ✓ Leave approved
- ✓ Attendance marked as EXCUSED
- ✓ Notification sent

---

#### Test 3.5: Reject Leave Request
```
POST /api/core/leave/2/reject
Authorization: Bearer {teacher_token}
Content-Type: application/json

{
  "reason": "Insufficient documentation"
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Leave request rejected successfully"
}
```

**Verification**:
- ✓ Leave rejected
- ✓ Notification sent

---

### WORKFLOW 4: USER APPROVAL

#### Test 4.1: Get Pending Approvals
```
GET /api/core/approvals/pending
Authorization: Bearer {admin_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "pendingApprovals": [
    {
      "userId": 5,
      "username": "newstudent",
      "email": "student@example.com",
      "role": "STUDENT",
      "isApproved": false,
      "isActive": true
    }
  ],
  "count": 1
}
```

**Verification**:
- ✓ Pending users listed
- ✓ isApproved is false

---

#### Test 4.2: Get Approval Statistics
```
GET /api/core/approvals/statistics
Authorization: Bearer {admin_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "statistics": {
    "pending": 1,
    "approved": 10,
    "rejected": 0,
    "total": 11
  }
}
```

**Verification**:
- ✓ Statistics calculated
- ✓ Counts are accurate

---

#### Test 4.3: Approve User
```
POST /api/core/approvals/5/approve
Authorization: Bearer {admin_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "User approved successfully"
}
```

**Verification**:
- ✓ User approved
- ✓ Can now login
- ✓ Notification sent

---

#### Test 4.4: Reject User
```
POST /api/core/approvals/6/reject
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "reason": "Invalid documents"
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "User rejected successfully"
}
```

**Verification**:
- ✓ User rejected
- ✓ Account deactivated
- ✓ Notification sent

---

#### Test 4.5: Bulk Approve Users
```
POST /api/core/approvals/bulk-approve
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "userIds": [5, 6, 7]
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "message": "Users approved successfully",
  "approvedCount": 3
}
```

**Verification**:
- ✓ Multiple users approved
- ✓ Count is correct

---

### WORKFLOW 5: REPORT GENERATION

#### Test 5.1: Generate Class Attendance Report
```
GET /api/core/reports/class-attendance?subjectId=1&startDate=2024-03-01&endDate=2024-03-31
Authorization: Bearer {teacher_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "report": {
    "reportType": "Class Attendance Report",
    "subjectId": 1,
    "startDate": "2024-03-01",
    "endDate": "2024-03-31",
    "generatedAt": "2024-03-22",
    "totalRecords": 45,
    "studentReports": [
      {
        "rollNo": "CS001",
        "totalClasses": 20,
        "present": 18,
        "percentage": 90.0
      }
    ]
  }
}
```

**Verification**:
- ✓ Report generated
- ✓ Student data included
- ✓ Percentages calculated

---

#### Test 5.2: Generate Student Attendance Report
```
GET /api/core/reports/student-attendance?rollNo=CS001&startDate=2024-03-01&endDate=2024-03-31
Authorization: Bearer {student_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "report": {
    "reportType": "Student Attendance Report",
    "rollNo": "CS001",
    "studentName": "John Doe",
    "startDate": "2024-03-01",
    "endDate": "2024-03-31",
    "generatedAt": "2024-03-22",
    "statistics": {
      "totalClasses": 20,
      "present": 18,
      "absent": 2,
      "late": 0,
      "excused": 0,
      "percentage": 90.0,
      "status": "GOOD"
    },
    "detailedRecords": [
      {
        "date": "2024-03-01",
        "status": "PRESENT",
        "remarks": "Present"
      }
    ]
  }
}
```

**Verification**:
- ✓ Report generated
- ✓ Statistics included
- ✓ Detailed records included

---

#### Test 5.3: Generate System Statistics Report
```
GET /api/core/reports/system-statistics
Authorization: Bearer {admin_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "report": {
    "reportType": "System Statistics Report",
    "generatedAt": "2024-03-22",
    "statistics": {
      "totalStudents": 100,
      "totalAttendanceRecords": 2000,
      "averageAttendance": 82.5,
      "highAttendance": 75,
      "mediumAttendance": 20,
      "lowAttendance": 5
    }
  }
}
```

**Verification**:
- ✓ System statistics calculated
- ✓ All metrics included

---

#### Test 5.4: Generate Attendance Trend Report
```
GET /api/core/reports/attendance-trend?rollNo=CS001&months=6
Authorization: Bearer {student_token}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "report": {
    "reportType": "Attendance Trend Report",
    "rollNo": "CS001",
    "months": 6,
    "generatedAt": "2024-03-22",
    "monthlyTrend": {
      "2023-10": 15,
      "2023-11": 18,
      "2023-12": 16,
      "2024-01": 20,
      "2024-02": 19,
      "2024-03": 18
    }
  }
}
```

**Verification**:
- ✓ Trend data calculated
- ✓ Monthly breakdown included

---

## ERROR TESTING

### Test E1: Invalid QR Code
```
POST /api/core/qrcode/validate
{
  "code": "invalid-code"
}
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "isValid": false,
  "message": "QR code is invalid or expired"
}
```

---

### Test E2: Overlapping Leave Request
```
POST /api/core/leave/submit
{
  "rollNo": "CS001",
  "reason": "Vacation",
  "startDate": "2024-03-25",
  "endDate": "2024-03-27"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Leave already approved for this period"
}
```

---

### Test E3: Invalid Date Range
```
POST /api/core/leave/submit
{
  "rollNo": "CS001",
  "reason": "Vacation",
  "startDate": "2024-03-27",
  "endDate": "2024-03-25"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "End date cannot be before start date"
}
```

---

## TESTING CHECKLIST

### QR Code System
- [ ] Generate QR code
- [ ] Validate QR code
- [ ] Get QR details
- [ ] Deactivate QR code
- [ ] Test expired QR code
- [ ] Test invalid QR code

### Attendance Marking
- [ ] Mark single attendance
- [ ] Mark bulk attendance
- [ ] Get statistics
- [ ] Check minimum attendance
- [ ] Test duplicate marking
- [ ] Test status update

### Leave Request
- [ ] Submit leave request
- [ ] Get leave balance
- [ ] Get leave statistics
- [ ] Approve leave
- [ ] Reject leave
- [ ] Test overlapping leaves
- [ ] Test invalid dates

### User Approval
- [ ] Get pending approvals
- [ ] Get approval statistics
- [ ] Approve user
- [ ] Reject user
- [ ] Bulk approve users
- [ ] Test already approved user

### Report Generation
- [ ] Generate class report
- [ ] Generate student report
- [ ] Generate system report
- [ ] Generate trend report
- [ ] Export as CSV
- [ ] Export as JSON

---

## PERFORMANCE TESTING

### Load Testing
```bash
# Using Apache JMeter or similar
# Test 100 concurrent QR validations
# Test 50 concurrent attendance markings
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

This testing guide covers:
- ✅ All 5 core workflows
- ✅ All 22 endpoints
- ✅ Error scenarios
- ✅ Performance testing

**Estimated Testing Time**: 60-90 minutes  
**Expected Result**: All workflows working correctly

---

**Ready to test?** Start with QR Code System and proceed workflow by workflow!

