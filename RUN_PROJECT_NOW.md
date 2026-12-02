# ⚡ RUN PROJECT NOW - Super Simple

## 🎯 Just Copy These Commands

### Step 1: Open VS Code Terminal
Press: `Ctrl + `` (backtick key)

### Step 2: Run Backend
```bash
cd backend
./mvnw.cmd spring-boot:run
```

**Wait for:** `Started AttendanceApplication in X seconds`

### Step 3: Open New Terminal
Press: `Ctrl + Shift + `` 

### Step 4: Run Frontend
```bash
python -m http.server 5500
```

### Step 5: Open Browser
```
http://localhost:5500/index.html
```

### Step 6: Login
- Email: `admin@banasthali.in`
- Password: `admin123`

## ✅ Done! Project is running!

---

## 🗄️ View Database

Open: `http://localhost:8080/api/h2-console`

Enter:
- JDBC URL: `jdbc:h2:mem:attendance_db`
- Username: `sa`
- Password: (empty)

Click "Connect"

---

## 🔍 How It Works

```
Browser (HTML) → Backend (Java) → Database (H2)
     ↓              ↓                ↓
  Port 5500     Port 8080        In Memory
```

**That's it! Simple!** 🚀
