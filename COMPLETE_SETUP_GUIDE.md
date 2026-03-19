# 🎯 Complete Setup Guide - Attendance Management System

## Current Status
- ✅ Java 17 installed
- ❌ Maven not installed (we have Maven Wrapper, so this is OK!)
- ❌ MySQL not installed
- ❌ Docker not installed

## 🚀 Quick Setup (Choose Your Path)

### Path A: Install MySQL with Homebrew (Recommended for Development)

```bash
# 1. Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 2. Install MySQL
brew install mysql

# 3. Start MySQL
brew services start mysql

# 4. Create database
mysql -u root -e "CREATE DATABASE attendance_db;"

# 5. Run backend
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

### Path B: Install Docker (Recommended for Easy Setup)

```bash
# 1. Download Docker Desktop
# Visit: https://www.docker.com/products/docker-desktop
# Download and install Docker Desktop for Mac

# 2. Start Docker Desktop (from Applications)

# 3. Run MySQL in Docker
docker run --name mysql-attendance \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=attendance_db \
  -p 3306:3306 \
  -d mysql:8.0

# 4. Run backend
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

### Path C: Use H2 In-Memory Database (No Installation, Testing Only)

This is the FASTEST way to get started, but data won't persist:

```bash
# 1. Update application.properties
cd backend/src/main/resources
```

Replace the MySQL configuration with H2:

```properties
# H2 Database (In-Memory - for testing only)
spring.datasource.url=jdbc:h2:mem:attendance_db
spring.datasource.driverClassName=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=

spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.h2.console.enabled=true
```

Then add H2 dependency to `pom.xml`:

```xml
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

```bash
# 2. Run backend
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

## 📱 After Backend is Running

### 1. Test Backend
```bash
curl http://localhost:8080/api/auth/health
```

Expected response:
```json
{"status":"UP","message":"Attendance Management API is running"}
```

### 2. Open Frontend
```bash
# Open register page in Chrome
open -a "Google Chrome" register.html
```

Or manually:
- Open Chrome
- Press `Cmd + O`
- Navigate to your project folder
- Select `register.html`

### 3. Test the Flow

**A. Register a Student:**
1. Open `register.html`
2. Fill in:
   - Username: `student1`
   - Email: `student1@banasthali.edu`
   - Password: `password123`
   - Confirm Password: `password123`
   - Role: Select "Student"
3. Click "Create Account"
4. You'll see: "Registration successful. Awaiting admin approval."

**B. Login as Admin to Approve:**
1. Open `login-teacher.html` (admin uses teacher login)
2. Login with:
   - Username: `admin`
   - Password: `admin123`
3. Go to admin panel and approve the student

**C. Login as Student:**
1. Open `login-student.html`
2. Login with:
   - Username: `student1`
   - Password: `password123`
3. Access student dashboard

## 🎯 Recommended: Path A (MySQL with Homebrew)

This is the best for development:

```bash
# Step 1: Install MySQL
brew install mysql

# Step 2: Start MySQL
brew services start mysql

# Step 3: Verify MySQL is running
brew services list | grep mysql

# Step 4: Create database
mysql -u root -e "CREATE DATABASE attendance_db;"

# Step 5: Go to backend folder
cd backend

# Step 6: Make Maven Wrapper executable
chmod +x mvnw

# Step 7: Build and run
./mvnw clean install
./mvnw spring-boot:run
```

## 🆘 Troubleshooting

### MySQL Won't Start
```bash
# Check status
brew services list

# Restart
brew services restart mysql

# Check logs
tail -f /usr/local/var/mysql/*.err
```

### Port 8080 in Use
```bash
# Find what's using it
lsof -i :8080

# Kill it
kill -9 <PID>
```

### Build Fails
```bash
cd backend
./mvnw clean
rm -rf target
./mvnw clean install
```

## 📊 System Architecture

```
Frontend (HTML/JS)  →  Backend (Spring Boot)  →  Database (MySQL)
   Port: file://         Port: 8080                Port: 3306
```

## ✅ Success Checklist

- [ ] MySQL/Docker installed and running
- [ ] Backend starts without errors
- [ ] Health endpoint responds
- [ ] Can register a user
- [ ] Can login as admin
- [ ] Can approve users
- [ ] Can login as student/teacher

## 🎓 What You've Built

1. **Frontend**: HTML/CSS/JS with authentication
2. **Backend**: Spring Boot REST API
3. **Database**: MySQL with proper schema
4. **Security**: JWT tokens, BCrypt passwords
5. **Features**: Registration, Login, Role-based access

## 📚 Documentation

- `backend/START_HERE.md` - Quick start
- `backend/API_DOCUMENTATION.md` - All API endpoints
- `backend/SETUP_GUIDE.md` - Detailed setup
- `RUN_BACKEND.md` - Simple run instructions

## 🚀 Next Steps

Once everything is running:
1. Create dashboard pages for students and teachers
2. Implement attendance marking
3. Add parent portal
4. Integrate email/WhatsApp notifications
5. Add reporting features

Choose your path above and let's get started! 🎉
