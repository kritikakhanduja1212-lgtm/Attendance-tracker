# 🧪 INTEGRATION TESTING GUIDE

**Project**: Attendance Tracker System  
**Date**: March 22, 2026  
**Status**: Ready for Testing  

---

## QUICK START

### Prerequisites
1. Backend running on `http://localhost:8080/api`
2. Frontend on `http://localhost:8000`
3. Modern browser (Chrome, Firefox, Safari, Edge)
4. Network connection

### Test Sequence
Follow this order for comprehensive testing:

---

## TEST 1: AUTHENTICATION FLOW

### 1.1 Register New Student

**Steps**:
1. Open `http://localhost:8000/register.html`
2. Fill form:
   - Username: `student_test_001`
   - Email: `student001@test.com`
   - Password: `Test@12345`
   - Confirm Password: `Test@12345`
   - Role: `Student`
   - Roll No: `CS001`
   - Name: `Test Student`
   - Branch: `Computer Science`
   - Batch: `2023`
   - Semester: `4`
   - Phone: `9876543210`
3. Click "Register"

**Expected Results**:
- ✅ Success message displayed
- ✅ Form cleared
- ✅ Redirected to `login-student.html` after 2 seconds
- ✅ User created in database

**Verify in Backend**:
```bash
# Check database
SELECT * FROM users WHERE email = 'student001@test.com';
SELECT * FROM students WHERE roll_no = 'CS001';
```

---

### 1.2 Login as Student

**Steps**:
1. On `login-student.html`
2. Enter:
   - Username: `student001@test.com`
   - Password: `Test@12345`
3. Click "Login"

**Expected Results**:
- ✅ "Logging in..." message with spinner
- ✅ Success toast notification
- ✅ Redirected to `dashboard-student.html`
- ✅ User name displayed: "Welcome, student_test_001!"
- ✅ Attendance percentage loaded from API
- ✅ Attendance status badge displayed

**Verify in Browser**:
```javascript
// Open DevTools Console
console.log(localStorage.getItem('authToken')); // Should show JWT token
console.log(localStorage.getItem('user')); // Should show user object
```

---

### 1.3 Test Invalid Login

**Steps**:
1. Go to `login-student.html`
2. Enter:
   - Username: `student001@test.com`
   - Password: `WrongPassword`
3. Click "Login"

**Expected Results**:
- ✅ Error message displayed
- ✅ Error toast notification shown
- ✅ NOT redirected to dashboard
- ✅ User stays on login page

---

### 1.4 Logout

**Steps**:
1. On student dashboard
2. Click "Logout" button

**Expected Results**:
- ✅ Success toast notification
- ✅ Redirected to home page
- ✅ localStorage cleared (token removed)
- ✅ Cannot access dashboard without login

---

## TEST 2: STUDENT DASHBOARD

### 2.1 Dashboard Data Loading

**Steps**:
1. Login as student
2. Wait for dashboard to load

**Expected Results**:
- ✅ User name displayed
- ✅ Attendance percentage loaded (e.g., "85%")
- ✅ Attendance status badge shown
- ✅ Notifications count displayed
- ✅ All cards visible and styled correctly

**Verify in Console**:
```javascript
// Check API calls
// Open DevTools Network tab
// Should see GET /api/auth/profile
// Should see GET /api/students/attendance/statistics
// Should see GET /api/students/notifications
```

---

### 2.2 Mark Attendance via QR Code

**Steps**:
1. On student dashboard
2. Click "Mark Attendance" button
3. Click "Start Scanning"
4. Point camera at QR code (or use manual entry)
5. Enter QR code manually: `QR_TEST_001`
6. Click "Mark"

**Expected Results**:
- ✅ Loading overlay shown
- ✅ API call made to `/api/students/attendance/qr-scan`
- ✅ Success message displayed
- ✅ Toast notification shown
- ✅ Attendance marked in database

**Verify in Backend**:
```bash
SELECT * FROM attendance WHERE roll_no = 'CS001' ORDER BY created_at DESC LIMIT 1;
```

---

### 2.3 View Timetable

**Steps**:
1. On student dashboard
2. Click "View Timetable" button

**Expected Results**:
- ✅ Modal dialog opens
- ✅ Timetable data loaded from API
- ✅ Shows day, subject, time, room
- ✅ Current day marked with 🔴 Live badge
- ✅ Other days marked with ⏰ Upcoming badge

---

### 2.4 View Leaderboard

**Steps**:
1. On student dashboard
2. Click "View Leaderboard" button

**Expected Results**:
- ✅ Modal dialog opens
- ✅ Leaderboard data loaded from API
- ✅ Shows rank, name, percentage, classes attended
- ✅ Top 3 students have medals (🥇 🥈 🥉)
- ✅ Sorted by attendance percentage (highest first)

---

### 2.5 View Profile

**Steps**:
1. On student dashboard
2. Click "View Profile" button

**Expected Results**:
- ✅ Modal dialog opens
- ✅ Profile data loaded from API
- ✅ Shows username, email, role
- ✅ Shows approval status
- ✅ Profile information displayed correctly

---

## TEST 3: TEACHER DASHBOARD

### 3.1 Register and Login as Teacher

**Steps**:
1. Register as teacher:
   - Username: `teacher_test_001`
   - Email: `teacher001@test.com`
   - Password: `Test@12345`
   - Role: `Teacher`
2. Login with teacher credentials

**Expected Results**:
- ✅ Redirected to `dashboard-teacher.html`
- ✅ Teacher name displayed
- ✅ Dashboard data loaded from API

---

### 3.2 View Assigned Students

**Steps**:
1. On teacher dashboard
2. Check "Assigned Students" section

**Expected Results**:
- ✅ Student count displayed
- ✅ Student list loaded from API
- ✅ Shows student names and roll numbers

---

### 3.3 Mark Attendance

**Steps**:
1. On teacher dashboard
2. Click "Mark Attendance" button
3. Select student: `CS001`
4. Select subject
5. Enter date: today
6. Select status: `PRESENT`
7. Click "Mark"

**Expected Results**:
- ✅ Loading overlay shown
- ✅ API call made to `/api/teachers/attendance/mark`
- ✅ Success message displayed
- ✅ Attendance saved in database

---

### 3.4 Generate QR Code

**Steps**:
1. On teacher dashboard
2. Click "Generate QR Code" button
3. Select subject
4. Click "Generate"

**Expected Results**:
- ✅ Loading overlay shown
- ✅ API call made to `/api/teachers/qrcode/generate`
- ✅ QR code displayed
- ✅ QR code saved in database

---

## TEST 4: ADMIN DASHBOARD

### 4.1 Register and Login as Admin

**Steps**:
1. Register as admin:
   - Username: `admin_test_001`
   - Email: `admin001@test.com`
   - Password: `Test@12345`
   - Role: `Admin`
2. Login with admin credentials

**Expected Results**:
- ✅ Redirected to `dashboard-admin.html`
- ✅ Admin name displayed
- ✅ Dashboard data loaded from API

---

### 4.2 View System Statistics

**Steps**:
1. On admin dashboard
2. Check statistics section

**Expected Results**:
- ✅ Total users count displayed
- ✅ Total students count displayed
- ✅ Total teachers count displayed
- ✅ Pending approvals count displayed
- ✅ All data loaded from API

---

### 4.3 Approve User

**Steps**:
1. On admin dashboard
2. Find pending user in approvals table
3. Click "Approve" button

**Expected Results**:
- ✅ Confirmation dialog shown
- ✅ Loading overlay shown
- ✅ API call made to `/api/admin/approvals/{userId}/approve`
- ✅ Success message displayed
- ✅ User removed from pending list
- ✅ User approved in database

---

### 4.4 Reject User

**Steps**:
1. On admin dashboard
2. Find pending user in approvals table
3. Click "Reject" button

**Expected Results**:
- ✅ Confirmation dialog shown
- ✅ Loading overlay shown
- ✅ API call made to `/api/admin/approvals/{userId}/reject`
- ✅ Success message displayed
- ✅ User removed from pending list
- ✅ User rejected in database

---

### 4.5 Create New User

**Steps**:
1. On admin dashboard
2. Click "Create User" button
3. Fill form:
   - Username: `newuser001`
   - Email: `newuser@test.com`
   - Password: `Test@12345`
   - Role: `Student`
4. Click "Create"

**Expected Results**:
- ✅ Loading overlay shown
- ✅ API call made to `/api/admin/users`
- ✅ Success message displayed
- ✅ User created in database
- ✅ User appears in users list

---

## TEST 5: PARENT DASHBOARD

### 5.1 Register and Login as Parent

**Steps**:
1. Register as parent:
   - Username: `parent_test_001`
   - Email: `parent001@test.com`
   - Password: `Test@12345`
   - Role: `Parent`
2. Login with parent credentials

**Expected Results**:
- ✅ Redirected to `dashboard-parent.html`
- ✅ Parent name displayed
- ✅ Dashboard data loaded from API

---

### 5.2 View Children

**Steps**:
1. On parent dashboard
2. Check children section

**Expected Results**:
- ✅ Children list loaded from API
- ✅ Shows child name, roll number, branch
- ✅ Action buttons visible for each child

---

### 5.3 View Child Attendance

**Steps**:
1. On parent dashboard
2. Click "View Attendance" for a child

**Expected Results**:
- ✅ Modal dialog opens
- ✅ Child attendance data loaded from API
- ✅ Shows attendance records with dates and status
- ✅ Attendance percentage displayed

---

## TEST 6: ERROR HANDLING

### 6.1 Network Error

**Steps**:
1. Stop backend server
2. Try to login
3. Enter credentials and click "Login"

**Expected Results**:
- ✅ Error message: "Error connecting to server"
- ✅ Error toast notification shown
- ✅ NOT redirected to dashboard
- ✅ User stays on login page

---

### 6.2 Invalid Token

**Steps**:
1. Login successfully
2. Open DevTools Console
3. Clear token: `localStorage.removeItem('authToken')`
4. Refresh page

**Expected Results**:
- ✅ Redirected to login page
- ✅ Error message shown
- ✅ Cannot access dashboard

---

### 6.3 Expired Token

**Steps**:
1. Login successfully
2. Wait for token to expire (or manually set old token)
3. Try to perform an action (e.g., mark attendance)

**Expected Results**:
- ✅ 401 error received
- ✅ Auto logout triggered
- ✅ Redirected to login page
- ✅ Error message shown

---

### 6.4 Permission Denied

**Steps**:
1. Login as student
2. Try to access admin endpoint manually:
   ```javascript
   fetch('http://localhost:8080/api/admin/users', {
       headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` }
   })
   ```

**Expected Results**:
- ✅ 403 error received
- ✅ Error message: "You do not have permission"
- ✅ Error toast notification shown

---

## TEST 7: LOADING STATES

### 7.1 Button Loading

**Steps**:
1. On login page
2. Click "Login" button
3. Observe button state

**Expected Results**:
- ✅ Button shows spinner animation
- ✅ Button text changes to "Logging in..."
- ✅ Button is disabled
- ✅ After response, button returns to normal

---

### 7.2 Page Loading Overlay

**Steps**:
1. On student dashboard
2. Click "Mark Attendance"
3. Enter QR code and click "Mark"
4. Observe loading state

**Expected Results**:
- ✅ Full-page overlay appears
- ✅ Loading spinner shown
- ✅ "Marking attendance..." message displayed
- ✅ After response, overlay disappears

---

## TEST 8: FORM VALIDATION

### 8.1 Required Fields

**Steps**:
1. On registration page
2. Leave username empty
3. Click "Register"

**Expected Results**:
- ✅ Browser validation error shown
- ✅ Form not submitted
- ✅ Focus on empty field

---

### 8.2 Password Mismatch

**Steps**:
1. On registration page
2. Enter password: `Test@12345`
3. Enter confirm password: `Different@123`
4. Click "Register"

**Expected Results**:
- ✅ Error message: "Passwords do not match"
- ✅ Form not submitted

---

### 8.3 Invalid Email

**Steps**:
1. On registration page
2. Enter email: `invalid-email`
3. Click "Register"

**Expected Results**:
- ✅ Browser validation error shown
- ✅ Form not submitted

---

## TEST 9: TOAST NOTIFICATIONS

### 9.1 Success Toast

**Steps**:
1. Login successfully

**Expected Results**:
- ✅ Green toast notification appears
- ✅ Message: "Login successful!"
- ✅ Appears in top-right corner
- ✅ Auto-dismisses after 3 seconds

---

### 9.2 Error Toast

**Steps**:
1. Try to login with wrong password

**Expected Results**:
- ✅ Red toast notification appears
- ✅ Error message displayed
- ✅ Appears in top-right corner
- ✅ Auto-dismisses after 3 seconds

---

### 9.3 Info Toast

**Steps**:
1. Perform any action that shows info

**Expected Results**:
- ✅ Blue toast notification appears
- ✅ Info message displayed
- ✅ Appears in top-right corner

---

## TEST 10: DATA PERSISTENCE

### 10.1 Attendance Marked

**Steps**:
1. Mark attendance via QR code
2. Refresh page
3. Check if attendance still marked

**Expected Results**:
- ✅ Attendance persists in database
- ✅ Attendance visible after refresh
- ✅ Attendance percentage updated

---

### 10.2 User Created

**Steps**:
1. Create new user as admin
2. Logout
3. Login as new user

**Expected Results**:
- ✅ New user can login
- ✅ User data persists in database
- ✅ User profile loaded correctly

---

### 10.3 Leave Request Submitted

**Steps**:
1. Submit leave request as student
2. Logout
3. Login as teacher
4. Check pending leave requests

**Expected Results**:
- ✅ Leave request visible to teacher
- ✅ Leave request persists in database
- ✅ Can approve/reject leave request

---

## PERFORMANCE TESTING

### 11.1 Page Load Time

**Steps**:
1. Open DevTools Network tab
2. Load dashboard page
3. Check load time

**Expected Results**:
- ✅ Page loads in < 3 seconds
- ✅ API calls complete in < 1 second each
- ✅ No console errors

---

### 11.2 API Response Time

**Steps**:
1. Open DevTools Network tab
2. Perform action (e.g., mark attendance)
3. Check API response time

**Expected Results**:
- ✅ API response in < 500ms
- ✅ No timeout errors
- ✅ Consistent response times

---

## BROWSER COMPATIBILITY

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Chrome
- [ ] Mobile Safari

**Expected Results**:
- ✅ All features work on all browsers
- ✅ Responsive design works on mobile
- ✅ No console errors

---

## SUMMARY

**Total Tests**: 50+  
**Expected Pass Rate**: 100%  
**Time to Complete**: 30-45 minutes  

**If all tests pass**:
- ✅ System is ready for deployment
- ✅ All features working end-to-end
- ✅ Error handling working correctly
- ✅ Performance acceptable

**If any test fails**:
1. Check error message
2. Review backend logs
3. Check browser console
4. Verify API endpoint
5. Check database state

---

**Project**: Attendance Tracker System  
**Testing Date**: March 22, 2026  
**Status**: Ready for Testing  
