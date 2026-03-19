# 🚀 START HERE - Run Your Backend

## ✅ What You Have
- ✅ Java 17 installed
- ❌ Maven not installed (but we have Maven Wrapper!)
- ❓ MySQL status unknown

## 📋 Quick Start (3 Steps)

### Step 1: Install and Start MySQL

**Option A: Using Homebrew**
```bash
# Install MySQL
brew install mysql

# Start MySQL
brew services start mysql

# Secure installation (set root password)
mysql_secure_installation
```

**Option B: Using Docker (Easier!)**
```bash
# Install Docker Desktop from: https://www.docker.com/products/docker-desktop

# Run MySQL container
docker run --name mysql-attendance \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=attendance_db \
  -p 3306:3306 \
  -d mysql:8.0

# Verify it's running
docker ps
```

### Step 2: Update Database Password

Edit `backend/src/main/resources/application.properties`:

```properties
# Change this line to match your MySQL password
spring.datasource.password=root
```

### Step 3: Run the Backend

```bash
cd backend

# Make wrapper executable
chmod +x mvnw

# Run using Maven Wrapper (no Maven installation needed!)
./mvnw clean install
./mvnw spring-boot:run
```

## 🎉 Success!

If you see this message, it's working:
```
==============================================
Attendance Management System API Started
Server running on: http://localhost:8080/api
==============================================
```

## 🧪 Test It

Open a new terminal and run:

```bash
# Test health endpoint
curl http://localhost:8080/api/auth/health

# Expected response:
# {"status":"UP","message":"Attendance Management API is running"}
```

## 🔐 Test Login with Default Admin

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123",
    "role": "ADMIN"
  }'
```

You should get a JWT token in the response!

## 📱 Connect Frontend

Once the backend is running, update your frontend files to use the API:

1. Open `register.html`
2. The AuthManager is already configured to use `http://localhost:8080/api`
3. Just open `register.html` in Chrome and try registering!

## ❌ Troubleshooting

### MySQL Connection Error
```bash
# Check if MySQL is running
brew services list | grep mysql

# Or for Docker:
docker ps | grep mysql

# Restart if needed:
brew services restart mysql
# Or:
docker restart mysql-attendance
```

### Port 8080 Already in Use
```bash
# Find what's using port 8080
lsof -i :8080

# Kill it:
kill -9 <PID>

# Or change port in application.properties:
server.port=8081
```

### Build Errors
```bash
# Clean everything and rebuild
./mvnw clean
rm -rf target
./mvnw clean install
```

## 📚 Next Steps

1. ✅ Backend running
2. 🔄 Open `register.html` in Chrome
3. 🔄 Register a new student account
4. 🔄 Login and test the system

## 🆘 Need Help?

Check these files:
- `QUICK_START.md` - Detailed setup guide
- `API_DOCUMENTATION.md` - All API endpoints
- `SETUP_GUIDE.md` - Complete setup instructions
- `INSTALL_MAVEN.md` - Maven installation guide

## 🎯 Current Status

Run this command to check everything:

```bash
echo "Java: $(java -version 2>&1 | head -n 1)"
echo "Maven Wrapper: $([ -f mvnw ] && echo 'Available' || echo 'Missing')"
echo "MySQL: $(docker ps | grep mysql > /dev/null && echo 'Running (Docker)' || echo 'Check manually')"
```
