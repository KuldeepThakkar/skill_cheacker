@echo off
setlocal
title SkillCert Pro Launcher
echo ==========================================
echo       SkillCert Pro - AI Assessment
echo ==========================================
echo.

cd /d "%~dp0"

echo [1/4] Checking Backend...
cd backend
if not exist "venv" (
    echo Creating Python Virtual Environment...
    python -m venv venv
)
call venv\Scripts\activate
echo Installing Backend Dependencies...
pip install -r requirements.txt > nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error installing backend dependencies.
    pause
    exit /b
)
start "SkillCert Backend" cmd /k "python -m uvicorn main:app --reload --port 8000"
echo Backend started on port 8000.
echo.

echo [2/4] Checking Frontend...
cd ../frontend
if not exist "node_modules" (
    echo Installing Frontend Dependencies...
    call npm install
) else (
    echo Node modules found. Skipping install.
)

echo [3/4] Starting Frontend...
start "SkillCert Frontend" cmd /k "npm run dev"
echo Frontend started on port 3000.
echo.

echo [4/4] Opening Browser...
timeout /t 5 > nul
start http://localhost:3000

echo.
echo ==========================================
echo       Systems Online. 
echo       Backend: http://localhost:8000
echo       Frontend: http://localhost:3000
echo ==========================================
pause
