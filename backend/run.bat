@echo off
echo ==========================================
echo Attendance Management System - Backend
echo ==========================================
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo X Java is not installed. Please install Java 17 or higher.
    echo Download from: https://www.oracle.com/java/technologies/downloads/
    pause
    exit /b 1
)

echo [OK] Java is installed
java -version
echo.

REM Check if Maven is installed
mvn -version >nul 2>&1
if %errorlevel% neq 0 (
    echo X Maven is not installed. Please install Maven 3.6 or higher.
    echo Download from: https://maven.apache.org/download.cgi
    pause
    exit /b 1
)

echo [OK] Maven is installed
mvn -version | findstr "Apache Maven"
echo.

echo ==========================================
echo Building and running the application...
echo ==========================================
echo.

REM Clean and build
echo Building project...
call mvn clean install -DskipTests

if %errorlevel% equ 0 (
    echo.
    echo [OK] Build successful!
    echo.
    echo Starting Spring Boot application...
    echo    Server will be available at: http://localhost:8080/api
    echo.
    echo    Press Ctrl+C to stop the server
    echo.
    call mvn spring-boot:run
) else (
    echo.
    echo X Build failed. Please check the error messages above.
    pause
    exit /b 1
)
