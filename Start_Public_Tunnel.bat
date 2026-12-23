@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Velvet & Spotlight — Public HTTPS Tunnel
echo.
echo  Starting Velvet ^& Spotlight Server + Cloudflare HTTPS Tunnel...
echo  (Local Wi-Fi stays open without password; Internet link is password-protected!)
echo.
powershell -NoProfile -Command "if (-not (Test-NetConnection -ComputerName 127.0.0.1 -Port 8088 -InformationLevel Quiet)) { Start-Process -FilePath python -ArgumentList 'server.py','8088' -WorkingDirectory '%~dp0' -WindowStyle Minimized; Start-Sleep -Seconds 2 }"
python "%~dp0tools\run_tunnel.py" 8088
pause
