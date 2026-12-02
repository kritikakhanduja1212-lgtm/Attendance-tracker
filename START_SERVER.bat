@echo off
echo ========================================
echo Starting Attendance Management System
echo ========================================
echo.
echo Backend Server Starting...
echo Server will run on: http://localhost:8080/api
echo H2 Console: http://localhost:8080/api/h2-console
echo.
echo Admin Accounts:
echo 1. kritika@banasthali.in / 123456
echo 2. Lakshmi@banasthali.in / 123456
echo.
echo Test Accounts:
echo - Student: student@banasthali.in / student123
echo - Teacher: teacher@banasthali.in / teacher123
echo - Parent: parent@test.com / parent123
echo.
echo ========================================
echo.

cd backend
java -jar target/attendance-management-1.0.0.jar

pause
