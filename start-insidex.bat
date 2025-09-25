@echo off
echo Starting insideX - AI-Powered Market Intelligence
echo ===============================================

echo.
echo Starting Backend (FastAPI)...
start "insideX Backend" cmd /k "cd insideX\backend && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo Starting Frontend (React)...
start "insideX Frontend" cmd /k "cd insidex-web && npm run dev"

echo.
echo insideX is starting up!
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause > nul 