# How to Start the Backend Server

## ✅ Backend is Currently Running!

Your backend server is now running at: **http://localhost:8080/api**

## Access H2 Console

1. Open your browser and go to: **http://localhost:8080/api/h2-console**

2. Use these connection details:
   - **JDBC URL**: `jdbc:h2:mem:attendance_db`
   - **Username**: `sa`
   - **Password**: (leave empty)
   - **Driver Class**: `org.h2.Driver`

3. Click "Connect"

## Test Users Created

The system has automatically created these test accounts:

- **Admin**: admin@banasthali.in / admin123
- **Student**: student@banasthali.in / student123
- **Teacher**: teacher@banasthali.in / teacher123
- **Parent**: parent@test.com / parent123

## If You Need to Restart the Backend

### Step 1: Check if port 8080 is in use
```bash
netstat -ano | findstr :8080
```

### Step 2: If port is in use, kill the process
```bash
taskkill /F /PID <process_id>
```
Replace `<process_id>` with the number from Step 1.

### Step 3: Start the backend
```bash
cd backend
$env:JAVA_HOME="C:\Program Files\Java\jdk-17"
./mvnw.cmd spring-boot:run
```

## API Endpoints

All endpoints are prefixed with `/api`:

- Auth: `http://localhost:8080/api/auth/login`
- Students: `http://localhost:8080/api/students`
- Teachers: `http://localhost:8080/api/teachers`
- Admin: `http://localhost:8080/api/admin`
- H2 Console: `http://localhost:8080/api/h2-console`

## Troubleshooting

### "Port 8080 already in use"
Follow Steps 1-2 above to kill the existing process.

### "JAVA_HOME not found"
Make sure Java 17 is installed. Check with:
```bash
java -version
```

### Database not showing data
The database is in-memory (mem:attendance_db), so data is lost when the server stops. Test data is recreated on each startup.
