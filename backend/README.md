# Attendance Management System - Spring Boot Backend

## Overview
Spring Boot REST API backend for the Banasthali University Attendance Management System with MySQL database.

## Technology Stack
- **Framework**: Spring Boot 3.x
- **Database**: MySQL 8.0
- **Security**: Spring Security + JWT
- **ORM**: Spring Data JPA (Hibernate)
- **Build Tool**: Maven
- **Java Version**: 17+

## Project Structure
```
backend/
├── src/main/java/com/banasthali/attendance/
│   ├── AttendanceApplication.java
│   ├── config/
│   │   ├── SecurityConfig.java
│   │   └── CorsConfig.java
│   ├── controller/
│   │   ├── AuthController.java
│   │   ├── StudentController.java
│   │   ├── AttendanceController.java
│   │   └── AdminController.java
│   ├── model/
│   │   ├── User.java
│   │   ├── Student.java
│   │   ├── Parent.java
│   │   └── Attendance.java
│   ├── repository/
│   │   ├── UserRepository.java
│   │   ├── StudentRepository.java
│   │   ├── ParentRepository.java
│   │   └── AttendanceRepository.java
│   ├── service/
│   │   ├── AuthService.java
│   │   ├── StudentService.java
│   │   ├── AttendanceService.java
│   │   └── NotificationService.java
│   ├── dto/
│   │   ├── LoginRequest.java
│   │   ├── RegisterRequest.java
│   │   └── AttendanceResponse.java
│   └── security/
│       ├── JwtTokenProvider.java
│       └── JwtAuthenticationFilter.java
├── src/main/resources/
│   ├── application.properties
│   └── schema.sql
└── pom.xml
```

## Database Schema
See `schema.sql` for complete database structure.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Student
- `GET /api/student/profile` - Get student profile
- `GET /api/student/attendance` - Get attendance records
- `GET /api/student/statistics` - Get attendance statistics

### Attendance
- `POST /api/attendance/mark` - Mark attendance (Admin/Teacher only)
- `GET /api/attendance/date/{date}` - Get attendance by date
- `POST /api/attendance/bulk` - Bulk upload attendance

### Admin
- `GET /api/admin/pending-approvals` - Get pending user approvals
- `PUT /api/admin/approve/{userId}` - Approve user registration
- `PUT /api/admin/reject/{userId}` - Reject user registration
- `GET /api/admin/reports` - Generate reports

## Setup Instructions

### Prerequisites
- Java 17 or higher
- MySQL 8.0
- Maven 3.6+

### Database Setup
1. Create MySQL database:
```sql
CREATE DATABASE attendance_db;
```

2. Update `application.properties` with your MySQL credentials

### Running the Application
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The server will start on `http://localhost:8080`

## Environment Variables
```properties
DB_HOST=localhost
DB_PORT=3306
DB_NAME=attendance_db
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_key
```

## Testing
```bash
mvn test
```

## API Documentation
Once running, access Swagger UI at: `http://localhost:8080/swagger-ui.html`
