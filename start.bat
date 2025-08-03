@echo off
title TumourIQ Startup
echo.
echo ===============================================
echo        TumourIQ - Brain Tumor Detection
echo ===============================================
echo.

echo Starting Python backend server...
start "TumourIQ Backend" cmd /k "python main.py"

echo Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

echo Starting React frontend server...
start "TumourIQ Frontend" cmd /k "npm run dev"

echo.
echo ===============================================
echo  TumourIQ is starting up!
echo.
echo  Frontend: http://localhost:5050
echo  Backend:  http://localhost:8000
echo.
echo  Please wait a moment for both servers to load
echo ===============================================
echo.
pause