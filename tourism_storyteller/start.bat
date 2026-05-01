@echo off
echo ============================================
echo   Travel Storyteller - Starting Services
echo ============================================

:: Start backend
echo [1/2] Starting FastAPI backend on port 8000...
start "Backend" cmd /k "cd /d %~dp0backend && pip install -r requirements.txt -q && python main.py"

:: Wait a moment for backend to start
timeout /t 3 /nobreak >nul

:: Start frontend
echo [2/2] Starting Vite frontend on port 5173...
start "Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo API docs: http://localhost:8000/docs
echo.
echo Press any key to exit this window (servers keep running in separate windows)
pause >nul
