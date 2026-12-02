@echo off
echo ========================================
echo   Attendance Tracker - Quick Start
echo ========================================
echo.

echo [1/3] Checking Java installation...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Java is not installed!
    echo Please install Java 17 or higher from: https://adoptium.net/
    pause
    exit /b 1
)
echo ✓ Java is installed
echo.

echo [2/3] Starting Backend Server...
echo Please wait, this may take 30-60 seconds...
echo.
cd backend
start "Backend Server" cmd /k "./mvnw.cmd spring-boot:run"
echo ✓ Backend server starting in new window...
echo.

echo [3/3] Waiting for backend to start (30 seconds)...
timeout /t 30 /nobreak >nul
echo.

echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Backend Server: http://localhost:8080/api/
echo H2 Database Console: http://localhost:8080/api/h2-console
echo.
echo NEXT STEPS:
echo 1. Open VS Code
echo 2. Right-click on 'index.html'
echo 3. Select 'Open with Live Server'
echo 4. Browser will open at http://127.0.0.1:5500/
echo.
echo OR use Python:
echo   python -m http.server 5500
echo   Then open: http://localhost:5500/index.html
echo.
echo Default Login Credentials:
echo   Admin: admin@banasthali.in / admin123
echo   Teacher: teacher@banasthali.in / teacher123
echo   Student: student@banasthali.in / student123
echo   Parent: parent@gmail.com / parent123
echo.
echo Press any key to open frontend setup instructions...
pause >nul

echo.
echo Opening project in VS Code...
cd ..
code .

echo.
echo ========================================
echo   Instructions:
echo ========================================
echo 1. In VS Code, install 'Live Server' extension
echo 2. Right-click 'index.html'
echo 3. Click 'Open with Live Server'
echo 4. Your browser will open automatically
echo.
echo Backend is running in the other window.
echo Do NOT close that window!
echo.
pause
