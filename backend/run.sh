#!/bin/bash

echo "=========================================="
echo "Attendance Management System - Backend"
echo "=========================================="
echo ""

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "❌ Java is not installed. Please install Java 17 or higher."
    echo "Download from: https://www.oracle.com/java/technologies/downloads/"
    exit 1
fi

# Check Java version
JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}' | cut -d'.' -f1)
if [ "$JAVA_VERSION" -lt 17 ]; then
    echo "❌ Java version must be 17 or higher. Current version: $JAVA_VERSION"
    exit 1
fi

echo "✅ Java version: $(java -version 2>&1 | head -n 1)"
echo ""

# Check if Maven is installed
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven is not installed. Please install Maven 3.6 or higher."
    echo "Download from: https://maven.apache.org/download.cgi"
    exit 1
fi

echo "✅ Maven version: $(mvn -version | head -n 1)"
echo ""

# Check if MySQL is running
echo "Checking MySQL connection..."
if command -v mysql &> /dev/null; then
    if mysql -u root -proot -e "SELECT 1" &> /dev/null; then
        echo "✅ MySQL is running"
    else
        echo "⚠️  MySQL connection failed. Please check your MySQL credentials in application.properties"
    fi
else
    echo "⚠️  MySQL client not found. Make sure MySQL server is running."
fi

echo ""
echo "=========================================="
echo "Building and running the application..."
echo "=========================================="
echo ""

# Clean and build
echo "📦 Building project..."
mvn clean install -DskipTests

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build successful!"
    echo ""
    echo "🚀 Starting Spring Boot application..."
    echo "   Server will be available at: http://localhost:8080/api"
    echo ""
    echo "   Press Ctrl+C to stop the server"
    echo ""
    mvn spring-boot:run
else
    echo ""
    echo "❌ Build failed. Please check the error messages above."
    exit 1
fi
