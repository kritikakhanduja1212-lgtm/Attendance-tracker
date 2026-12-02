@echo off
title Attendance Tracker
color 0A
echo.
echo  Starting Attendance Tracker...
echo.

REM Kill any process on port 8080
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080" ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)

REM Start Backend
echo  [1/3] Starting Backend...
start "BACKEND" cmd /k "set JAVA_HOME=C:\Program Files\Java\jdk-17 && set PATH=%JAVA_HOME%\bin;%PATH% && cd /d C:\Users\kriti\OneDrive\Desktop\Attendance-tracker\backend && C:\Users\kriti\OneDrive\Desktop\Attendance-tracker\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run"

REM Wait for backend
echo  [2/3] Waiting for backend to start (30 seconds)...
timeout /t 30 /nobreak >nul

REM Start Frontend
echo  [3/3] Starting Frontend...
start "FRONTEND" powershell -ExecutionPolicy Bypass -NoExit -Command "$l=New-Object System.Net.HttpListener;$l.Prefixes.Add('http://localhost:8000/');$l.Start();Write-Host 'Frontend OK: http://localhost:8000' -ForegroundColor Green;$r='C:\Users\kriti\OneDrive\Desktop\Attendance-tracker';while($l.IsListening){$c=$l.GetContext();$p=$c.Request.Url.LocalPath;if($p-eq'/'){$p='/index.html'};$f=Join-Path $r $p.TrimStart('/');$rs=$c.Response;if(Test-Path $f -PathType Leaf){$b=[IO.File]::ReadAllBytes($f);$e=[IO.Path]::GetExtension($f);$rs.ContentType=switch($e){'.html'{'text/html'}'.css'{'text/css'}'.js'{'application/javascript'}default{'text/plain'}};$rs.ContentLength64=$b.Length;$rs.OutputStream.Write($b,0,$b.Length)}else{$rs.StatusCode=404};$rs.OutputStream.Close()}"

timeout /t 3 /nobreak >nul

REM Open Chrome
echo  Opening Chrome...
start chrome "http://localhost:8000/index.html"
timeout /t 1 /nobreak >nul
start chrome "http://localhost:8000/login-admin.html"
timeout /t 1 /nobreak >nul
start chrome "http://localhost:8000/login-student.html"
timeout /t 1 /nobreak >nul
start chrome "http://localhost:8000/login-teacher.html"
timeout /t 1 /nobreak >nul
start chrome "http://localhost:8000/login-parent.html"

echo.
echo  ========================================
echo   PROJECT IS RUNNING!
echo  ========================================
echo.
echo   Home     : http://localhost:8000
echo   Backend  : http://localhost:8080/api
echo   H2 DB    : http://localhost:8080/api/h2-console
echo.
echo   Admin    : admin / admin123
echo   Student  : student1 / student123
echo   Teacher  : teacher1 / teacher123
echo   Parent   : parent@test.com / parent123
echo.
echo   Close BACKEND and FRONTEND windows to stop.
echo  ========================================
pause
