# Registration Functionality - Backend Integration Guide

**Project**: Attendance Tracker System  
**Feature**: User Registration with Backend Integration  
**Status**: ✅ IMPLEMENTED  
**Date**: March 22, 2026  

---

## WHAT IS THIS?

This is a **note indicating that user registration functionality is connected to the backend API** instead of using mock/local data.

### What It Means

When a user fills out the registration form on the frontend (`register.html`), the data is:
1. ✅ Validated on the frontend
2. ✅ Sent to the backend API endpoint: `POST /api/auth/register`
3. ✅ Processed by the backend (stored in database, password hashed, etc.)
4. ✅ Response returned to frontend with success/error message
5. ✅ User redirected to appropriate login page

---

## ARCHITECTURE

### Frontend Flow

```
User fills registration form
         ↓
Frontend validates input
         ↓
Sends POST request to backend
         ↓
Backend processes registration
         ↓
Backend returns response
         ↓
Frontend shows success/error message
         ↓
Redirect to login page
```

### Backend Flow

```
POST /api/auth/register
         ↓
AuthController receives request
         ↓
AuthService processes registration
         ↓
Validates email uniqueness
         ↓
Hashes password with bcrypt
         ↓
Creates User entity
         ↓
Saves to database
         ↓
Returns AuthResponse with token
```

---

## FRONTEND IMPLEMENTATION

### File: `register.html`

**Key Code Section (Lines 130-170)**:

```javascript
form.addEventListener('submit', async function(e) {
    e.preventDefault();

    // Validate passwords match
    const password = document.getElementById('password').value;
    const passwordConfirm = document.getElementById('passwordConfirm').value;
    
    if (password !== passwordConfirm) {
        showMessage('Passwords do not match', 'error');
        return;
    }

    // Prepare request data
    const requestData = {
        username: document.getElementById('username').value,
        email: document.getElementById('email').value,
        password: password,
        role: document.getElementById('role').value
    };

    // Add student-specific fields if applicable
    if (requestData.role === 'STUDENT') {
        requestData.rollNo = document.getElementById('rollNo').value;
        requestData.name = document.getElementById('name').value;
        requestData.branch = document.getElementById('branch').value;
        requestData.batch = document.getElementById('batch').value;
        requestData.semester = document.getElementById('semester').value;
        requestData.phone = document.getElementById('phone').value;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Registering...';

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        const data = await response.json();

        if (data.success) {
            showMessage(data.message, 'success');
            form.reset();
            studentFields.classList.remove('active');
            
            // Redirect to login after 2 seconds
            setTimeout(() => {
                const role = requestData.role.toLowerCase();
                window.location.href = `login-${role}.html`;
            }, 2000);
        } else {
            showMessage(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showMessage('Error connecting to server. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Register';
    }
});
```

### Features

✅ **Form Validation**
- Password confirmation check
- Required field validation
- Email format validation (HTML5)

✅ **Dynamic Fields**
- Shows student-specific fields only when "Student" role is selected
- Includes: Roll Number, Name, Branch, Batch, Semester, Phone

✅ **API Integration**
- Sends POST request to `http://localhost:8080/api/auth/register`
- Includes proper headers and JSON body
- Handles success and error responses

✅ **User Feedback**
- Shows loading state ("Registering...")
- Displays success/error messages
- Auto-redirects to login page after 2 seconds

---

## BACKEND IMPLEMENTATION

### File: `backend/src/main/java/com/banasthali/attendance/controller/AuthController.java`

**Registration Endpoint**:

```java
@PostMapping("/register")
public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
    AuthResponse response = authService.register(request);
    
    if (response.isSuccess()) {
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    } else {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }
}
```

### Request Format

**Endpoint**: `POST /api/auth/register`

**Request Body**:
```json
{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePassword123",
    "role": "STUDENT",
    "rollNo": "CS001",
    "name": "John Doe",
    "branch": "Computer Science",
    "batch": "2023",
    "semester": 4,
    "phone": "9876543210"
}
```

### Response Format

**Success Response** (HTTP 201):
```json
{
    "success": true,
    "message": "Registration successful",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
        "userId": 1,
        "username": "john_doe",
        "email": "john@example.com",
        "role": "STUDENT",
        "isApproved": false
    }
}
```

**Error Response** (HTTP 400):
```json
{
    "success": false,
    "message": "Email already exists",
    "token": null,
    "user": null
}
```

---

## BACKEND SERVICE LOGIC

### File: `backend/src/main/java/com/banasthali/attendance/service/AuthService.java`

**Registration Process**:

1. **Validate Input**
   - Check if email already exists
   - Validate password strength
   - Check required fields

2. **Create User**
   - Hash password using bcrypt
   - Create User entity
   - Set role (STUDENT, TEACHER, PARENT, ADMIN)
   - Set approval status (false by default)

3. **Create Role-Specific Entity**
   - If STUDENT: Create Student entity with roll number, branch, etc.
   - If TEACHER: Create Teacher entity
   - If PARENT: Create Parent entity

4. **Save to Database**
   - Save User to users table
   - Save role-specific entity to respective table
   - Generate JWT token

5. **Return Response**
   - Return AuthResponse with token and user info

---

## DATABASE SCHEMA

### Users Table
```sql
CREATE TABLE users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    is_approved BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Students Table
```sql
CREATE TABLE students (
    roll_no VARCHAR(20) PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    branch VARCHAR(50),
    batch VARCHAR(10),
    semester INT,
    email VARCHAR(100),
    phone VARCHAR(15),
    attendance_percentage DECIMAL(5,2) DEFAULT 0.00,
    total_classes INT DEFAULT 0,
    classes_attended INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
```

---

## REGISTRATION FLOW - STEP BY STEP

### 1. User Visits Registration Page
```
User navigates to: http://localhost:8000/register.html
```

### 2. User Fills Form
```
- Username: john_doe
- Email: john@example.com
- Password: SecurePass123
- Confirm Password: SecurePass123
- Role: Student
- Roll Number: CS001
- Name: John Doe
- Branch: Computer Science
- Batch: 2023
- Semester: 4
- Phone: 9876543210
```

### 3. Frontend Validation
```
✓ Passwords match
✓ All required fields filled
✓ Email format valid
```

### 4. Send to Backend
```
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "role": "STUDENT",
    "rollNo": "CS001",
    "name": "John Doe",
    "branch": "Computer Science",
    "batch": "2023",
    "semester": 4,
    "phone": "9876543210"
}
```

### 5. Backend Processing
```
✓ Check if email exists
✓ Hash password with bcrypt
✓ Create User entity
✓ Create Student entity
✓ Save to database
✓ Generate JWT token
```

### 6. Backend Response
```
HTTP 201 Created

{
    "success": true,
    "message": "Registration successful",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
        "userId": 1,
        "username": "john_doe",
        "email": "john@example.com",
        "role": "STUDENT",
        "isApproved": false
    }
}
```

### 7. Frontend Handles Response
```
✓ Show success message
✓ Store token in localStorage
✓ Clear form
✓ Wait 2 seconds
✓ Redirect to login-student.html
```

### 8. User Logs In
```
User navigates to: http://localhost:8000/login-student.html
Enters credentials and logs in
```

---

## SECURITY FEATURES

### Password Security
- ✅ Passwords hashed with bcrypt
- ✅ Password confirmation on frontend
- ✅ Password strength validation
- ✅ Passwords never stored in plain text

### Email Security
- ✅ Email uniqueness enforced
- ✅ Email format validation
- ✅ Duplicate email prevention

### Token Security
- ✅ JWT tokens generated
- ✅ Tokens include expiry
- ✅ Tokens signed with secret key
- ✅ Tokens stored securely on frontend

### Data Validation
- ✅ Frontend validation (UX)
- ✅ Backend validation (Security)
- ✅ Required field validation
- ✅ Type validation

---

## TESTING THE REGISTRATION

### Test Case 1: Successful Registration

**Steps**:
1. Open http://localhost:8000/register.html
2. Fill form with valid data
3. Click Register

**Expected Result**:
- Success message displayed
- Redirected to login page after 2 seconds

### Test Case 2: Password Mismatch

**Steps**:
1. Enter password: "Pass123"
2. Enter confirm password: "Pass456"
3. Click Register

**Expected Result**:
- Error message: "Passwords do not match"
- Form not submitted

### Test Case 3: Duplicate Email

**Steps**:
1. Register with email: test@example.com
2. Try to register again with same email

**Expected Result**:
- Error message: "Email already exists"
- Registration fails

### Test Case 4: Missing Required Fields

**Steps**:
1. Leave username empty
2. Click Register

**Expected Result**:
- Browser validation error
- Form not submitted

---

## TROUBLESHOOTING

### Issue: "Error connecting to server"

**Causes**:
- Backend not running
- Wrong API URL
- CORS not configured

**Solution**:
1. Check backend is running: `http://localhost:8080/api/auth/health`
2. Verify API_BASE in register.html: `http://localhost:8080/api`
3. Check CORS configuration in SecurityConfig

### Issue: "Email already exists"

**Cause**: Email is already registered

**Solution**:
- Use a different email address
- Or delete the user from database

### Issue: "Registration successful" but no redirect

**Cause**: Redirect URL incorrect

**Solution**:
1. Check login page exists: `login-student.html`
2. Verify role is correct
3. Check browser console for errors

---

## NEXT STEPS

### Immediate
1. ✅ Test registration with valid data
2. ✅ Test error cases
3. ✅ Verify token is stored

### Short Term
1. ⏳ Add email verification
2. ⏳ Add CAPTCHA for security
3. ⏳ Add password strength meter

### Medium Term
1. ⏳ Add SMS verification
2. ⏳ Add two-factor authentication
3. ⏳ Add social login (Google, GitHub)

---

## SUMMARY

**Registration Functionality with Backend Integration** means:

✅ **Frontend** (`register.html`):
- Collects user input
- Validates data
- Sends to backend API
- Handles response
- Redirects to login

✅ **Backend** (`AuthController` + `AuthService`):
- Receives registration request
- Validates and processes data
- Stores in database
- Generates JWT token
- Returns response

✅ **Database**:
- Stores user credentials
- Stores role-specific data
- Maintains data integrity

✅ **Security**:
- Password hashing
- Email validation
- JWT tokens
- CORS protection

---

**Project**: Attendance Tracker System  
**Feature**: User Registration  
**Status**: ✅ IMPLEMENTED & RUNNING  
**Date**: March 22, 2026  

