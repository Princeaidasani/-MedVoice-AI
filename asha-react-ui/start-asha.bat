@echo off
echo ====================================
echo Starting ASHA Worker Interface...
echo ====================================
echo.

:: Check if node_modules exists
if not exist "node_modules" (
    echo Dependencies not found!
    echo Please run setup.bat first to install dependencies.
    echo.
    pause
    exit /b 1
)

echo Starting development server...
echo.
echo The ASHA interface will open in your default browser.
echo URL: http://localhost:3000
echo.
echo To stop the server, press Ctrl+C in this window.
echo.
echo ====================================
echo ASHA Interface is starting...
echo ====================================

:: Start the React development server
npm start