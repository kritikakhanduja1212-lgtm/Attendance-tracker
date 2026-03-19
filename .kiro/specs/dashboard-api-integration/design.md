# Dashboard API Integration - Design Document

## 1. Architecture Overview

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Dashboards                       │
│  (Student, Teacher, Admin, Parent HTML/CSS/JavaScript)      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              API Client Layer (JavaScript)                   │
│  - HTTP Client with JWT token management                    │
│  - Request/Response interceptors                            │
│  - Error handling and retry logic                           │
│  - Caching layer                                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼ HTTP/REST
┌─────────────────────────────────────────────────────────────┐
│         Spring Boot REST API (Backend)                       │
│         http://localhost:8080/api                           │
│  - Authentication endpoints                                 │
│  - Student endpoints                                        │
│  - Teacher endpoints                                        │
│  - Admin endpoints                                          │
│  - Parent endpoints                                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Database (H2/PostgreSQL)                        │
│  - Users, Students, Teachers, Parents                       │
│  - Subjects, Classes, Attendance                            │
│  - Notifications, Approval Queue                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. API Client Implementation

### 2.1 HTTP Client Module

**File:** `api/HttpClient.js`

**Responsibilities:**
- Make HTTP requests to backend API
- Manage JWT token in request headers
- Handle response parsing and error handling
- Implement retry logic with exponential backoff
- Log API calls for debugging

**Key Methods:**
```javascript
class HttpClient {
  constructor(baseURL = 'http://localhost:8080/api')
  
  // Core methods
  async get(endpoint, options = {})
  async post(endpoint, data, options = {})
  async put(endpoint, data, options = {})
  async delete(endpoint, options = {})
  
  // Token management
  setToken(token)
  getToken()
  clearToken()
  
  // Interceptors
  addRequestInterceptor(callback)
  addResponseInterceptor(callback)
  
  // Retry logic
  async retryRequest(config, maxRetries = 3)
}
```

**Error Handling:**
- 400: Validation errors - display field-specific messages
- 401: Unauthorized - redirect to login
- 403: Forbidden - display permission denied message
- 404: Not found - display resource not found message
- 500: Server error - display generic error with retry option

---

### 2.2 API Service Layer

**File:** `api/ApiService.js`

**Responsibilities:**
- Provide high-level API methods for each dashboard feature
- Handle data transformation and validation
- Implement caching logic
- Manage API endpoints

**Service Classes:**

#### StudentApiService
```javascript
class StudentApiService {
  async getProfile()
  async getAttendanceRecords(startDate, endDate)
  async getAttendanceStatistics()
  async getClassSchedule()
  async getCertificate()
  async getNotifications()
  async markNotificationAsRead(notificationId)
}
```

#### TeacherApiService
```javascript
class TeacherApiService {
  async getAssignedStudents(filters)
  async markAttendance(rollNo, subjectId, date, status, remarks)
  async markBulkAttendance(subjectId, date, records)
  async generateQRCode(subjectId, date)
  async getAttendanceRecords(filters)
  async exportAttendanceReport(format, filters)
  async getClassInformation(classId)
  async updateClassInformation(classId, data)
  async getStudentPerformance(filters)
}
```

#### AdminApiService
```javascript
class AdminApiService {
  async getPendingApprovals()
  async approveUser(userId)
  async rejectUser(userId, reason)
  async getAllUsers(filters)
  async deactivateUser(userId)
  async getSubjects(filters)
  async createSubject(data)
  async assignTeacherToSubject(subjectId, teacherId)
  async deactivateSubject(subjectId)
  async getClasses(filters)
  async createClass(data)
  async enrollStudents(classId, studentIds)
  async getStatistics()
  async generateReport(type, filters, format)
  async getAttendancePolicies()
  async updateAttendancePolicies(policies)
}
```

#### ParentApiService
```javascript
class ParentApiService {
  async getStudentAttendance(studentId, filters)
  async getStudentStatistics(studentId)
}
```

---

### 2.3 Caching Layer

**File:** `api/CacheManager.js`

**Responsibilities:**
- Cache API responses with TTL
- Invalidate cache on data updates
- Provide cache statistics

**Cache Configuration:**
```javascript
const CACHE_CONFIG = {
  'student:profile': { ttl: 5 * 60 * 1000 },           // 5 minutes
  'student:attendance': { ttl: 2 * 60 * 1000 },        // 2 minutes
  'student:statistics': { ttl: 2 * 60 * 1000 },        // 2 minutes
  'student:schedule': { ttl: 10 * 60 * 1000 },         // 10 minutes
  'teacher:students': { ttl: 5 * 60 * 1000 },          // 5 minutes
  'admin:users': { ttl: 3 * 60 * 1000 },               // 3 minutes
  'admin:subjects': { ttl: 10 * 60 * 1000 },           // 10 minutes
  'admin:statistics': { ttl: 30 * 1000 }                // 30 seconds
};
```

**Key Methods:**
```javascript
class CacheManager {
  set(key, value, ttl)
  get(key)
  invalidate(key)
  invalidatePattern(pattern)
  clear()
  getStats()
}
```

---

## 3. Frontend Dashboard Components

### 3.1 Student Dashboard

**File:** `dashboard-student.html` with `js/dashboards/StudentDashboard.js`

**Components:**
1. **Profile Section**
   - Display student info from `/student/profile`
   - Show name, roll number, branch, semester, email, phone
   - Edit profile button (if allowed)

2. **Attendance Records Section**
   - Table with date, subject, status columns
   - Date range filter
   - Subject filter
   - Export to CSV button
   - Pagination (20 items per page)

3. **Attendance Statistics Section**
   - Overall percentage display with color coding
   - Subject-wise breakdown table
   - Monthly trend line chart
   - Warning if below 75%

4. **Class Schedule Section**
   - Week view and day view toggle
   - Display classes by day and time
   - Highlight today's classes
   - Show "Class in Progress" badge

5. **Certificate Download Section**
   - Download button
   - Show availability status
   - Display certificate preview

6. **Notifications Section**
   - Notification list with timestamps
   - Mark as read functionality
   - Filter by type
   - Unread count badge

---

### 3.2 Teacher Dashboard

**File:** `dashboard-teacher.html` with `js/dashboards/TeacherDashboard.js`

**Components:**
1. **Assigned Students Section**
   - Table with roll number, name, branch, semester, email
   - Search by name/roll number
   - Sortable columns
   - Click to view student attendance history

2. **Mark Attendance Section**
   - Individual marking form
   - Bulk marking interface with checkboxes
   - Date picker
   - Status selection (PRESENT, ABSENT, LATE)
   - Remarks field
   - Success/error feedback

3. **QR Code Generation Section**
   - Generate QR code button
   - Display QR code image
   - Show validity period countdown
   - Regenerate button

4. **Attendance Records Section**
   - Table with student, date, status, remarks
   - Filter by subject and date range
   - Filter by status
   - Edit record functionality
   - Confirmation dialog for edits

5. **Export Reports Section**
   - Report format selection (CSV, Excel, PDF)
   - Date range filter
   - Subject selection
   - Progress bar during export
   - Download link when ready

6. **Class Information Section**
   - Display class details
   - Edit class information form
   - Update button with confirmation
   - Validation for schedule conflicts

7. **Student Performance Section**
   - Table with attendance %, participation score, assignment completion
   - Sortable columns
   - Highlight low attendance
   - Click to view detailed history

---

### 3.3 Admin Dashboard

**File:** `dashboard-admin.html` with `js/dashboards/AdminDashboard.js`

**Components:**
1. **Pending Approvals Section**
   - Table with username, email, role, registration date
   - Approve button
   - Reject button with reason form
   - Bulk approve/reject
   - Pending count badge

2. **User Management Section**
   - Table with username, email, role, approval status, account status
   - Filter by role
   - Filter by approval status
   - Click to view/edit user details
   - Deactivate user button
   - Total count by role

3. **Subject Management Section**
   - Table with code, name, branch, semester, credits, teacher
   - Add subject form
   - Assign teacher dropdown
   - Deactivate subject button
   - Prevent deletion if attendance records exist

4. **Class Management Section**
   - Table with name, branch, semester, student count
   - Add class form
   - Enroll students interface
   - CSV bulk enrollment
   - Validation for conflicts

5. **System Statistics Section**
   - Cards showing total users by role
   - Total classes, subjects, attendance records
   - Average attendance percentage
   - Pending approvals count
   - System health metrics
   - Auto-refresh every 30 seconds

6. **Report Generation Section**
   - Report type selection
   - Date range filter
   - Additional filters based on type
   - Format selection (JSON, CSV, Excel, PDF)
   - Progress bar
   - Download link when ready

7. **Attendance Policy Management Section**
   - Editable fields for policies
   - Minimum attendance percentage
   - Late marking threshold
   - Absence notification threshold
   - Update button with confirmation
   - Policy change history

---

### 3.4 Parent Dashboard

**File:** `dashboard-parent.html` with `js/dashboards/ParentDashboard.js`

**Components:**
1. **Student Selection**
   - Dropdown to select child (if multiple linked)
   - Display selected student info

2. **Attendance View**
   - Table with date, subject, status
   - Attendance percentage display
   - Trend chart
   - Warning if below 75%

3. **Notifications**
   - Low attendance alerts
   - System notifications

---

## 4. Data Models and Structures

### 4.1 API Response Models

#### Student Profile Response
```javascript
{
  rollNo: string,
  name: string,
  branch: string,
  batch: string,
  semester: number,
  email: string,
  phone: string,
  attendancePercentage: number,
  totalClasses: number,
  classesAttended: number
}
```

#### Attendance Record Response
```javascript
{
  attendanceId: number,
  date: string (YYYY-MM-DD),
  subject: string,
  status: 'PRESENT' | 'ABSENT' | 'LATE',
  remarks: string
}
```

#### Attendance Statistics Response
```javascript
{
  overall: {
    percentage: number,
    totalClasses: number,
    present: number,
    absent: number,
    late: number
  },
  subjectWise: [
    {
      subjectName: string,
      percentage: number,
      present: number,
      total: number
    }
  ],
  monthlyTrend: [
    {
      month: string,
      percentage: number
    }
  ]
}
```

#### User Response
```javascript
{
  userId: number,
  username: string,
  email: string,
  role: 'ADMIN' | 'STUDENT' | 'TEACHER' | 'PARENT',
  isApproved: boolean,
  isActive: boolean,
  createdAt: string (ISO 8601)
}
```

#### Error Response
```javascript
{
  success: false,
  message: string,
  errors: [
    {
      field: string,
      message: string
    }
  ]
}
```

---

## 5. Security Implementation

### 5.1 JWT Token Management

**File:** `auth/TokenManager.js`

**Responsibilities:**
- Store JWT token securely
- Include token in all API requests
- Handle token expiration
- Refresh token when needed

**Implementation:**
```javascript
class TokenManager {
  // Store in httpOnly cookie (preferred) or secure localStorage
  setToken(token, expiresIn)
  getToken()
  isTokenExpired()
  refreshToken()
  clearToken()
  
  // Add to request headers
  getAuthHeader()
}
```

### 5.2 Authorization and Access Control

**File:** `auth/AccessControl.js`

**Responsibilities:**
- Validate user role before displaying dashboard sections
- Prevent unauthorized API calls
- Implement role-based access control

**Implementation:**
```javascript
class AccessControl {
  canAccessStudentDashboard(userRole)
  canAccessTeacherDashboard(userRole)
  canAccessAdminDashboard(userRole)
  canAccessParentDashboard(userRole)
  
  canMarkAttendance(userRole)
  canApproveUsers(userRole)
  canManageSubjects(userRole)
  
  // Check specific permissions
  hasPermission(userRole, action)
}
```

### 5.3 Data Isolation

**File:** `auth/DataIsolation.js`

**Responsibilities:**
- Ensure users only access their own data
- Validate data ownership before display
- Log unauthorized access attempts

**Implementation:**
```javascript
class DataIsolation {
  validateStudentDataAccess(userId, studentId)
  validateTeacherDataAccess(userId, classId)
  validateAdminDataAccess(userId)
  
  // Filter data based on user role
  filterDataByRole(data, userRole, userId)
}
```

---

## 6. Error Handling Strategy

### 6.1 Error Types and Handling

| HTTP Status | Error Type | User Message | Action |
|-------------|-----------|--------------|--------|
| 400 | Validation Error | Display field-specific errors | Highlight invalid fields |
| 401 | Unauthorized | "Session expired, please login again" | Redirect to login |
| 403 | Forbidden | "You do not have permission to access this resource" | Show access denied page |
| 404 | Not Found | "Resource not found" | Show 404 page |
| 500 | Server Error | "Server error occurred, please try again later" | Show retry button |
| Network | Connection Error | "Connection failed, please check your internet" | Show offline indicator |

### 6.2 Retry Logic

**File:** `api/RetryManager.js`

**Strategy:**
- Exponential backoff: 1s, 2s, 4s
- Maximum 3 retries
- Don't retry on 4xx errors (except 408, 429)
- Retry on 5xx and network errors

```javascript
class RetryManager {
  async executeWithRetry(fn, maxRetries = 3)
  shouldRetry(error, retryCount)
  getBackoffDelay(retryCount)
}
```

---

## 7. Performance Optimization

### 7.1 Lazy Loading

**Implementation:**
- Load dashboard sections on demand
- Use Intersection Observer API to detect visible sections
- Load data only when section becomes visible

### 7.2 Pagination

**Implementation:**
- Default 20 items per page
- Load more button or infinite scroll
- Maintain scroll position when navigating back

### 7.3 Request Debouncing

**Implementation:**
- Debounce search input (300ms delay)
- Debounce filter changes (500ms delay)
- Debounce window resize events

### 7.4 Response Compression

**Implementation:**
- Use gzip compression for API responses
- Minify JSON responses
- Use HTTP/2 for multiplexing

### 7.5 Loading States

**Implementation:**
- Show skeleton loaders while data loads
- Display loading spinners for long operations
- Show progress bars for file uploads/downloads

---

## 8. Real-time Features

### 8.1 Notifications

**File:** `notifications/NotificationManager.js`

**Implementation Options:**
1. **WebSocket** (preferred for real-time)
   - Persistent connection
   - Bi-directional communication
   - Lower latency

2. **Server-Sent Events (SSE)**
   - Simpler than WebSocket
   - One-way communication
   - Good for notifications

3. **Polling** (fallback)
   - Check for new notifications every 30 seconds
   - Higher latency
   - More server load

**Notification Types:**
- User approval/rejection
- Low attendance alerts
- System announcements
- Attendance marked notifications

---

## 9. Offline Support

### 9.1 Service Worker Implementation

**File:** `sw/ServiceWorker.js`

**Responsibilities:**
- Cache API responses for offline access
- Queue API requests when offline
- Sync queued requests when online

**Cache Strategy:**
- Cache-first for static assets
- Network-first for API responses
- Stale-while-revalidate for frequently accessed data

### 9.2 Offline Data Storage

**File:** `storage/OfflineStorage.js`

**Implementation:**
- Use IndexedDB for large data storage
- Store up to 50MB of data
- Clear data after 30 days of inactivity

---

## 10. Testing Strategy

### 10.1 Unit Tests

**Test Coverage:**
- API client methods
- Cache manager operations
- Token management
- Authorization checks
- Data isolation validation
- Error handling

### 10.2 Integration Tests

**Test Coverage:**
- API client with mock server
- Dashboard components with API calls
- Error scenarios and recovery
- Token refresh flow
- Offline functionality

### 10.3 Property-Based Tests

**Properties to Test:**
1. **Round-trip Property**: Parse API response → Serialize → Parse = Original
2. **Idempotence**: Marking attendance twice = Single record
3. **Authorization Invariant**: User role change → Immediate permission update
4. **Data Consistency**: Cached data = Fresh data (within TTL)

---

## 11. Implementation Phases

### Phase 1: API Client Foundation
- HTTP client with token management
- API service layer
- Error handling and retry logic
- Basic caching

### Phase 2: Student Dashboard
- Profile management
- Attendance records and statistics
- Class schedule
- Notifications

### Phase 3: Teacher Dashboard
- Student list management
- Attendance marking (individual and bulk)
- QR code generation
- Report export

### Phase 4: Admin Dashboard
- User approvals and management
- Subject and class management
- System statistics
- Report generation and policies

### Phase 5: Parent Dashboard and Polish
- Parent dashboard implementation
- Real-time notifications
- Offline support
- Performance optimization
- Accessibility improvements

---

## 12. File Structure

```
project-root/
├── api/
│   ├── HttpClient.js
│   ├── ApiService.js
│   ├── CacheManager.js
│   ├── RetryManager.js
│   └── api.test.js
├── auth/
│   ├── TokenManager.js
│   ├── AccessControl.js
│   └── DataIsolation.js
├── dashboards/
│   ├── StudentDashboard.js
│   ├── TeacherDashboard.js
│   ├── AdminDashboard.js
│   └── ParentDashboard.js
├── notifications/
│   ├── NotificationManager.js
│   └── NotificationService.js
├── storage/
│   ├── OfflineStorage.js
│   └── CacheStorage.js
├── sw/
│   └── ServiceWorker.js
├── utils/
│   ├── DateUtils.js
│   ├── ValidationUtils.js
│   └── FormatUtils.js
├── dashboard-student.html
├── dashboard-teacher.html
├── dashboard-admin.html
├── dashboard-parent.html
└── styles/
    ├── dashboard.css
    └── components.css
```

---

## 13. Correctness Properties

### Property 1: Round-trip JSON Parsing
**Description**: For all valid API responses, parsing then serializing then parsing produces equivalent data.

**Test Implementation**:
```javascript
// For each API response type
const original = apiResponse;
const parsed = JSON.parse(JSON.stringify(original));
const serialized = JSON.stringify(parsed);
const reparsed = JSON.parse(serialized);
assert(deepEqual(original, reparsed));
```

### Property 2: Attendance Idempotence
**Description**: Marking attendance multiple times for the same student on the same date results in a single record.

**Test Implementation**:
```javascript
const result1 = await markAttendance(rollNo, subjectId, date, 'PRESENT');
const result2 = await markAttendance(rollNo, subjectId, date, 'PRESENT');
const records = await getAttendanceRecords(rollNo, date);
assert(records.length === 1);
```

### Property 3: Authorization Invariant
**Description**: When a user's role changes, their access permissions are immediately updated.

**Test Implementation**:
```javascript
const user = { role: 'STUDENT' };
assert(!canAccessAdminDashboard(user));
user.role = 'ADMIN';
assert(canAccessAdminDashboard(user));
```

### Property 4: Cache Consistency
**Description**: Cached data equals fresh data within the cache TTL.

**Test Implementation**:
```javascript
const cached = await getProfileFromCache();
const fresh = await getProfileFromAPI();
assert(deepEqual(cached, fresh));
```

### Property 5: Data Isolation
**Description**: Students can only access their own attendance data.

**Test Implementation**:
```javascript
const studentA = { userId: 1, role: 'STUDENT' };
const studentBData = { studentId: 2, attendance: [...] };
assert(throws(() => validateStudentDataAccess(studentA.userId, studentBData.studentId)));
```

