@echo off
title Natural Selection - Evolutionary Fly Simulator
color 0B

echo =====================================================================
echo    NATURAL SELECTION - EVOLUTIONARY FLY SIMULATOR
echo =====================================================================
echo.
echo [1/3] Checking environment and clearing ports...

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 "') do (
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173 "') do (
    taskkill /F /PID %%a >nul 2>&1
)

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Python not found in PATH!
    pause
    exit /b 1
)

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] npm not found in PATH!
    pause
    exit /b 1
)

echo [OK] Python and npm detected.
echo.
echo [2/3] Starting FastAPI Simulation Backend on http://127.0.0.1:8000...
start "Natural Selection Backend" cmd /k "python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"

ping -n 3 127.0.0.1 >nul

echo.
echo [3/3] Starting React + Three.js Frontend on http://localhost:5173...
cd frontend
start "Natural Selection Frontend" cmd /k "npm run dev"
cd ..

echo.
echo =====================================================================
echo  Simulation is launching!
echo  - Backend API: http://127.0.0.1:8000
echo  - Frontend UI: http://localhost:5173
echo.
echo  To terminate both servers, run stop.bat or close their windows.
echo =====================================================================
ping -n 4 127.0.0.1 >nul
