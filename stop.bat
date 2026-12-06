@echo off
title Stop Natural Selection Servers
color 0C

echo =====================================================================
echo    STOPPING NATURAL SELECTION SIMULATOR
echo =====================================================================
echo.
echo Closing Backend (Port 8000) and Frontend (Port 5173)...

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 "') do (
    taskkill /F /PID %%a >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173 "') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo.
echo Simulation servers stopped.
ping -n 2 127.0.0.1 >nul
