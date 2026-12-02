# Complete Project Setup Guide - Attendance Tracker

## 🚀 Quick Start Commands

### Step 1: Open Project in VS Code
```bash
# Navigate to your project directory
cd "C:/Users/kriti/OneDrive/Desktop/Attendance-tracker"

# Open in VS Code
code .
```

---

## 📦 Backend Setup (Spring Boot + H2 Database)

### Option A: Using Maven Wrapper (Recommended - No Maven Installation Needed)

#### For Windows (PowerShell or CMD):
```bash
# Navigate to backend folder
cd backend

# Run the backend server
./mvnw.cmd spring-boot:run
```

#### For Windows (Git Bash):
```bash
# Navigate to backend folder
cd backend

# Run the backend server
./mvnw spring-boot:run
```

### Option B: Using Batch File (Easiest for Windows)
```bash
# Navigate to backend folder
cd backend

# Run the batch file
run.bat
```

### Option C: Using Pre-built JAR (Fastest)
```bash
# Navigate to backend folder
cd backend

# Run the JAR file directly
java -jar target/attendance-management-1.0.0.jar
```

---

## 🌐 Frontend Setup (HTML/CSS/JavaScript)

### Option 1: Using Live Server Extension (Recommended)

1. **Install Live Server Extension in VS Code**:
   - Press `Ctrl+Shift+X` to open Extensions
   - Search for "Live Server" by Ritwick Dey
   - Click Install

2. **Start Live Server**:
   - Right-click on `index.html`
   - Select "Open with Live Server"
   - Browser will open at `http://127.0.0.1:5500/index.html`

### Option 2: Using Python HTTP Server
```bash
# In project root directory (not backend folder)
python -m http.server 5500
```
Then open: `http://localhost:5500/index.html`

### Option 3: Using Node.js HTTP Server
```bash
# Install http-server globally (one time only)
npm install -g http-server

# Run server in project root
http-server -p 5500
```
Then open: `http://localhost:5500/index.html`

### Option 4: Direct File Access
Simply open `index.html` in your browser:
- Right-click `index.html` → Open with → Chrome/Firefox/Edge

---

## ✅ Verify Setup

### 1. Check Backend is Running
Open browser and visit:
- **API Health Check**: `http://localhost:8080/api/`
- **H2 Database Console**: `http://localhost:8080/api/h2-console`

### 2. Check Frontend is Running
Open browser and visit:
- **Home Page**: `http://127.0.0.1:5500/index.html` (or your server URL)

---

## 🗄️ Database Configuration

### Current Setup: H2 In-Memory Database
- **Type**: In-memory (data resets on restart)
- **JDBC URL**: `jdbc:h2:mem:attendance_db`
- **Username**: `sa`
- **Password**: (empty)
- **Console**: `http://localhost:8080/api/h2-console`

### Access H2 Console:
1. Open: `http://localhost:8080/api/h2-console`
2. Enter:
   - **JDBC URL**: `jdbc:h2:mem:attendance_db`
   - **Username**: `sa`
   - **Password**: (leave empty)
3. Click "Connect"

---

## 🔧 Troubleshooting Common Errors

### Error: "Port 8080 is already in use"

**Solution 1: Kill the process using port 8080**
```bash
# Windows CMD/PowerShell
netstat -ano | findstr :8080
taskkill /PID <PID_NUMBER> /F
```

**Solution 2: Change the port**
Edit `backend/src/main/resources/application.properties`:
```properties
server.port=8081
```
Then update frontend API URLs to `http://localhost:8081/api`

### Error: "Cannot connect to server"

**Check if backend is running:**
```bash
# Windows
netstat -ano | findstr :8080

# Should show something like:
# TCP    0.0.0.0:8080    0.0.0.0:0    LISTENING    12345
```

**If not running, start backend:**
```bash
cd backend
./mvnw.cmd spring-boot:run
```

### Error: "CORS policy blocked"

**Solution**: Make sure you're accessing frontend via:
- `http://127.0.0.1:5500` (Live Server)
- `http://localhost:5500` (HTTP Server)

**NOT via**:
- `file:///C:/Users/...` (Direct file access may have CORS issues)

### Error: "Maven not found"

**Solution**: Use Maven Wrapper (included in project):
```bash
# Windows
./mvnw.cmd spring-boot:run

# Linux/Mac
./mvnw spring-boot:run
```

### Error: "Java not found"

**Check Java installation:**
```bash
java -version
```

**If not installed, download Java 17 or higher:**
- Download: https://adoptium.net/
- Install and restart terminal

---

## 📝 Default Login Credentials

### Admin Account
- **Email**: `admin@banasthali.in`
- **Password**: `admin123`
- **URL**: `http://127.0.0.1:5500/login-admin.html`

### Teacher Account
- **Email**: `teacher@banasthali.in`
- **Password**: `teacher123`
- **URL**: `http://127.0.0.1:5500/login-teacher.html`

### Student Account
- **Email**: `student@banasthali.in`
- **Password**: `student123`
- **URL**: `http://127.0.0.1:5500/login-student.html`

### Parent Account
- **Email**: `parent@gmail.com`
- **Password**: `parent123`
- **URL**: `http://127.0.0.1:5500/login-parent.html`

**Smart Card IDs for Parent Login:**
- `abmca` - MCA students
- `abbtbt` - B.Tech students
- `abmba` - MBA students

---

## 🎯 Complete Startup Sequence

### Terminal 1: Start Backend
```bash
cd backend
./mvnw.cmd spring-boot:run
```

Wait for message: `Started AttendanceApplication in X seconds`

### Terminal 2: Start Frontend (if using Python)
```bash
# In project root (not backend folder)
python -m http.server 5500
```

### Or Use VS Code Live Server
- Right-click `index.html` → Open with Live Server

### Open Browser
Navigate to: `http://127.0.0.1:5500/index.html`

---

## 📊 Project Structure

```
Attendance-tracker/
├── backend/                    # Spring Boot Backend
│   ├── src/
│   │   └── main/
│   │       ├── java/          # Java source code
│   │       └── resources/     # Configuration files
│   ├── target/                # Compiled files
│   ├── mvnw.cmd              # Maven wrapper (Windows)
│   ├── mvnw                  # Maven wrapper (Linux/Mac)
│   ├── run.bat               # Quick start script
│   └── pom.xml               # Maven dependencies
│
├── api/                       # Frontend API services
├── auth/                      # Authentication modules
├── dashboard-admin.html       # Admin dashboard
├── dashboard-teacher.html     # Teacher dashboard
├── dashboard-student.html     # Student dashboard
├── dashboard-parent.html      # Parent dashboard
├── login-admin.html          # Admin login
├── login-teacher.html        # Teacher login
├── login-student.html        # Student login
├── login-parent.html         # Parent login
├── index.html                # Home page
└── dashboard-theme.css       # Shared styles
```

---

## 🔍 Testing the Application

### 1. Test Backend API
```bash
# Test health endpoint
curl http://localhost:8080/api/

# Test login endpoint
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@banasthali.in","password":"admin123","role":"ADMIN"}'
```

### 2. Test Frontend
1. Open `http://127.0.0.1:5500/index.html`
2. Click "Admin Login"
3. Enter credentials: `admin@banasthali.in` / `admin123`
4. Should redirect to admin dashboard

---

## 🛠️ Development Tools

### VS Code Extensions (Recommended)
1. **Live Server** - For frontend development
2. **Java Extension Pack** - For backend development
3. **Spring Boot Extension Pack** - Spring Boot support
4. **REST Client** - Test API endpoints

### Browser DevTools
- Press `F12` to open Developer Tools
- Check Console for JavaScript errors
- Check Network tab for API calls

---

## 📱 Access URLs

### Frontend URLs
- Home: `http://127.0.0.1:5500/index.html`
- Admin Login: `http://127.0.0.1:5500/login-admin.html`
- Teacher Login: `http://127.0.0.1:5500/login-teacher.html`
- Student Login: `http://127.0.0.1:5500/login-student.html`
- Parent Login: `http://127.0.0.1:5500/login-parent.html`

### Backend URLs
- API Base: `http://localhost:8080/api/`
- H2 Console: `http://localhost:8080/api/h2-console`
- Health Check: `http://localhost:8080/api/actuator/health` (if enabled)

---

## 🔄 Restart Instructions

### To Restart Backend:
1. Press `Ctrl+C` in backend terminal
2. Run: `./mvnw.cmd spring-boot:run`

### To Restart Frontend:
1. Stop Live Server (click "Port: 5500" in VS Code status bar)
2. Right-click `index.html` → Open with Live Server

---

## 💾 Database Persistence

### Current: In-Memory (Data Lost on Restart)
Data is stored in memory and lost when backend stops.

### To Enable Persistent Storage:
Edit `backend/src/main/resources/application.properties`:

```properties
# Change from:
spring.datasource.url=jdbc:h2:mem:attendance_db

# To:
spring.datasource.url=jdbc:h2:file:./data/attendance_db
```

This will save data to `backend/data/attendance_db.mv.db`

---

## 🎓 Features Available

### Admin Dashboard
- Manage teachers, students, parents
- Approve/reject user registrations
- View attendance reports
- Manage leave requests
- Send notifications
- Configure policies

### Teacher Dashboard
- View students
- Mark attendance (bulk)
- View attendance records
- Export reports
- View timetable

### Student Dashboard
- View attendance records
- Submit leave requests
- View timetable
- View leaderboard
- Check notifications

### Parent Dashboard
- View children's attendance
- View leave requests
- View timetable
- Check notifications
- Login with smart card IDs

---

## 📞 Support

### Check Logs
Backend logs appear in the terminal where you ran `mvnw.cmd spring-boot:run`

### Common Log Locations
- Backend: Terminal output
- Frontend: Browser Console (F12)

### Debug Mode
To enable detailed logging, edit `application.properties`:
```properties
logging.level.root=DEBUG
logging.level.com.banasthali.attendance=TRACE
```

---

## ✨ Quick Commands Reference

```bash
# Start Backend
cd backend && ./mvnw.cmd spring-boot:run

# Start Frontend (Python)
python -m http.server 5500

# Check if backend is running
curl http://localhost:8080/api/

# Kill process on port 8080 (Windows)
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Check Java version
java -version

# Check Maven version
./mvnw.cmd -version
```

---

## 🎉 Success Indicators

### Backend Started Successfully:
```
Started AttendanceApplication in 5.123 seconds (JVM running for 5.456)
```

### Frontend Started Successfully:
```
Serving HTTP on 0.0.0.0 port 5500 (http://0.0.0.0:5500/) ...
```

### Database Connected:
```
HikariPool-1 - Start completed.
```

---

## 🚨 Emergency Reset

If everything fails, try this complete reset:

```bash
# 1. Stop all servers (Ctrl+C in all terminals)

# 2. Clean backend
cd backend
./mvnw.cmd clean

# 3. Rebuild backend
./mvnw.cmd package -DskipTests

# 4. Start backend
./mvnw.cmd spring-boot:run

# 5. In new terminal, start frontend
cd ..
python -m http.server 5500
```

---

## 📧 Contact

If you encounter issues:
1. Check the error message in terminal/console
2. Verify all URLs are correct
3. Ensure both backend and frontend are running
4. Check browser console for errors (F12)

Good luck! 🚀
