@echo off
echo ========================================
echo  MySQL Password Reset Script
echo  Run this as ADMINISTRATOR
echo ========================================
echo.

:: Step 1: Stop MySQL service
echo [1/5] Stopping MySQL service...
net stop MYSQL80
if %errorlevel% neq 0 (
    echo ERROR: Could not stop MySQL. Make sure you are running as Administrator.
    pause
    exit /b 1
)
echo MySQL stopped.
echo.

:: Step 2: Create init file
echo [2/5] Creating password reset file...
echo ALTER USER 'root'@'localhost' IDENTIFIED BY 'Admin1234!'; > "%TEMP%\mysql_reset.sql"
echo FLUSH PRIVILEGES; >> "%TEMP%\mysql_reset.sql"
echo Reset file created.
echo.

:: Step 3: Start MySQL with init file
echo [3/5] Starting MySQL in recovery mode...
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --init-file="%TEMP%\mysql_reset.sql" --console &
echo Waiting 5 seconds for MySQL to initialize...
timeout /t 5 /nobreak > nul
echo.

:: Step 4: Stop the recovery instance
echo [4/5] Stopping recovery instance...
taskkill /F /IM mysqld.exe 2>nul
timeout /t 3 /nobreak > nul
echo.

:: Step 5: Start MySQL normally
echo [5/5] Starting MySQL service normally...
net start MYSQL80
echo.

:: Cleanup
del "%TEMP%\mysql_reset.sql" 2>nul

echo ========================================
echo  SUCCESS! Password reset to: Admin1234!
echo  Now you can run the Flask app.
echo ========================================
pause
