# 🚀 Quick Start - 3 Simple Steps

## Step 1: Start Backend (Choose ONE method)

### Method A: Double-click the batch file (EASIEST)
```
Double-click: START_PROJECT.bat
```

### Method B: Use VS Code Terminal
```bash
cd backend
./mvnw.cmd spring-boot:run
```

### Method C: Use pre-built JAR (FASTEST)
```bash
cd backend
java -jar target/attendance-management-1.0.0.jar
```

**Wait for**: `Started AttendanceApplication in X seconds`

---

## Step 2: Start Frontend (Choose ONE method)

### Method A: VS Code Live Server (RECOMMENDED)
1. Install "Live Server" extension in VS Code
2. Right-click `index.html`
3. Click "Open with Live Server"
4. Browser opens at `http://127.0.0.1:5500/`

### Method B: Python HTTP Server
```bash
python -m http.server 5500
```
Then open: `http://localhost:5500/index.html`

### Method C: Direct File
Right-click `index.html` → Open with → Chrome/Firefox

---

## Step 3: Login and Test

### Open in Browser:
`http://127.0.0.1:5500/index.html`

### Test Login:
- **Admin**: admin@banasthali.in / admin123
- **Teacher**: teacher@banasthali.in / teacher123
- **Student**: student@banasthali.in / student123
- **Parent**: parent@gmail.com / parent123

---

## ✅ Verify Everything Works

### Check Backend:
Open: `http://localhost:8080/api/`
Should see: API response or welcome message

### Check Database:
Open: `http://localhost:8080/api/h2-console`
- JDBC URL: `jdbc:h2:mem:attendance_db`
- Username: `sa`
- Password: (empty)

### Check Frontend:
Open: `http://127.0.0.1:5500/index.html`
Should see: Home page with login buttons

---

## 🔧 Troubleshooting

### "Port 8080 already in use"
```bash
# Kill the process
netstat -ano | findstr :8080
taskkill /PID <PID_NUMBER> /F

# Then restart backend
cd backend
./mvnw.cmd spring-boot:run
```

### "Cannot connect to server"
1. Check if backend is running (look for terminal with Spring Boot logs)
2. Check URL is `http://localhost:8080/api/` (not https)
3. Restart backend: `Ctrl+C` then `./mvnw.cmd spring-boot:run`

### "CORS Error"
- Use Live Server or HTTP server
- Don't open HTML files directly (file://)

### "Java not found"
Download Java 17+: https://adoptium.net/

---

## 📱 All URLs

| Service | URL |
|---------|-----|
| Frontend Home | http://127.0.0.1:5500/index.html |
| Admin Login | http://127.0.0.1:5500/login-admin.html |
| Teacher Login | http://127.0.0.1:5500/login-teacher.html |
| Student Login | http://127.0.0.1:5500/login-student.html |
| Parent Login | http://127.0.0.1:5500/login-parent.html |
| Backend API | http://localhost:8080/api/ |
| H2 Database | http://localhost:8080/api/h2-console |

---

## 🎯 One-Line Commands

```bash
# Start everything (Windows)
START_PROJECT.bat

# Start backend only
cd backend && ./mvnw.cmd spring-boot:run

# Start frontend only (Python)
python -m http.server 5500

# Check if backend is running
curl http://localhost:8080/api/
```

---

## 💡 Pro Tips

1. **Keep backend terminal open** - Don't close it while using the app
2. **Use Live Server** - Best for frontend development
3. **Check browser console** - Press F12 to see errors
4. **Database resets on restart** - Data is in-memory by default
5. **Use smart card IDs** - Parents can login with: abmca, abbtbt, abmba

---

## 🆘 Need Help?

1. Read full guide: `PROJECT_SETUP_GUIDE.md`
2. Check backend logs in terminal
3. Check browser console (F12)
4. Verify both servers are running

---

## 🎉 Success!

If you see:
- ✅ Backend: "Started AttendanceApplication"
- ✅ Frontend: Home page loads
- ✅ Login: Can login as admin

**You're all set! Start using the application.**
