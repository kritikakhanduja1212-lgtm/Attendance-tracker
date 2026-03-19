# Deployment Guide

## Prerequisites

- Node.js 14+ (for frontend development server)
- Java 11+ (for backend)
- Maven 3.6+ (for building backend)
- MySQL 5.7+ or PostgreSQL 10+ (for production database)
- Git

## Frontend Deployment

### Development Environment

```bash
# Start development server
python3 -m http.server 8000

# Or using Node.js
npx http-server -p 8000
```

### Production Build

```bash
# Minify CSS
# Use a CSS minifier tool or build process

# Minify JavaScript
# Use a JavaScript minifier tool or build process

# Optimize images
# Use image optimization tools

# Create production bundle
# Combine all assets into optimized files
```

### Deployment to Web Server

```bash
# Copy files to web server
scp -r ./* user@server:/var/www/attendance-tracker/

# Set permissions
chmod -R 755 /var/www/attendance-tracker/

# Configure web server (Nginx example)
server {
    listen 80;
    server_name attendance-tracker.example.com;
    
    root /var/www/attendance-tracker;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8080/api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Backend Deployment

### Build Backend

```bash
cd backend

# Build with Maven
./mvnw clean package

# Or on Windows
mvnw.cmd clean package
```

### Configure Production Database

```bash
# Update application.properties
spring.datasource.url=jdbc:mysql://db-server:3306/attendance_tracker
spring.datasource.username=db_user
spring.datasource.password=db_password
spring.jpa.hibernate.ddl-auto=validate
```

### Deploy Backend

```bash
# Copy JAR to server
scp backend/target/attendance-*.jar user@server:/opt/attendance-tracker/

# Create systemd service
sudo nano /etc/systemd/system/attendance-tracker.service

[Unit]
Description=Attendance Tracker Backend
After=network.target

[Service]
Type=simple
User=attendance
WorkingDirectory=/opt/attendance-tracker
ExecStart=/usr/bin/java -jar attendance-*.jar
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target

# Enable and start service
sudo systemctl enable attendance-tracker
sudo systemctl start attendance-tracker
```

### Configure HTTPS

```bash
# Install SSL certificate (Let's Encrypt example)
sudo certbot certonly --standalone -d attendance-tracker.example.com

# Update Nginx configuration
server {
    listen 443 ssl;
    server_name attendance-tracker.example.com;
    
    ssl_certificate /etc/letsencrypt/live/attendance-tracker.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/attendance-tracker.example.com/privkey.pem;
    
    # ... rest of configuration
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name attendance-tracker.example.com;
    return 301 https://$server_name$request_uri;
}
```

## Database Setup

### Create Database

```sql
-- MySQL
CREATE DATABASE attendance_tracker;
CREATE USER 'attendance_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON attendance_tracker.* TO 'attendance_user'@'localhost';
FLUSH PRIVILEGES;

-- PostgreSQL
CREATE DATABASE attendance_tracker;
CREATE USER attendance_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE attendance_tracker TO attendance_user;
```

### Initialize Schema

```bash
# Backend will automatically create schema on startup
# Or manually run schema.sql
mysql -u attendance_user -p attendance_tracker < backend/src/main/resources/schema.sql
```

## Environment Configuration

### Frontend Configuration

```javascript
// config.js
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080/api';
const NOTIFICATION_URL = process.env.NOTIFICATION_URL || 'http://localhost:8080/api/notifications/stream';
```

### Backend Configuration

```properties
# application.properties
spring.application.name=attendance-tracker
server.port=8080
server.servlet.context-path=/api

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/attendance_tracker
spring.datasource.username=attendance_user
spring.datasource.password=secure_password
spring.jpa.hibernate.ddl-auto=validate

# JWT
jwt.secret=your-secret-key-here
jwt.expiration=3600000

# CORS
cors.allowed-origins=http://localhost:8000,https://attendance-tracker.example.com
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
cors.allowed-headers=Content-Type,Authorization
```

## Monitoring and Logging

### Application Logging

```properties
# application.properties
logging.level.root=INFO
logging.level.com.banasthali.attendance=DEBUG
logging.file.name=logs/attendance-tracker.log
logging.file.max-size=10MB
logging.file.max-history=10
```

### Health Check

```bash
# Check backend health
curl http://localhost:8080/api/auth/health

# Expected response
{"status":"UP"}
```

### Performance Monitoring

```bash
# Monitor system resources
top -p $(pgrep -f attendance)

# Check logs
tail -f logs/attendance-tracker.log

# Monitor database
mysql -u attendance_user -p -e "SHOW PROCESSLIST;"
```

## Backup and Recovery

### Database Backup

```bash
# MySQL backup
mysqldump -u attendance_user -p attendance_tracker > backup_$(date +%Y%m%d).sql

# PostgreSQL backup
pg_dump -U attendance_user attendance_tracker > backup_$(date +%Y%m%d).sql
```

### Database Restore

```bash
# MySQL restore
mysql -u attendance_user -p attendance_tracker < backup_20240115.sql

# PostgreSQL restore
psql -U attendance_user attendance_tracker < backup_20240115.sql
```

### Application Backup

```bash
# Backup application files
tar -czf attendance-tracker-backup-$(date +%Y%m%d).tar.gz /opt/attendance-tracker/

# Backup configuration
tar -czf config-backup-$(date +%Y%m%d).tar.gz /etc/attendance-tracker/
```

## Scaling

### Horizontal Scaling

```bash
# Deploy multiple backend instances
# Use load balancer (Nginx, HAProxy)

# Load balancer configuration (Nginx)
upstream backend {
    server backend1:8080;
    server backend2:8080;
    server backend3:8080;
}

server {
    listen 80;
    location /api {
        proxy_pass http://backend;
    }
}
```

### Vertical Scaling

```bash
# Increase JVM heap size
export JAVA_OPTS="-Xmx2g -Xms2g"
java -jar attendance-tracker.jar
```

### Database Optimization

```sql
-- Create indexes
CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_attendance_date ON attendance(attendance_date);
CREATE INDEX idx_user_role ON user(role);

-- Analyze query performance
EXPLAIN SELECT * FROM attendance WHERE student_id = 1;
```

## Troubleshooting Deployment

### Backend Won't Start

```bash
# Check logs
tail -f logs/attendance-tracker.log

# Verify database connection
mysql -u attendance_user -p -h localhost -e "SELECT 1;"

# Check port availability
lsof -i :8080
```

### Frontend Not Loading

```bash
# Check web server logs
tail -f /var/log/nginx/error.log

# Verify file permissions
ls -la /var/www/attendance-tracker/

# Check CORS headers
curl -i http://localhost:8000/
```

### API Connection Issues

```bash
# Test API endpoint
curl -X GET http://localhost:8080/api/auth/health

# Check network connectivity
ping backend-server

# Verify firewall rules
sudo ufw status
```

## Security Checklist

- [ ] Enable HTTPS/SSL
- [ ] Set strong database password
- [ ] Configure firewall rules
- [ ] Enable authentication
- [ ] Set up rate limiting
- [ ] Enable audit logging
- [ ] Regular security updates
- [ ] Backup sensitive data
- [ ] Monitor access logs
- [ ] Set up alerts

## Post-Deployment

### Verify Installation

```bash
# Test student login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"student@example.com","password":"password","role":"STUDENT"}'

# Test teacher login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"teacher@example.com","password":"password","role":"TEACHER"}'

# Test admin login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@example.com","password":"password","role":"ADMIN"}'
```

### Create Initial Data

```bash
# Run data initialization script
mysql -u attendance_user -p attendance_tracker < backend/src/main/resources/data.sql
```

### User Acceptance Testing

- [ ] Test student dashboard
- [ ] Test teacher dashboard
- [ ] Test admin dashboard
- [ ] Test parent dashboard
- [ ] Test attendance marking
- [ ] Test report generation
- [ ] Test notifications
- [ ] Test offline mode

## Maintenance

### Regular Tasks

- Daily: Monitor logs and system health
- Weekly: Backup database
- Monthly: Review security logs
- Quarterly: Update dependencies
- Annually: Security audit

### Update Procedure

```bash
# Backup current version
cp -r /opt/attendance-tracker /opt/attendance-tracker-backup

# Build new version
cd /path/to/source
./mvnw clean package

# Stop service
sudo systemctl stop attendance-tracker

# Deploy new version
cp target/attendance-*.jar /opt/attendance-tracker/

# Start service
sudo systemctl start attendance-tracker

# Verify
curl http://localhost:8080/api/auth/health
```

## Support and Documentation

- API Documentation: See API_INTEGRATION_GUIDE.md
- Troubleshooting: See TROUBLESHOOTING.md
- Architecture: See design.md in .kiro/specs/dashboard-api-integration/
