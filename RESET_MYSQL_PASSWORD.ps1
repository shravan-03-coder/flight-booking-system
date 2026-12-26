# MySQL 8.0 Password Reset - Correct Method for MySQL 8
# Run as Administrator

$mysqlBin = "C:\Program Files\MySQL\MySQL Server 8.0\bin"
$mysqld = "$mysqlBin\mysqld.exe"
$mysql = "$mysqlBin\mysql.exe"
$newPassword = "Admin1234!"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " MySQL 8.0 Password Reset (Method 2)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop MySQL service
Write-Host "[1/6] Stopping MySQL80 service..." -ForegroundColor Yellow
Stop-Service -Name "MYSQL80" -Force -ErrorAction Stop
Start-Sleep -Seconds 3
Write-Host "      Stopped." -ForegroundColor Green

# Step 2: Start mysqld with skip-grant-tables (no init file)
Write-Host "[2/6] Starting MySQL in skip-grant-tables mode..." -ForegroundColor Yellow
$proc = Start-Process -FilePath $mysqld -ArgumentList "--skip-grant-tables --skip-networking" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 6
Write-Host "      Started (PID: $($proc.Id))" -ForegroundColor Green

# Step 3: Use mysql client to flush & change password
Write-Host "[3/6] Flushing privileges..." -ForegroundColor Yellow
& $mysql -u root --connect-expired-password -e "FLUSH PRIVILEGES;" 2>$null
Start-Sleep -Seconds 1
Write-Host "      Done." -ForegroundColor Green

Write-Host "[4/6] Setting new password..." -ForegroundColor Yellow
& $mysql -u root --connect-expired-password -e "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '$newPassword'; FLUSH PRIVILEGES;" 2>&1
Start-Sleep -Seconds 1
Write-Host "      Done." -ForegroundColor Green

# Step 4: Kill the recovery instance
Write-Host "[5/6] Stopping recovery instance..." -ForegroundColor Yellow
Stop-Process -Name "mysqld" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 4
Write-Host "      Done." -ForegroundColor Green

# Step 5: Start MySQL normally
Write-Host "[6/6] Starting MySQL service normally..." -ForegroundColor Yellow
Start-Service -Name "MYSQL80"
Start-Sleep -Seconds 5
Write-Host "      Started." -ForegroundColor Green

# Verify
Write-Host ""
Write-Host "Verifying new password..." -ForegroundColor Yellow
$result = & $mysql -u root "-p$newPassword" -e "SELECT 'SUCCESS' as result;" 2>&1
Write-Host "Result: $result"

if ($result -match "SUCCESS") {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host " PASSWORD RESET SUCCESSFUL!" -ForegroundColor Green
    Write-Host " New password: $newPassword" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "Verification result: $result" -ForegroundColor Red
}

Read-Host "`nPress Enter to close"
