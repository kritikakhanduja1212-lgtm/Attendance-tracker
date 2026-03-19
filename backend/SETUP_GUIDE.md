# Spring Boot Backend - Setup Guide

## Prerequisites

1. **Java Development Kit (JDK) 17 or higher**
   - Download from: https://www.oracle.com/java/technologies/downloads/
   - Verify installation: `java -version`

2. **Maven 3.6+**
   - Download from: https://maven.apache.org/download.cgi
   - Verify installation: `mvn -version`

3. **MySQL 8.0+**
   - Download from: https://dev.mysql.com/downloads/mysql/
   - Or use Docker: `docker run --name mysql-attendance -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8.0`

4. **IDE (Optional but recommended)**
   - IntelliJ IDEA Community Edition
   - Eclipse IDE for Java Developers
   - VS Code with Java Extension Pack

---

## Step-by-Step Setup

### 1. Database Setup

**Option A: Manual MySQL Setup**
```sql
-- Login to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE attendance_db;

-- Create user (optional)
CREATE USER 'attendance_user'@'localhost' IDENTIFIED BY 'attendance_pass';
GRANT ALL PRIVILEGES ON attendance_db.* TO 'attendance_user'@'localhost';
FLUSH PRIVILEGES;

-- Exit MySQL
EXIT;
```

**Option B: Docker MySQL Setup**
```bash
# Run MySQL container
docker run --name mysql-attendance \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=attendance_db \
  -p 3306:3306 \
  -d mysql:8.0

# Verify container is running
docker ps
```

### 2. Configure Application Properties

Edit `backend/src/main/resources/application.properties`:

```properties
# Update these values according to your MySQL setup
spring.datasource.url=jdbc:mysql://localhost:3306/attendance_db
spring.datasource.username=root
spring.datasource.password=root

# JWT Secret (change this in production!)
jwt.secret=your-secret-key-change-this-in-production
```

### 3. Build the Project

```bash
cd backend

# Clean and install dependencies
mvn clean install

# Skip tests if needed
mvn clean install -DskipTests
```

### 4. Run the Application

**Option A: Using Maven**
```bash
mvn spring-boot:run
```

**Option B: Using JAR file**
```bash
# Build JAR
mvn clean package

# Run JAR
java -jar target/attendance-management-1.0.0.jar
```

**Option C: Using IDE**
- Open project in IntelliJ IDEA or Eclipse
- Right-click on `AttendanceApplication.java`
- Select "Run 'AttendanceApplication'"

### 5. Verify Installation

The application should start on `http://localhost:8080/api`

**Check health:**
```bash
curl http://localhost:8080/api/health
```

**Test default admin login:**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123",
    "role": "ADMIN"
  }'
```

---

## Connecting Frontend to Backend

### Update Frontend Auth Files

Replace localStorage-based authentication with API calls:

**1. Update `auth/AuthManager.js`:**

```javascript
class AuthManager {
    constructor() {
        this.apiUrl = 'http://localhost:8080/api';
    }

    async register(username, password, role, additionalData = {}) {
        try {
            const response = await fetch(`${this.apiUrl}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    password,
                    role: role.toUpperCase(),
                    email: additionalData.email || `${username}@banasthali.edu`,
                    ...additionalData
                })
            });

            const data = await response.json();
            
            if (data.success) {
                return {
                    success: true,
                    message: data.message
                };
            } else {
                return {
                    success: false,
                    message: data.message || 'Registration failed'
                };
            }
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                message: 'Network error. Please try again.'
            };
        }
    }

    async login(username, password, role) {
        try {
            const response = await fetch(`${this.apiUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    password,
                    role: role.toUpperCase()
                })
            });

            const data = await response.json();
            
            if (data.success && data.token) {
                // Store token and user info
                localStorage.setItem('auth_token', data.token);
                localStorage.setItem('user_info', JSON.stringify(data.user));
                
                return {
                    success: true,
                    user: data.user,
                    message: data.message
                };
            } else {
                return {
                    success: false,
                    message: data.message || 'Invalid credentials'
                };
            }
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                message: 'Network error. Please try again.'
            };
        }
    }

    logout() {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_info');
    }

    getCurrentUser() {
        const userInfo = localStorage.getItem('user_info');
        return userInfo ? JSON.parse(userInfo) : null;
    }

    getToken() {
        return localStorage.getItem('auth_token');
    }
}
```

**2. Enable CORS in Frontend**

Add this to your HTML files before loading scripts:
```html
<script>
    // API Configuration
    const API_BASE_URL = 'http://localhost:8080/api';
</script>
```

---

## Troubleshooting

### Issue: Port 8080 already in use
```bash
# Find process using port 8080
lsof -i :8080

# Kill the process
kill -9 <PID>

# Or change port in application.properties
server.port=8081
```

### Issue: MySQL connection refused
```bash
# Check if MySQL is running
sudo systemctl status mysql

# Start MySQL
sudo systemctl start mysql

# Or for Docker
docker start mysql-attendance
```

### Issue: Build fails
```bash
# Clean Maven cache
mvn clean

# Update dependencies
mvn dependency:purge-local-repository

# Rebuild
mvn clean install
```

### Issue: JWT token errors
- Ensure JWT secret is properly set in `application.properties`
- Check token expiration time
- Verify token is being sent in Authorization header

---

## Development Tips

### Hot Reload
Add Spring Boot DevTools dependency (already included) for automatic restart on code changes.

### Database GUI Tools
- **MySQL Workbench**: https://www.mysql.com/products/workbench/
- **DBeaver**: https://dbeaver.io/
- **phpMyAdmin**: For web-based management

### API Testing Tools
- **Postman**: https://www.postman.com/
- **Insomnia**: https://insomnia.rest/
- **cURL**: Command-line tool (built-in)

### Logging
Check logs in console or configure file logging:
```properties
logging.file.name=logs/application.log
logging.level.com.banasthali.attendance=DEBUG
```

---

## Next Steps

1. ✅ Backend is running
2. ✅ Database is connected
3. ✅ Default admin user created
4. 🔄 Update frontend to use API
5. 🔄 Test registration and login flow
6. 🔄 Implement remaining features

## Support

For issues or questions:
- Check API Documentation: `API_DOCUMENTATION.md`
- Review application logs
- Verify database connections
- Test with cURL commands first
