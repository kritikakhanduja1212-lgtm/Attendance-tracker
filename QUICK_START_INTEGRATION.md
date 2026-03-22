# ⚡ QUICK START - FRONTEND-BACKEND INTEGRATION

**Project**: Attendance Tracker System  
**Date**: March 22, 2026  
**Status**: Ready to Test  

---

## 30-SECOND OVERVIEW

✅ **Backend**: 116 API endpoints running on port 8080  
✅ **Frontend**: Modern UI with real API integration  
✅ **Authentication**: JWT-based login/register  
✅ **Dashboards**: All 4 dashboards load real data  
✅ **Error Handling**: Complete with user feedback  

---

## START HERE

### 1. Start Backend
```bash
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8080/api
```

### 2. Open Frontend
```
http://localhost:8000/index.html
```

### 3. Test Registration
```
1. Click "Register"
2. Fill form (any valid data)
3. Click "Register"
4. Redirected to login page
```

### 4. Test Login
```
1. Enter email and password from registration
2. Click "Login"
3. Redirected to dashboard
4. See real data loaded from API
```

---

## KEY FILES

### API Services (Use These)
```javascript
// Authentication
authService.login(email, password, role)
authService.logout()
authService.getProfile()

// Student Operations
studentService.getProfile()
studentService.getAttendanceStatistics(rollNo)
studentService.markAttendanceViaQR(qrCode, rollNo)
studentService.getLeaderboard()

// Teacher Operations
teacherService.getAssignedStudents()
teacherService.markAttendance(rollNo, subjectId, date, status)
teacherService.generateQRCode(subjectId)

// Admin Operations
adminService.getPendingApprovals()
adminService.approveUser(userId)
adminService.getAllUsers()

// Parent Operations
parentService.getChildren()
parentService.getChildAttendance(childId)

// UI Utilities
UIHelper.showToast(message, type)
UIHelper.showLoadingOverlay(message)
UIHelper.hideLoadingOverlay()
UIHelper.showFormError(fieldId, message)
```

### Login Pages (Updated)
- `login-student.html` - Uses AuthService
- `login-teacher.html` - Uses AuthService
- `login-admin.html` - Uses AuthService

### Dashboards (Updated)
- `dashboard-student.html` - Loads real student data
- `dashboard-teacher.html` - Loads real teacher data
- `dashboard-admin.html` - Loads real admin data
- `dashboard-parent.html` - Loads real parent data

---

## COMMON TASKS

### Add New API Call to Dashboard

**Step 1**: Create method in service
```javascript
// In StudentService.js
async getMyData() {
    try {
        const response = await this.api.get('/students/my-data');
        return { success: true, data: response };
    } catch (error) {
        return { success: false, message: error.message };
    }
}
```

**Step 2**: Call from dashboard
```javascript
// In dashboard HTML
const result = await studentService.getMyData();
if (result.success) {
    document.getElementById('myDataElement').textContent = result.data.value;
}
```

### Show Loading State

```javascript
// Show loading
UIHelper.showLoadingOverlay('Loading data...');

// Do API call
const result = await studentService.getProfile();

// Hide loading
UIHelper.hideLoadingOverlay();

// Show result
if (result.success) {
    UIHelper.showToast('Data loaded!', 'success');
} else {
    UIHelper.showToast(result.message, 'error');
}
```

### Handle Form Submission

```javascript
// Clear previous errors
UIHelper.clearFormErrors('myForm');

// Disable form
UIHelper.disableForm('myForm');

// Show loading
UIHelper.setButtonLoading(submitBtn, true);

try {
    // Make API call
    const result = await studentService.submitData(formData);
    
    if (result.success) {
        UIHelper.showToast('Success!', 'success');
        // Reset form
        document.getElementById('myForm').reset();
    } else {
        UIHelper.showToast(result.message, 'error');
    }
} catch (error) {
    UIHelper.showToast('Error: ' + error.message, 'error');
} finally {
    // Enable form
    UIHelper.enableForm('myForm');
    UIHelper.setButtonLoading(submitBtn, false);
}
```

---

## TESTING CHECKLIST

### Quick Test (5 minutes)
- [ ] Backend running on port 8080
- [ ] Frontend loads on port 8000
- [ ] Can register new user
- [ ] Can login with credentials
- [ ] Dashboard loads with real data
- [ ] Can logout

### Full Test (30 minutes)
- [ ] Register as student, teacher, admin, parent
- [ ] Login as each role
- [ ] Verify dashboard data loads
- [ ] Test error handling (wrong password)
- [ ] Test loading states
- [ ] Test toast notifications
- [ ] Test form validation

### Comprehensive Test (2 hours)
- See `INTEGRATION_TESTING_GUIDE.md`

---

## TROUBLESHOOTING

### "Error connecting to server"
```
✓ Check backend is running: http://localhost:8080/api
✓ Check frontend is on port 8000
✓ Check network tab in DevTools
✓ Check browser console for errors
```

### "Invalid credentials"
```
✓ Verify email/password are correct
✓ Check user was created in registration
✓ Check database has user record
✓ Try registering new user
```

### "Token expired"
```
✓ Logout and login again
✓ Clear localStorage: localStorage.clear()
✓ Refresh page
✓ Check backend logs
```

### "Permission denied"
```
✓ Verify user role is correct
✓ Check user is approved (admin approval)
✓ Verify endpoint requires correct role
✓ Check backend security config
```

### Dashboard shows no data
```
✓ Check API calls in Network tab
✓ Check API response status (200, 401, 500)
✓ Check browser console for errors
✓ Check backend logs
✓ Verify user is authenticated
```

---

## API ENDPOINTS QUICK REFERENCE

### Authentication
```
POST /api/auth/register
POST /api/auth/login
GET /api/auth/profile
POST /api/auth/logout
```

### Student
```
GET /api/students/profile
GET /api/students/attendance
GET /api/students/attendance/statistics
POST /api/students/attendance/qr-scan
GET /api/students/leaderboard
GET /api/students/notifications
```

### Teacher
```
GET /api/teachers/students
POST /api/teachers/attendance/mark
POST /api/teachers/qrcode/generate
GET /api/teachers/attendance
GET /api/teachers/statistics
```

### Admin
```
GET /api/admin/approvals/pending
POST /api/admin/approvals/{id}/approve
GET /api/admin/users
POST /api/admin/users
GET /api/admin/statistics
```

### Parent
```
GET /api/parents/children
GET /api/parents/children/{id}/attendance
GET /api/parents/profile
```

---

## BROWSER DEVTOOLS TIPS

### Check Authentication
```javascript
// Console
console.log(localStorage.getItem('authToken')); // JWT token
console.log(localStorage.getItem('user')); // User object
```

### Check API Calls
```
1. Open DevTools (F12)
2. Go to Network tab
3. Perform action (login, mark attendance, etc.)
4. See API calls and responses
5. Check status codes (200, 401, 500)
```

### Check Errors
```
1. Open DevTools (F12)
2. Go to Console tab
3. Look for red error messages
4. Check error details
5. Search for error in code
```

### Check Performance
```
1. Open DevTools (F12)
2. Go to Network tab
3. Check load times for each request
4. Look for slow requests (> 1 second)
5. Check page load time (should be < 3 seconds)
```

---

## COMMON ERRORS & FIXES

| Error | Cause | Fix |
|-------|-------|-----|
| "Cannot read property 'get' of undefined" | apiClient not loaded | Add `<script src="api/ApiClient.js"></script>` |
| "authService is not defined" | AuthService not loaded | Add `<script src="api/AuthService.js"></script>` |
| "UIHelper is not defined" | UIHelper not loaded | Add `<script src="api/UIHelper.js"></script>` |
| "401 Unauthorized" | Token invalid/expired | Logout and login again |
| "403 Forbidden" | User doesn't have permission | Check user role and approval status |
| "404 Not Found" | Endpoint doesn't exist | Check endpoint URL in service |
| "500 Internal Server Error" | Backend error | Check backend logs |
| "Network error" | Backend not running | Start backend on port 8080 |

---

## NEXT STEPS

### Immediate
1. ✅ Start backend
2. ✅ Open frontend
3. ✅ Test registration and login
4. ✅ Verify dashboard data loads
5. ✅ Run quick test (5 minutes)

### Short Term
1. ⏳ Run full test (30 minutes)
2. ⏳ Run comprehensive test (2 hours)
3. ⏳ Fix any issues found
4. ⏳ Deploy to staging

### Medium Term
1. ⏳ Deploy to production
2. ⏳ Monitor for issues
3. ⏳ Gather user feedback
4. ⏳ Plan Phase 2 features

---

## SUPPORT RESOURCES

### Documentation
- `FRONTEND_BACKEND_INTEGRATION_COMPLETE.md` - Full integration guide
- `INTEGRATION_TESTING_GUIDE.md` - Detailed testing procedures
- `API_ENDPOINTS_REFERENCE.md` - All 116 endpoints
- `PROJECT_COMPLETION_STATUS.md` - Project status

### Code Files
- `api/ApiClient.js` - Central API client
- `api/AuthService.js` - Authentication
- `api/StudentService.js` - Student operations
- `api/TeacherService.js` - Teacher operations
- `api/AdminService.js` - Admin operations
- `api/ParentService.js` - Parent operations
- `api/UIHelper.js` - UI utilities
- `api/DashboardIntegration.js` - Dashboard integration

### Backend
- `backend/src/main/java/com/banasthali/attendance/` - Java source code
- `backend/src/main/resources/schema.sql` - Database schema
- `backend/pom.xml` - Maven dependencies

---

## QUICK COMMANDS

```bash
# Start backend
cd backend && ./mvnw spring-boot:run

# Open frontend
open http://localhost:8000/index.html

# Check backend status
curl http://localhost:8080/api/auth/profile

# View backend logs
tail -f backend/logs/application.log

# Clear browser cache
# Chrome: Ctrl+Shift+Delete
# Firefox: Ctrl+Shift+Delete
# Safari: Cmd+Shift+Delete

# Clear localStorage
# Console: localStorage.clear()
```

---

## SUCCESS INDICATORS

✅ **Backend Running**
- Port 8080 accessible
- API endpoints responding
- Database initialized

✅ **Frontend Working**
- Pages loading
- API calls successful
- Data displaying

✅ **Integration Complete**
- Login working
- Dashboard data loading
- Error handling working
- Loading states visible

✅ **Ready for Testing**
- All features accessible
- No console errors
- Performance acceptable

---

**Project**: Attendance Tracker System  
**Status**: Ready to Test  
**Date**: March 22, 2026  
**Next**: Run comprehensive testing  
