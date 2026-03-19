# Quick Start Guide

## Prerequisites Check

Before running, ensure you have:
- ✅ Java 17+ installed (`java -version`)
- ✅ Maven 3.6+ installed (`mvn -version`)
- ✅ MySQL 8.0+ running

## Step 1: Setup MySQL Database

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE attendance_db;

# Exit
EXIT;
```

## Step 2: Configure Database Connection

Edit `src/main/resources/application.properties`:

```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

## Step 3: Run the Backend

### Option A: Using the run script (Recommended)

**On macOS/Linux:**
```bash
cd backend
chmod +x run.sh
./run.sh
```

**On Windows:**
```cmd
cd backend
run.bat
```

### Option B: Using Maven directly

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### Option C: Using IDE

1. Open `backend` folder in IntelliJ IDEA or Eclipse
2. Wait for Maven dependencies to download
3. Right-click `AttendanceApplication.java`
4. Select "Run 'AttendanceApplication'"

## Step 4: Verify It's Running

Open browser or use curl:
```bash
curl http://localhost:8080/api/auth/health
```

Expected response:
```json
{
  "status": "UP",
  "message": "Attendance Management API is running"
}
```

## Step 5: Test with Default Admin

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123",
    "role": "ADMIN"
  }'
```

## Common Issues

### Issue: Port 8080 already in use
**Solution:** Change port in `application.properties`:
```properties
server.port=8081
```

### Issue: MySQL connection refused
**Solution:** 
1. Check if MySQL is running: `sudo systemctl status mysql` (Linux) or check Services (Windows)
2. Verify credentials in `application.properties`
3. Ensure database `attendance_db` exists

### Issue: Build fails
**Solution:**
```bash
mvn clean
mvn dependency:purge-local-repository
mvn clean install
```

## Next Steps

Once the backend is running:

1. ✅ Backend API is live at `http://localhost:8080/api`
2. 🔄 Update frontend to connect to API
3. 🔄 Test registration and login
4. 🔄 Implement remaining features

## API Endpoints

See `API_DOCUMENTATION.md` for complete API reference.

Quick test endpoints:
- Health: `GET /auth/health`
- Register: `POST /auth/register`
- Login: `POST /auth/login`

## Stopping the Server

Press `Ctrl+C` in the terminal where the server is running.
