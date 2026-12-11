@echo off
echo ====================================
echo ASHA Worker Interface Setup Script
echo ====================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org/
    echo Download the LTS version and run this script again.
    pause
    exit /b 1
)

echo Node.js found: 
node --version

:: Check if npm is available
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not available!
    echo Please reinstall Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo npm found:
npm --version
echo.

echo Installing dependencies...
echo This may take a few minutes...
echo.

:: Install dependencies
npm install

if errorlevel 1 (
    echo.
    echo ERROR: Failed to install dependencies!
    echo Please check your internet connection and try again.
    echo.
    echo If the problem persists:
    echo 1. Delete node_modules folder
    echo 2. Delete package-lock.json file
    echo 3. Run this script again
    pause
    exit /b 1
)

echo.
echo ====================================
echo Installation completed successfully!
echo ====================================
echo.
echo To start the ASHA interface:
echo   1. Run: start-asha.bat
echo   2. Or manually: npm start
echo.
echo The interface will open at: http://localhost:3000
echo.
echo For Python backend setup, see README.md
echo.
pause