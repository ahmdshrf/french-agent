@echo off
title French Learning Agent - Setup & Start
color 0A

echo.
echo  ============================================
echo   French Learning Agent - للناطقين بالعربية
echo  ============================================
echo.

REM ── Check if Node.js is installed ──
node --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    color 0C
    echo  [ERROR] Node.js is not installed!
    echo.
    echo  Please install Node.js first:
    echo  1. Go to: https://nodejs.org
    echo  2. Download the LTS version
    echo  3. Run the installer
    echo  4. Come back and run this script again
    echo.
    echo  Press any key to open nodejs.org in your browser...
    pause >nul
    start https://nodejs.org
    exit /b 1
)

echo  [OK] Node.js found: 
node --version
echo.

REM ── Check if .env has been configured ──
findstr /C:"sk-ant-your-key-here" .env >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    color 0E
    echo  [SETUP NEEDED] Your API key is not configured yet!
    echo.
    echo  Please:
    echo  1. Open the file: %~dp0.env
    echo  2. Replace:  sk-ant-your-key-here
    echo     With your real Anthropic API key
    echo  3. Save the file and run this script again
    echo.
    echo  Get your API key at: https://console.anthropic.com
    echo.
    echo  Press any key to open .env in Notepad...
    pause >nul
    notepad .env
    exit /b 1
)

REM ── Install dependencies if node_modules missing ──
IF NOT EXIST "node_modules" (
    echo  [INSTALL] Installing dependencies...
    echo  This will take about 30 seconds on first run.
    echo.
    npm install
    IF %ERRORLEVEL% NEQ 0 (
        color 0C
        echo  [ERROR] npm install failed. Check your internet connection.
        pause
        exit /b 1
    )
    echo.
    echo  [OK] Dependencies installed successfully!
    echo.
)

REM ── Start the server ──
color 0A
echo  [START] Starting French Learning Agent...
echo.
echo  When you see the green checkmark below, open:
echo  http://localhost:3000
echo.
echo  Press Ctrl+C to stop the server.
echo  ============================================
echo.

node server.js

pause
