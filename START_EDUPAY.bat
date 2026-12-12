@echo off
title EduPay 2.0 — Full-Stack Launcher
cd /d "%~dp0"

echo ====================================================
echo        EduPay 2.0 — Education Fee Management        
echo ====================================================
echo Backend : Node.js + Express + MySQL (Port 5000)
echo Frontend: React + Vite + Bootstrap 5 (Port 3000)
echo Gateway : Razorpay Test Mode + Instant UPI QR
echo.

if not exist "backend\node_modules" (
  echo Installing backend dependencies...
  call npm install --prefix backend
)

if not exist "node_modules" (
  echo Installing frontend dependencies...
  call npm install
)

echo Starting Backend API Server on http://localhost:5000 ...
start "EduPay Backend (Port 5000)" cmd /k "cd /d "%~dp0" && node backend/src/server.js"

timeout /t 2 /nobreak >nul

echo Starting EduPay React Frontend on http://localhost:3000 ...
start "EduPay Frontend (Port 3000)" cmd /k "cd /d "%~dp0" && npm run dev"

timeout /t 3 /nobreak >nul

echo Launching EduPay in your default browser...
start http://localhost:3000

echo.
echo ====================================================
echo EduPay is now running!
echo   Frontend: http://localhost:3000
echo   Backend : http://localhost:5000
echo Keep both terminal windows open while using EduPay.
echo ====================================================
pause
