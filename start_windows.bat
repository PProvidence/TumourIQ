@echo off
echo Starting TumourIQ...
echo.

echo Starting Python backend...
start "Backend" cmd /k "cd /d %~dp0 && venv\Scripts\activate && python main.py"

echo Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo Starting frontend...
start "Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo TumourIQ is starting up!
echo Frontend: http://localhost:5050
echo Backend: http://localhost:8000
echo.
pause
