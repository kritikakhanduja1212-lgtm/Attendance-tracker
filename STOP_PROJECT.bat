@echo off
title Stop Project
echo Stopping project servers...
taskkill /FI "WINDOWTITLE eq BACKEND*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq FRONTEND*" /F >nul 2>&1
echo Done. All servers stopped.
pause
