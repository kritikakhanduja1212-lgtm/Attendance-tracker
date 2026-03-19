# Dashboard API Integration - Requirements Document

## Introduction

This document specifies the requirements for integrating all dashboard functionality (admin, student, teacher, and parent panels) with backend REST APIs. Currently, dashboards are static with placeholder buttons. This feature will make them fully functional by connecting them to the Spring Boot backend API running on `http://localhost:8080/api` with JWT authentication.

The integration will enable real-time data retrieval, user management, attendance tracking, and reporting across all user roles while maintaining security through role-based access control.

---

## Glossary

- **System**: The Dashboard API Integration system that connects frontend dashboards to backend REST APIs
- **API_Server**: Spring Boot REST API running on http://localhost:8080/api
- **JWT_Token**: JSON Web Token used for authentication and authorization
- **User_Role**: Classification of users (ADMIN, STUDENT, TEACHER, PARENT)
- **Attendance_Record**: A single attendance entry for a student in a subject on a specific date
- **Attendance_Status**: The state of attendance (PRESENT, ABSENT, LATE)
- **Approval_Queue**: List of pending user registrations awaiting admin approval
- **QR_Code**: Quick Response code generated for attendance marking
- **Attendance_Certificate**: Document proving attendance percentage for a student
- **Notification**: Message sent to users about system events
- **Subject**: Academic course assigned to students and taught by teachers
- **Class_Schedule**: Timetable of classes for a subject
- **Report**: Generated document containing attendance or performance data
- **Attendance_Policy**: Rules governing attendance requirements and calculations
- **Data_Isolation**: Ensuring users can only access their own or authorized data

---

## Requirements

### Requirement 1: Student Dashboard - Profile Management

**User Story:** As a student, I want to view my personal profile information, so that I can verify my academic details and contact information.

#### Acceptance Criteria

1. WHEN a student navigates to the profile section, THE System SHALL fetch the student's profile from `/student/profile` endpoint
2. THE System SHALL display the student's name, roll number, branch, batch, semester, email, and phone number
3. WHEN the profile data is successfully retrieved, THE System SHALL cache it for 5 minutes to reduce API calls
4. IF the API request fails, THEN THE System SHALL display a user-friendly error message and retry automatically after 3 seconds
5. THE System SHALL validate that the JWT token is present before making the API request
6. WHERE the student's profile is incomplete, THE System SHALL highlight missing fields with a warning indicator

---

### Requirement 2: Student Dashboard - Attendance Records Retrieval

**User Story:** As a student, I want to view my attendance records with date range filtering, so that I can track my attendance history and identify patterns.

#### Acceptance Criteria

1. WHEN a student requests attendance records, THE System SHALL fetch data from `/student/attendance` endpoint with optional `startDate` and `endDate` query parameters
2. THE System SHALL display attendance records in a table format showing date, subject, and attendance status (PRESENT, ABSENT, LATE)
3. WHEN the user applies a date filter, THE System SHALL update the records within 500ms
4. THE System SHALL support filtering by subject name from the retrieved records
5. IF no records exist for the selected date range, THEN THE System SHALL display a message "No attendance records found for the selected period"
6. THE System SHALL allow exporting filtered records as CSV format

---

### Requirement 3: Student Dashboard - Attendance Statistics

**User Story:** As a student, I want to view my attendance statistics including percentage and subject-wise breakdown, so that I can understand my attendance performance.

#### Acceptance Criteria

1. WHEN a student views the statistics section, THE System SHALL fetch data from `/student/statistics` endpoint
2. THE System SHALL display overall attendance percentage, total classes, present count, absent count, and late count
3. THE System SHALL display subject-wise attendance breakdown showing percentage and class counts for each subject
4. THE System SHALL display monthly attendance trend as a line chart
5. IF attendance percentage is below 75%, THEN THE System SHALL highlight the percentage in red with a warning
6. THE System SHALL refresh statistics every 60 seconds when the dashboard is active

---

### Requirement 4: Student Dashboard - Class Schedule

**User Story:** As a student, I want to view my class schedule, so that I can know when my classes are scheduled.

#### Acceptance Criteria

1. WHEN a student navigates to the schedule section, THE System SHALL fetch class schedule data from `/student/schedule` endpoint
2. THE System SHALL display classes organized by day of the week and time
3. THE System SHALL show subject name, teacher name, room number, and time for each class
4. THE System SHALL highlight today's classes with a visual indicator
5. WHEN a class is in progress, THE System SHALL display a "Class in Progress" badge
6. THE System SHALL support switching between week view and day view

---

### Requirement 5: Student Dashboard - Attendance Certificate Download

**User Story:** As a student, I want to download my attendance certificate, so that I can submit it for official purposes.

#### Acceptance Criteria

1. WHEN a student clicks the download certificate button, THE System SHALL fetch certificate data from `/student/certificate` endpoint
2. THE System SHALL generate a PDF document containing student name, roll number, attendance percentage, and date range
3. THE System SHALL include the institution logo and official seal in the certificate
4. IF the student's attendance is below the minimum required percentage, THEN THE System SHALL display a message "Certificate not available - attendance below minimum requirement"
5. THE System SHALL allow downloading the certificate in PDF format with filename format: `Attendance_Certificate_[RollNo]_[Date].pdf`
6. THE System SHALL log the certificate download event for audit purposes

---

### Requirement 6: Student Dashboard - Notifications

**User Story:** As a student, I want to receive and view notifications about attendance and system events, so that I stay informed about important updates.

#### Acceptance Criteria

1. WHEN a student logs in, THE System SHALL fetch pending notifications from `/student/notifications` endpoint
2. THE System SHALL display notifications in a notification panel with timestamp and message
3. WHEN a new notification arrives, THE System SHALL display a badge with the count of unread notifications
4. WHEN a student marks a notification as read, THE System SHALL update the notification status via `/student/notifications/{id}/read` endpoint
5. THE System SHALL support filtering notifications by type (attendance, system, approval)
6. IF there are no notifications, THEN THE System SHALL display "No new notifications"

---

### Requirement 7: Teacher Dashboard - Assigned Students List

**User Story:** As a teacher, I want to view the list of students assigned to my classes, so that I can manage attendance for my courses.

#### Acceptance Criteria

1. WHEN a teacher navigates to the students section, THE System SHALL fetch assigned students from `/teacher/students` endpoint
2. THE System SHALL display students in a table with roll number, name, branch, semester, and email
3. THE System SHALL support searching students by name or roll number
4. THE System SHALL support sorting by any column
5. WHEN a teacher clicks on a student, THE System SHALL display the student's attendance history for that teacher's subject
6. THE System SHALL display total number of students assigned to the teacher

---

### Requirement 8: Teacher Dashboard - Mark Attendance (Individual)

**User Story:** As a teacher, I want to mark attendance for individual students, so that I can record attendance for students who were absent during bulk marking.

#### Acceptance Criteria

1. WHEN a teacher selects a student and clicks "Mark Attendance", THE System SHALL display a form with student name, date, and status options
2. THE System SHALL submit the attendance record to `/attendance/mark` endpoint with rollNo, subjectId, date, and status
3. WHEN the attendance is successfully marked, THE System SHALL display a success message and update the UI
4. IF the attendance for the same student and date already exists, THEN THE System SHALL display a confirmation dialog to update the existing record
5. THE System SHALL validate that the date is not in the future
6. THE System SHALL allow marking attendance with optional remarks field

---

### Requirement 9: Teacher Dashboard - Mark Attendance (Bulk)

**User Story:** As a teacher, I want to mark attendance for multiple students at once, so that I can efficiently record attendance for an entire class.

#### Acceptance Criteria

1. WHEN a teacher navigates to bulk attendance marking, THE System SHALL display a list of all assigned students with checkboxes
2. THE System SHALL provide a date picker to select the attendance date
3. WHEN the teacher selects students and clicks "Mark Present" or "Mark Absent", THE System SHALL submit to `/attendance/bulk` endpoint
4. THE System SHALL process attendance for all selected students within 2 seconds
5. IF any student's attendance fails to mark, THEN THE System SHALL display which students failed and allow retry
6. THE System SHALL display a summary showing number of students marked present and absent
7. THE System SHALL prevent marking attendance for future dates

---

### Requirement 10: Teacher Dashboard - QR Code Generation

**User Story:** As a teacher, I want to generate QR codes for attendance marking, so that students can scan to mark their attendance.

#### Acceptance Criteria

1. WHEN a teacher clicks "Generate QR Code", THE System SHALL fetch QR code data from `/teacher/qr-code/generate` endpoint
2. THE System SHALL display a QR code that encodes the subject ID, date, and teacher ID
3. THE System SHALL include the QR code validity period (typically 1 hour)
4. WHEN a student scans the QR code, THE System SHALL redirect to attendance marking page with pre-filled data
5. THE System SHALL display a countdown timer showing QR code expiration time
6. THE System SHALL allow regenerating a new QR code if the current one expires

---

### Requirement 11: Teacher Dashboard - Attendance Records View

**User Story:** As a teacher, I want to view attendance records for my classes, so that I can verify attendance data and identify patterns.

#### Acceptance Criteria

1. WHEN a teacher navigates to attendance records, THE System SHALL fetch records from `/teacher/attendance/records` endpoint
2. THE System SHALL display records filtered by subject and date range
3. THE System SHALL show student name, roll number, attendance status, and date for each record
4. THE System SHALL support filtering by attendance status (PRESENT, ABSENT, LATE)
5. WHEN a teacher clicks on a record, THE System SHALL display details including remarks and who marked the attendance
6. THE System SHALL allow editing attendance records with a confirmation dialog

---

### Requirement 12: Teacher Dashboard - Export Attendance Reports

**User Story:** As a teacher, I want to export attendance reports in multiple formats, so that I can share data with administrators or use it for analysis.

#### Acceptance Criteria

1. WHEN a teacher clicks "Export Report", THE System SHALL fetch report data from `/teacher/reports/attendance` endpoint
2. THE System SHALL support exporting in CSV, Excel, and PDF formats
3. THE System SHALL include filters for date range and subject selection
4. WHEN the export is complete, THE System SHALL download the file with naming format: `Attendance_Report_[SubjectCode]_[Date].ext`
5. THE System SHALL display export progress with a progress bar
6. IF export fails, THEN THE System SHALL display an error message and allow retry

---

### Requirement 13: Teacher Dashboard - Class Information Management

**User Story:** As a teacher, I want to manage my class information including schedule and student list, so that I can keep class details up to date.

#### Acceptance Criteria

1. WHEN a teacher navigates to class information, THE System SHALL fetch class details from `/teacher/classes/{classId}` endpoint
2. THE System SHALL display class name, subject, schedule, and enrolled students count
3. WHEN a teacher updates class information, THE System SHALL submit changes to `/teacher/classes/{classId}/update` endpoint
4. THE System SHALL validate that class schedule does not conflict with other classes
5. IF the update is successful, THEN THE System SHALL display a success message and refresh the class list
6. THE System SHALL prevent deleting a class that has attendance records

---

### Requirement 14: Teacher Dashboard - Student Performance View

**User Story:** As a teacher, I want to view student performance metrics including attendance and engagement, so that I can identify students who need support.

#### Acceptance Criteria

1. WHEN a teacher navigates to student performance, THE System SHALL fetch performance data from `/teacher/students/performance` endpoint
2. THE System SHALL display attendance percentage, class participation score, and assignment completion rate for each student
3. THE System SHALL highlight students with attendance below 75% in red
4. THE System SHALL support sorting by any performance metric
5. WHEN a teacher clicks on a student, THE System SHALL display detailed performance history and trends
6. THE System SHALL display a class-wide performance summary with average metrics

---

### Requirement 15: Admin Dashboard - User Management (Approvals)

**User Story:** As an admin, I want to approve or reject pending user registrations, so that I can control who has access to the system.

#### Acceptance Criteria

1. WHEN an admin navigates to pending approvals, THE System SHALL fetch pending users from `/admin/pending-approvals` endpoint
2. THE System SHALL display pending users in a table with username, email, role, and registration date
3. WHEN an admin clicks "Approve", THE System SHALL submit to `/admin/approve/{userId}` endpoint
4. WHEN an admin clicks "Reject", THE System SHALL display a form to enter rejection reason and submit to `/admin/reject/{userId}` endpoint
5. IF approval is successful, THEN THE System SHALL remove the user from pending list and display success message
6. THE System SHALL display count of pending approvals in the dashboard header
7. THE System SHALL support bulk approval and rejection operations

---

### Requirement 16: Admin Dashboard - View All Users

**User Story:** As an admin, I want to view all users in the system organized by role, so that I can manage user accounts and permissions.

#### Acceptance Criteria

1. WHEN an admin navigates to user management, THE System SHALL fetch all users from `/admin/users` endpoint
2. THE System SHALL display users in a table with username, email, role, approval status, and account status
3. THE System SHALL support filtering by role (ADMIN, STUDENT, TEACHER, PARENT)
4. THE System SHALL support filtering by approval status (APPROVED, PENDING, REJECTED)
5. WHEN an admin clicks on a user, THE System SHALL display user details and allow editing
6. THE System SHALL support deactivating user accounts via `/admin/users/{userId}/deactivate` endpoint
7. THE System SHALL display total count of users by role

---

### Requirement 17: Admin Dashboard - Subject Management

**User Story:** As an admin, I want to manage subjects including creation, assignment to teachers, and deactivation, so that I can maintain the academic structure.

#### Acceptance Criteria

1. WHEN an admin navigates to subject management, THE System SHALL fetch all subjects from `/admin/subjects` endpoint
2. THE System SHALL display subjects with code, name, branch, semester, credits, and assigned teacher
3. WHEN an admin clicks "Add Subject", THE System SHALL display a form to enter subject details
4. THE System SHALL submit new subject to `/admin/subjects/create` endpoint
5. WHEN an admin assigns a teacher to a subject, THE System SHALL update via `/admin/subjects/{subjectId}/assign-teacher` endpoint
6. THE System SHALL support deactivating subjects via `/admin/subjects/{subjectId}/deactivate` endpoint
7. IF a subject has attendance records, THEN THE System SHALL prevent deletion but allow deactivation

---

### Requirement 18: Admin Dashboard - Class Management

**User Story:** As an admin, I want to manage classes including creation and student enrollment, so that I can organize the academic structure.

#### Acceptance Criteria

1. WHEN an admin navigates to class management, THE System SHALL fetch all classes from `/admin/classes` endpoint
2. THE System SHALL display classes with name, branch, semester, and enrolled student count
3. WHEN an admin creates a new class, THE System SHALL submit to `/admin/classes/create` endpoint
4. WHEN an admin enrolls students in a class, THE System SHALL submit to `/admin/classes/{classId}/enroll-students` endpoint
5. THE System SHALL validate that students are not enrolled in conflicting classes
6. THE System SHALL support bulk enrollment via CSV file upload
7. IF enrollment is successful, THEN THE System SHALL display success message and update student count

---

### Requirement 19: Admin Dashboard - System Statistics

**User Story:** As an admin, I want to view system-wide statistics, so that I can monitor system usage and performance.

#### Acceptance Criteria

1. WHEN an admin views the dashboard, THE System SHALL fetch statistics from `/admin/statistics` endpoint
2. THE System SHALL display total users count by role, total classes, total subjects, and total attendance records
3. THE System SHALL display average attendance percentage across all students
4. THE System SHALL display pending approvals count
5. THE System SHALL display system health metrics (API response time, database status)
6. THE System SHALL refresh statistics every 30 seconds
7. THE System SHALL display statistics in card format with visual indicators

---

### Requirement 20: Admin Dashboard - Report Generation

**User Story:** As an admin, I want to generate comprehensive reports on attendance and system usage, so that I can analyze system performance and student attendance trends.

#### Acceptance Criteria

1. WHEN an admin navigates to reports, THE System SHALL fetch report options from `/admin/reports/types` endpoint
2. THE System SHALL support generating reports by type: attendance, student, subject, teacher performance
3. WHEN an admin selects report parameters (date range, filters), THE System SHALL submit to `/admin/reports/generate` endpoint
4. THE System SHALL support exporting reports in JSON, CSV, Excel, and PDF formats
5. THE System SHALL display report generation progress with estimated completion time
6. WHEN report is ready, THE System SHALL provide download link with filename: `Report_[Type]_[Date].ext`
7. THE System SHALL store generated reports for 30 days for re-download

---

### Requirement 21: Admin Dashboard - Attendance Policy Management

**User Story:** As an admin, I want to configure attendance policies including minimum percentage and late marking rules, so that I can enforce consistent attendance standards.

#### Acceptance Criteria

1. WHEN an admin navigates to attendance policies, THE System SHALL fetch current policies from `/admin/policies/attendance` endpoint
2. THE System SHALL display editable fields for minimum attendance percentage, late marking threshold (in minutes), and absence notification threshold
3. WHEN an admin updates policies, THE System SHALL submit to `/admin/policies/attendance/update` endpoint
4. THE System SHALL validate that minimum percentage is between 0 and 100
5. IF policy update is successful, THEN THE System SHALL display success message and apply policies to all future attendance calculations
6. THE System SHALL display policy change history with timestamps and admin who made changes
7. THE System SHALL require admin confirmation before applying policy changes

---

### Requirement 22: Parent Dashboard - Student Attendance View

**User Story:** As a parent, I want to view my child's attendance records and statistics, so that I can monitor their academic attendance.

#### Acceptance Criteria

1. WHEN a parent logs in, THE System SHALL fetch their linked student's attendance from `/parent/student/attendance` endpoint
2. THE System SHALL display attendance records with date, subject, and status
3. THE System SHALL display attendance percentage and trend
4. IF attendance is below 75%, THEN THE System SHALL display a warning message
5. THE System SHALL support viewing attendance for multiple children if linked to multiple students
6. THE System SHALL display notifications about low attendance

---

### Requirement 23: API Error Handling and Validation

**User Story:** As a system user, I want to receive clear error messages when API requests fail, so that I can understand what went wrong and take corrective action.

#### Acceptance Criteria

1. WHEN an API request fails with 400 status, THE System SHALL display validation error messages for each invalid field
2. WHEN an API request fails with 401 status, THEN THE System SHALL redirect to login page and display "Session expired, please login again"
3. WHEN an API request fails with 403 status, THEN THE System SHALL display "You do not have permission to access this resource"
4. WHEN an API request fails with 404 status, THEN THE System SHALL display "Resource not found"
5. WHEN an API request fails with 500 status, THEN THE System SHALL display "Server error occurred, please try again later"
6. THE System SHALL implement exponential backoff retry logic for failed requests (max 3 retries)
7. THE System SHALL log all API errors for debugging purposes

---

### Requirement 24: JWT Token Management and Security

**User Story:** As a system, I want to securely manage JWT tokens, so that user sessions are protected and unauthorized access is prevented.

#### Acceptance Criteria

1. WHEN a user logs in, THE System SHALL store the JWT token in secure storage (httpOnly cookie or secure localStorage)
2. THE System SHALL include the JWT token in the Authorization header for all API requests
3. WHEN the JWT token expires, THE System SHALL attempt to refresh using `/auth/refresh-token` endpoint
4. IF token refresh fails, THEN THE System SHALL redirect to login page
5. THE System SHALL validate token expiration before making API requests
6. WHEN a user logs out, THE System SHALL clear the token from storage and call `/auth/logout` endpoint
7. THE System SHALL prevent token exposure in URLs or logs

---

### Requirement 25: Data Isolation and Authorization

**User Story:** As a system, I want to ensure users can only access their own data or authorized data, so that privacy and security are maintained.

#### Acceptance Criteria

1. WHEN a student requests data, THE System SHALL only return data belonging to that student
2. WHEN a teacher requests data, THE System SHALL only return data for students assigned to their classes
3. WHEN an admin requests data, THE System SHALL return all data based on admin permissions
4. THE System SHALL validate user role before displaying dashboard sections
5. IF a user attempts to access unauthorized data, THEN THE System SHALL display "Access denied" message
6. THE System SHALL implement role-based access control (RBAC) for all endpoints
7. THE System SHALL log all unauthorized access attempts for security audit

---

### Requirement 26: API Response Caching

**User Story:** As a system, I want to cache API responses to improve performance, so that dashboard loads faster and reduces server load.

#### Acceptance Criteria

1. THE System SHALL cache student profile data for 5 minutes
2. THE System SHALL cache attendance statistics for 2 minutes
3. THE System SHALL cache class schedule for 10 minutes
4. THE System SHALL cache subject list for 15 minutes
5. WHEN data is updated, THE System SHALL invalidate relevant cache entries
6. THE System SHALL implement cache expiration with automatic refresh
7. THE System SHALL display cache status indicator for debugging purposes

---

### Requirement 27: Real-time Notifications

**User Story:** As a system, I want to deliver real-time notifications to users, so that they are immediately informed about important events.

#### Acceptance Criteria

1. WHEN an admin approves a user, THE System SHALL send real-time notification to the user
2. WHEN attendance is marked below threshold, THE System SHALL send notification to student and parent
3. THE System SHALL use WebSocket or Server-Sent Events (SSE) for real-time delivery
4. WHEN a notification is received, THE System SHALL display a toast or badge notification
5. THE System SHALL store notifications in database for later retrieval
6. THE System SHALL support notification preferences (email, in-app, SMS)
7. THE System SHALL deliver notifications within 2 seconds of event occurrence

---

### Requirement 28: Offline Support

**User Story:** As a system, I want to support offline functionality, so that users can view cached data when internet connection is unavailable.

#### Acceptance Criteria

1. WHEN internet connection is lost, THE System SHALL display cached data if available
2. THE System SHALL display an offline indicator showing which data is cached
3. WHEN user attempts to perform actions offline, THE System SHALL queue the action and execute when connection is restored
4. THE System SHALL sync queued actions when connection is restored
5. IF sync fails, THEN THE System SHALL display error and allow manual retry
6. THE System SHALL store up to 50MB of data for offline access
7. THE System SHALL clear offline data after 30 days of inactivity

---

### Requirement 29: Performance Optimization

**User Story:** As a system, I want to optimize performance for fast dashboard loading, so that users have a smooth experience.

#### Acceptance Criteria

1. THE System SHALL load dashboard within 2 seconds on 4G connection
2. THE System SHALL implement lazy loading for large data lists
3. THE System SHALL implement pagination with 20 items per page by default
4. THE System SHALL compress API responses using gzip compression
5. THE System SHALL implement request debouncing for search and filter operations
6. THE System SHALL display loading skeletons while data is being fetched
7. THE System SHALL measure and log performance metrics (load time, API response time)

---

### Requirement 30: Accessibility Compliance

**User Story:** As a system, I want to ensure dashboards are accessible to all users, so that users with disabilities can use the system effectively.

#### Acceptance Criteria

1. THE System SHALL implement ARIA labels for all interactive elements
2. THE System SHALL support keyboard navigation for all dashboard features
3. THE System SHALL display focus indicators for keyboard navigation
4. THE System SHALL support screen reader compatibility
5. THE System SHALL maintain color contrast ratio of at least 4.5:1 for text
6. THE System SHALL support text resizing up to 200%
7. THE System SHALL provide alternative text for all images and icons

---

## Common Acceptance Criteria Patterns

### Parser and Serializer Requirements

The system includes JSON parsing for API responses and serialization for API requests. These are critical for data integrity:

1. **Round-trip Property**: FOR ALL valid API responses, parsing then serializing then parsing SHALL produce equivalent data structures
2. **Error Handling**: WHEN invalid JSON is received, THE System SHALL display a descriptive error message
3. **Data Validation**: WHEN parsed data contains invalid values, THE System SHALL validate against expected types and ranges

### Invariant Properties

1. **User Data Consistency**: WHEN user data is retrieved, THE System SHALL maintain consistency between cached and fresh data
2. **Attendance Record Integrity**: WHEN attendance records are modified, THE System SHALL maintain referential integrity with student and subject records
3. **Authorization Invariant**: WHEN a user's role changes, THE System SHALL immediately update their access permissions

### Idempotence Properties

1. **Attendance Marking**: WHEN marking attendance multiple times for the same student on the same date, THE System SHALL result in a single record (idempotent operation)
2. **Notification Delivery**: WHEN sending the same notification multiple times, THE System SHALL deliver it only once to prevent duplicates
3. **Cache Invalidation**: WHEN invalidating cache multiple times, THE System SHALL have no adverse effects

