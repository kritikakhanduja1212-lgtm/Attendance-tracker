# Dashboard API Integration Guide

## Overview

This guide provides comprehensive documentation for the Dashboard API Integration system, which connects frontend dashboards to backend REST APIs with JWT authentication, role-based access control, and real-time notifications.

## Table of Contents

1. [Architecture](#architecture)
2. [API Client Setup](#api-client-setup)
3. [Authentication](#authentication)
4. [Dashboard Implementations](#dashboard-implementations)
5. [Error Handling](#error-handling)
6. [Caching Strategy](#caching-strategy)
7. [Offline Support](#offline-support)
8. [Real-time Notifications](#real-time-notifications)
9. [Security](#security)
10. [Troubleshooting](#troubleshooting)

## Architecture

### System Components

```
Frontend (Port 8000)
├── Student Dashboard
├── Teacher Dashboard
├── Admin Dashboard
├── Parent Dashboard
└── API Client Layer
    ├── HttpClient
    ├── ApiService
    ├── CacheManager
    ├── TokenManager
    ├── AccessControl
    └── DataIsolation

Backend API (Port 8080)
├── Authentication Endpoints
├── Student Endpoints
├── Teacher Endpoints
├── Admin Endpoints
└── Parent Endpoints

Database (H2 In-Memory)
├── Users
├── Students
├── Teachers
├── Attendance
└── Notifications
```

## API Client Setup

### 1. Initialize HTTP Client

```javascript
const httpClient = new HttpClient('http://localhost:8080/api');
const cacheManager = new CacheManager();
const tokenManager = new TokenManager();
const accessControl = new AccessControl(tokenManager);
const dataIsolation = new DataIsolation(tokenManager, accessControl);
```

### 2. Create Dashboard Instance

```javascript
// For Student
const studentDashboard = new StudentDashboard(
  httpClient,
  cacheManager,
  tokenManager,
  accessControl,
  dataIsolation
);

// For Teacher
const teacherDashboard = new TeacherDashboard(
  httpClient,
  cacheManager,
  tokenManager,
  accessControl,
  dataIsolation
);

// For Admin
const adminDashboard = new AdminDashboard(
  httpClient,
  cacheManager,
  tokenManager,
  accessControl,
  dataIsolation
);

// For Parent
const parentDashboard = new ParentDashboard(
  httpClient,
  cacheManager,
  tokenManager,
  accessControl,
  dataIsolation
);
```

### 3. Initialize Dashboard

```javascript
const result = await studentDashboard.initialize();
if (result.success) {
  console.log('Dashboard initialized successfully');
} else {
  console.error('Initialization failed:', result.error);
}
```

## Authentication

### Login Flow

```javascript
// 1. User submits credentials
const loginData = {
  username: 'student@example.com',
  password: 'password123',
  role: 'STUDENT'
};

// 2. Backend validates and returns JWT token
const response = await httpClient.post('/auth/login', loginData);

// 3. Store token and user info
tokenManager.setToken(
  response.token,
  response.user,
  response.expiresIn
);

// 4. Token is automatically included in subsequent requests
```

### Token Management

```javascript
// Check if token is valid
if (tokenManager.isTokenValid()) {
  // Make API requests
} else if (tokenManager.isTokenExpiringSoon()) {
  // Refresh token
  await refreshToken();
}

// Get token info
const info = tokenManager.getTokenInfo();
console.log(info);
// {
//   hasToken: true,
//   isValid: true,
//   isExpiringSoon: false,
//   timeUntilExpiry: 3500,
//   user: { id: 1, role: 'STUDENT', name: 'John' },
//   expiresAt: '2024-01-15T10:30:00Z'
// }
```

### Logout

```javascript
// Clear token and redirect to login
tokenManager.clear();
window.location.href = '/login-student.html';
```

## Dashboard Implementations

### Student Dashboard

```javascript
// Load profile
const profileResult = await studentDashboard.loadProfile();

// Load attendance records
const attendanceResult = await studentDashboard.loadAttendanceRecords(
  '2024-01-01',
  '2024-01-31'
);

// Filter by subject
const filtered = studentDashboard.filterAttendanceBySubject(
  attendanceResult.data,
  'Mathematics'
);

// Export as CSV
studentDashboard.exportAttendanceAsCSV(filtered);

// Download certificate
const certResult = await studentDashboard.downloadCertificate();
```

### Teacher Dashboard

```javascript
// Load assigned students
const studentsResult = await teacherDashboard.loadAssignedStudents();

// Mark individual attendance
const markResult = await teacherDashboard.markIndividualAttendance(
  '001',
  1,
  '2024-01-15',
  'PRESENT',
  'On time'
);

// Mark bulk attendance
const bulkResult = await teacherDashboard.markBulkAttendance(
  1,
  '2024-01-15',
  [
    { rollNo: '001', status: 'PRESENT' },
    { rollNo: '002', status: 'ABSENT' }
  ]
);

// Generate QR code
const qrResult = await teacherDashboard.generateQRCode(1, '2024-01-15');

// Export report
const reportResult = await teacherDashboard.exportAttendanceReport('csv');
```

### Admin Dashboard

```javascript
// Load pending approvals
const approvalsResult = await adminDashboard.loadPendingApprovals();

// Approve user
const approveResult = await adminDashboard.approveUser(userId);

// Reject user
const rejectResult = await adminDashboard.rejectUser(userId, 'Invalid documents');

// Manage subjects
const subjectsResult = await adminDashboard.loadSubjects();
const createResult = await adminDashboard.createSubject({
  code: 'CS101',
  name: 'Programming',
  branch: 'CSE'
});

// View statistics
const statsResult = await adminDashboard.loadStatistics();

// Update policies
const policiesResult = await adminDashboard.updateAttendancePolicies({
  minimumPercentage: 75,
  lateThreshold: 15
});
```

### Parent Dashboard

```javascript
// Load children
const childrenResult = await parentDashboard.loadChildren();

// Switch child
parentDashboard.switchChild(childId);

// Load child attendance
const attendanceResult = await parentDashboard.loadChildAttendance(childId);

// Load child performance
const performanceResult = await parentDashboard.loadChildPerformance(childId);
```

## Error Handling

### HTTP Error Codes

```javascript
// 400 - Validation Error
// Display field-specific error messages

// 401 - Unauthorized
// Redirect to login page

// 403 - Forbidden
// Display "Access denied" message

// 404 - Not Found
// Display "Resource not found" message

// 500 - Server Error
// Display error with retry option
```

### Retry Logic

```javascript
// Automatic retry with exponential backoff
// Max 3 retries for 5xx errors
// Delay: 1s, 2s, 4s

try {
  const result = await httpClient.get('/endpoint');
} catch (error) {
  if (error.type === 'UNAUTHORIZED') {
    // Redirect to login
  } else if (error.type === 'FORBIDDEN') {
    // Show permission denied
  } else if (error.type === 'SERVER_ERROR') {
    // Retry automatically
  }
}
```

## Caching Strategy

### Cache TTLs

- Student Profile: 5 minutes
- Attendance Statistics: 2 minutes
- Class Schedule: 10 minutes
- Subject List: 15 minutes
- User List: 10 minutes
- System Statistics: 1 minute

### Cache Invalidation

```javascript
// Invalidate specific cache entry
cacheManager.invalidate('student:profile');

// Invalidate by pattern
cacheManager.invalidatePattern('^student:');

// Clear all cache
cacheManager.clear();
```

## Offline Support

### Offline Manager

```javascript
const offlineManager = new OfflineManager();

// Queue request when offline
if (!navigator.onLine) {
  await offlineManager.queueRequest('POST', '/attendance/mark', data);
}

// Sync when online
window.addEventListener('online', () => {
  offlineManager.syncQueue();
});

// Cache data for offline access
await offlineManager.cacheData('student:profile', profileData);

// Retrieve cached data
const cached = await offlineManager.getCachedData('student:profile');
```

## Real-time Notifications

### Notification Manager

```javascript
const notificationManager = new NotificationManager();

// Connect to notification stream
notificationManager.connect(token);

// Listen for notifications
notificationManager.addListener(notification => {
  console.log('Received notification:', notification);
  notificationManager.showToast(notification);
});

// Show badge
notificationManager.showBadge(5); // 5 unread notifications

// Get status
const status = notificationManager.getStatus();
console.log(status);
// { isConnected: true, reconnectAttempts: 0, listenerCount: 1 }
```

## Security

### JWT Token Security

- Store token in secure localStorage
- Include token in Authorization header
- Validate token expiration before requests
- Clear token on logout
- Prevent token exposure in URLs

### Data Isolation

- Students can only access their own data
- Teachers can only access assigned students
- Admins can access all data
- Validate user role before displaying sections

### Input Validation

- Validate email format
- Validate date format
- Validate numeric ranges
- Escape HTML in user input
- Prevent SQL injection

### CORS and Headers

- Set correct CORS headers
- Include security headers
- Use HTTPS only
- Validate request origin

## Troubleshooting

### Common Issues

**Issue: 401 Unauthorized**
- Solution: Token expired or invalid. Re-login.

**Issue: 403 Forbidden**
- Solution: User doesn't have permission. Check role and permissions.

**Issue: 404 Not Found**
- Solution: Endpoint or resource doesn't exist. Check API documentation.

**Issue: 500 Server Error**
- Solution: Server error. Retry after a few seconds.

**Issue: Offline Mode Not Working**
- Solution: Check browser IndexedDB support. Enable offline manager.

**Issue: Notifications Not Received**
- Solution: Check notification manager connection. Verify SSE endpoint.

### Debug Mode

```javascript
// Enable debug logging
console.log(studentDashboard.getDashboardInfo());
console.log(httpClient.getTokenInfo());
console.log(cacheManager.getStats());
console.log(notificationManager.getStatus());
console.log(offlineManager.getStatus());
```

## API Endpoints Reference

### Authentication
- POST `/auth/login` - User login
- POST `/auth/register` - User registration
- POST `/auth/logout` - User logout
- POST `/auth/refresh-token` - Refresh JWT token

### Student
- GET `/students/profile` - Get student profile
- GET `/students/attendance` - Get attendance records
- GET `/students/attendance/statistics` - Get attendance statistics
- GET `/students/schedule` - Get class schedule
- GET `/students/certificate` - Download certificate
- GET `/students/notifications` - Get notifications
- PUT `/students/notifications/{id}/read` - Mark notification as read

### Teacher
- GET `/teachers/students` - Get assigned students
- POST `/teachers/attendance/mark` - Mark individual attendance
- POST `/teachers/attendance/bulk` - Mark bulk attendance
- POST `/teachers/qrcode/generate` - Generate QR code
- GET `/teachers/attendance` - Get attendance records
- GET `/teachers/attendance/export` - Export attendance report
- GET `/teachers/classes/{classId}` - Get class information
- PUT `/teachers/classes/{classId}` - Update class information
- GET `/teachers/performance` - Get student performance

### Admin
- GET `/admin/approvals/pending` - Get pending approvals
- POST `/admin/approvals/{userId}/approve` - Approve user
- POST `/admin/approvals/{userId}/reject` - Reject user
- GET `/admin/users` - Get all users
- PUT `/admin/users/{userId}/deactivate` - Deactivate user
- GET `/admin/subjects` - Get subjects
- POST `/admin/subjects` - Create subject
- POST `/admin/subjects/{subjectId}/assign-teacher` - Assign teacher
- GET `/admin/classes` - Get classes
- POST `/admin/classes` - Create class
- POST `/admin/classes/{classId}/enroll` - Enroll students
- GET `/admin/statistics` - Get system statistics
- GET `/admin/reports/generate` - Generate report
- GET `/admin/policies/attendance` - Get attendance policies
- PUT `/admin/policies/attendance` - Update attendance policies

### Parent
- GET `/parents/children` - Get linked children
- GET `/parents/children/{childId}/attendance` - Get child attendance
- GET `/parents/children/{childId}/notifications` - Get child notifications
- GET `/parents/children/{childId}/performance` - Get child performance

## Support

For issues or questions, refer to the troubleshooting section or contact the development team.
