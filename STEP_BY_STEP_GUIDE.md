# 📚 Step-by-Step Guide - Backend & Database Explained

## 🎯 What You Need to Understand

### Your Project Has 2 Parts:

```
┌─────────────────────────────────────────────────────────┐
│                    YOUR PROJECT                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. FRONTEND (HTML/CSS/JavaScript)                     │
│     ├── index.html                                     │
│     ├── login-admin.html                               │
│     ├── dashboard-admin.html                           │
│     └── ... (all HTML files)                           │
│                                                         │
│  2. BACKEND (Java Spring Boot + H2 Database)           │
│     └── backend/                                       │
│         ├── Java code (handles requests)               │
│         └── H2 Database (stores data)                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🔄 How They Work Together

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│ Browser  │ ──────> │ Backend  │ ──────> │ Database │
│ (HTML)   │ Request │ (Java)   │  Query  │ (H2)     │
│          │ <────── │          │ <────── │          │
└──────────┘ Response└──────────┘  Data   └──────────┘

Example:
1. You click "Login" button in browser
2. Browser sends request to Backend (http://localhost:8080/api/auth/login)
3. Backend checks Database for user credentials
4. Database returns user data
5. Backend sends response back to Browser
6. Browser shows dashboard
```

---

## 📦 What is H2 Database?

### Simple Explanation:
- **H2 = A small database that runs inside your Java application**
- **In-Memory = Data stored in RAM (fast but temporary)**
- **No Installation Needed = Comes with your project**

### Think of it like:
```
┌─────────────────────────────────────┐
│         H2 Database                 │
├─────────────────────────────────────┤
│  Tables:                            │
│  ├── users (admin, teacher, etc)   │
│  ├── students (student info)       │
│  ├── attendance (attendance data)  │
│  ├── leave_requests (leave data)   │
│  └── notifications (messages)      │
└─────────────────────────────────────┘
```

### Two Modes:

**1. In-Memory Mode (Current - Default)**
```
✅ Fast
✅ No setup needed
❌ Data lost when you stop backend
```

**2. File Mode (Persistent)**
```
✅ Data saved to disk
✅ Data persists after restart
⚠️ Slightly slower
```

---

## 🚀 FASTEST WAY TO RUN - 3 COMMANDS

### Open VS Code Terminal (Ctrl + `)

### Command 1: Go to Backend Folder
```bash
cd backend
```

### Command 2: Start Backend
```bash
./mvnw.cmd spring-boot:run
```

**Wait for this message:**
```
Started AttendanceApplication in 5.123 seconds
```

### Command 3: Open New Terminal (Ctrl + Shift + `) and Start Frontend
```bash
python -m http.server 5500
```

**OR** Right-click `index.html` → Open with Live Server

### Command 4: Open Browser
```
http://localhost:5500/index.html
```

---

## 📊 Visual Step-by-Step

### STEP 1: Open VS Code
```
1. Open VS Code
2. File → Open Folder
3. Select: C:\Users\kriti\OneDrive\Desktop\Attendance-tracker
```

### STEP 2: Open Terminal in VS Code
```
Press: Ctrl + `
(or View → Terminal)
```

### STEP 3: Start Backend
```bash
# Type these commands:
cd backend
./mvnw.cmd spring-boot:run
```

**You'll see:**
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v3.x.x)

... lots of text ...

Started AttendanceApplication in 5.123 seconds (JVM running for 5.456)
```

**✅ Backend is now running!**

### STEP 4: Start Frontend (New Terminal)
```
Press: Ctrl + Shift + `
(opens new terminal)
```

**Option A: Python**
```bash
python -m http.server 5500
```

**Option B: Live Server**
```
1. Right-click index.html
2. Click "Open with Live Server"
```

### STEP 5: Open Browser
```
http://localhost:5500/index.html
```

---

## 🗄️ Understanding the Database

### What Happens When Backend Starts:

```
Step 1: Backend starts
   ↓
Step 2: H2 Database initializes in memory
   ↓
Step 3: Tables are created automatically
   ↓
Step 4: Default data is loaded (admin, teacher, student users)
   ↓
Step 5: Backend is ready to accept requests
```

### View Your Database:

**1. Open H2 Console:**
```
http://localhost:8080/api/h2-console
```

**2. Enter Connection Details:**
```
JDBC URL: jdbc:h2:mem:attendance_db
Username: sa
Password: (leave empty)
```

**3. Click "Connect"**

**4. You'll see tables:**
```sql
-- View all users
SELECT * FROM users;

-- View all students
SELECT * FROM students;

-- View attendance records
SELECT * FROM attendance;

-- View leave requests
SELECT * FROM leave_requests;
```

---

## 🔍 How Backend Processes Requests

### Example: Login Flow

```
┌─────────────────────────────────────────────────────────┐
│ 1. User enters email & password in browser              │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 2. JavaScript sends POST request to:                    │
│    http://localhost:8080/api/auth/login                 │
│    Body: {email: "admin@banasthali.in",                 │
│           password: "admin123",                          │
│           role: "ADMIN"}                                 │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 3. Backend receives request                             │
│    → AuthController.login() method is called            │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 4. Backend queries database:                            │
│    SELECT * FROM users                                   │
│    WHERE email = 'admin@banasthali.in'                  │
│    AND role = 'ADMIN'                                    │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 5. Database returns user data                           │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 6. Backend verifies password                            │
│    → If correct: Generate JWT token                     │
│    → If wrong: Return error                             │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 7. Backend sends response to browser:                   │
│    {success: true,                                       │
│     token: "eyJhbGciOiJIUzI1...",                       │
│     user: {username: "admin", role: "ADMIN"}}           │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 8. Browser stores token in localStorage                 │
│    → Redirects to dashboard-admin.html                  │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Backend File Structure Explained

```
backend/
├── src/main/java/com/banasthali/attendance/
│   ├── controller/          ← Handles HTTP requests
│   │   ├── AuthController.java      (login, register)
│   │   ├── AdminController.java     (admin operations)
│   │   ├── StudentController.java   (student operations)
│   │   └── TeacherController.java   (teacher operations)
│   │
│   ├── service/             ← Business logic
│   │   ├── AuthService.java
│   │   ├── AttendanceService.java
│   │   └── NotificationService.java
│   │
│   ├── repository/          ← Database queries
│   │   ├── UserRepository.java
│   │   ├── StudentRepository.java
│   │   └── AttendanceRepository.java
│   │
│   ├── model/               ← Data structures
│   │   ├── User.java
│   │   ├── Student.java
│   │   ├── Attendance.java
│   │   └── LeaveRequest.java
│   │
│   └── config/              ← Configuration
│       ├── SecurityConfig.java
│       └── CorsConfig.java
│
├── src/main/resources/
│   ├── application.properties  ← Database & server config
│   └── data.sql               ← Default data (admin, teacher, etc)
│
└── target/
    └── attendance-management-1.0.0.jar  ← Compiled application
```

---

## 🎯 What Each Component Does

### 1. Controller (Receives Requests)
```java
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        // Handle login request
        // Return token if successful
    }
}
```

### 2. Service (Business Logic)
```java
@Service
public class AuthService {
    
    public LoginResponse authenticate(String email, String password) {
        // Check if user exists
        // Verify password
        // Generate token
        // Return response
    }
}
```

### 3. Repository (Database Access)
```java
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByEmail(String email);
    List<User> findByRole(String role);
}
```

### 4. Model (Data Structure)
```java
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;
    
    private String username;
    private String email;
    private String password;
    private String role;
}
```

---

## 🔐 Database Tables Structure

### Users Table
```sql
CREATE TABLE users (
    user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    is_approved BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Students Table
```sql
CREATE TABLE students (
    student_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT,
    roll_no VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100),
    course VARCHAR(50),
    branch VARCHAR(50),
    semester INT,
    batch VARCHAR(20),
    phone VARCHAR(15),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

### Attendance Table
```sql
CREATE TABLE attendance (
    attendance_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    roll_no VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    subject_name VARCHAR(100),
    remarks VARCHAR(255),
    marked_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🧪 Test Your Setup

### Test 1: Check Backend is Running
```bash
# Open browser or use curl
http://localhost:8080/api/
```

**Expected:** Some response (not error)

### Test 2: Check Database Console
```bash
http://localhost:8080/api/h2-console
```

**Expected:** Login page appears

### Test 3: View Users in Database
```sql
-- In H2 Console, run:
SELECT * FROM users;
```

**Expected:** See admin, teacher, student users

### Test 4: Test Login API
```bash
# Use browser console or Postman
POST http://localhost:8080/api/auth/login
Body: {
  "email": "admin@banasthali.in",
  "password": "admin123",
  "role": "ADMIN"
}
```

**Expected:** Get token in response

---

## 🔄 Data Flow Example: Mark Attendance

```
1. Teacher opens dashboard-teacher.html
   ↓
2. Clicks "Mark Attendance"
   ↓
3. Selects students as Present/Absent
   ↓
4. Clicks "Submit Attendance"
   ↓
5. JavaScript sends POST request:
   POST http://localhost:8080/api/attendance/mark
   Body: {
     rollNo: "STU001",
     date: "2024-01-15",
     status: "PRESENT",
     subjectName: "CS 302"
   }
   ↓
6. Backend receives request
   → AttendanceController.markAttendance()
   ↓
7. Backend saves to database:
   INSERT INTO attendance (roll_no, date, status, subject_name)
   VALUES ('STU001', '2024-01-15', 'PRESENT', 'CS 302')
   ↓
8. Database confirms save
   ↓
9. Backend sends success response
   ↓
10. Browser shows "Attendance marked successfully"
```

---

## 💡 Key Concepts

### 1. API Endpoint
```
URL that backend listens to
Example: http://localhost:8080/api/auth/login
```

### 2. HTTP Methods
```
GET    → Retrieve data (e.g., get students list)
POST   → Create data (e.g., mark attendance)
PUT    → Update data (e.g., update profile)
DELETE → Delete data (e.g., delete user)
```

### 3. JWT Token
```
Secure token given after login
Used to authenticate future requests
Stored in browser's localStorage
```

### 4. CORS
```
Allows frontend (port 5500) to talk to backend (port 8080)
Already configured in backend
```

---

## 🎓 Summary

### What You Learned:

1. **Backend = Java Spring Boot application**
   - Handles all business logic
   - Manages database
   - Provides API endpoints

2. **Database = H2 in-memory database**
   - Stores all data (users, attendance, etc)
   - Automatically created when backend starts
   - Can view data at http://localhost:8080/api/h2-console

3. **How They Connect:**
   - Frontend sends HTTP requests
   - Backend processes requests
   - Database stores/retrieves data
   - Backend sends response
   - Frontend displays result

---

## 🚀 Quick Start Commands (Copy-Paste)

```bash
# Terminal 1: Start Backend
cd backend
./mvnw.cmd spring-bleshooting

| Problem | Solution |
|---------|----------|
| Port 8080 in use | `netstat -ano \| findstr :8080` then `taskkill /PID <PID> /F` |
| Java not found | Install Java 17+ from https://adoptium.net/ |
| Cannot connect | Check backend terminal for errors |
| CORS error | Use Live Server or Python server, not file:// |
| Database empty | Backend creates tables automatically on start |

---

**Now you understand how everything works! Start the project and test it! 🎉**
ed ✅ → Your project is running perfectly!**

---

## 🆘 Quick Trouboot:run

# Terminal 2: Start Frontend
python -m http.server 5500

# Browser: Open
http://localhost:5500/index.html

# Database Console: Open
http://localhost:8080/api/h2-console
```

---

## ✅ Success Checklist

- [ ] Backend terminal shows "Started AttendanceApplication"
- [ ] Can open http://localhost:8080/api/
- [ ] Can open http://localhost:8080/api/h2-console
- [ ] Can open http://localhost:5500/index.html
- [ ] Can login as admin (admin@banasthali.in / admin123)
- [ ] Can see admin dashboard

**If all check