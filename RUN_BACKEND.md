# 🚀 Run Backend - Simple Instructions

## Prerequisites

You need MySQL running. Choose ONE option:

### Option 1: Docker (Easiest - Recommended)
```bash
docker run --name mysql-attendance -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=attendance_db -p 3306:3306 -d mysql:8.0
```

### Option 2: Install MySQL with Homebrew
```bash
brew install mysql
brew services start mysql
mysql -u root -e "CREATE DATABASE attendance_db;"
```

## Run Backend

```bash
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

That's it! The server will start on `http://localhost:8080/api`

## Test It Works

```bash
curl http://localhost:8080/api/auth/health
```

## Open Frontend

Once backend is running, open in Chrome:
```bash
open register.html
```

Or manually:
1. Open Chrome
2. Press Cmd+O
3. Navigate to your project folder
4. Open `register.html`

## Full System Flow

1. **Backend**: Running on `http://localhost:8080/api` ✅
2. **Frontend**: Open `register.html` in Chrome
3. **Register**: Create a student or teacher account
4. **Wait**: Admin needs to approve (use admin login)
5. **Login**: Use your credentials
6. **Dashboard**: Access your role-specific dashboard

## Default Admin Credentials

- Username: `admin`
- Password: `admin123`
- Role: `ADMIN`

Use these to approve new registrations!
