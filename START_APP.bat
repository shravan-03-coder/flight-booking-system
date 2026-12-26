@echo off
title Flight Booking System - Startup
color 0A
echo.
echo  ===============================================
echo   ✈  FLIGHT BOOKING SYSTEM - STARTING UP
echo  ===============================================
echo.

:: Check MySQL connection
echo [1/3] Checking MySQL connection...
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -pAdmin1234! -e "SELECT 'MySQL OK';" 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Cannot connect to MySQL with password 'Admin1234!'
    echo.
    echo Please run 'reset_mysql_password.bat' as Administrator first,
    echo OR set your MySQL password manually:
    echo   Right-click 'reset_mysql_password.bat' -^> Run as Administrator
    echo.
    pause
    exit /b 1
)
echo MySQL connected successfully!
echo.

:: Setup database
echo [2/3] Setting up database and sample data...
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -pAdmin1234! -e "CREATE DATABASE IF NOT EXISTS flight_booking_system;" 2>nul
echo Database ready!
echo.

:: Start Flask server
echo [3/3] Starting Flask server...
echo.
echo  ===============================================
echo   ✈  Server starting at: http://localhost:5000
echo   Press Ctrl+C to stop the server
echo  ===============================================
echo.

cd /d "%~dp0backend"
set DB_PASSWORD=Admin1234!
python app.py
pause
