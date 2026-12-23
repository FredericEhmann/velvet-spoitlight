@echo off
title Velvet & Spotlight — Xbox Series S & Wi-Fi Co-Op Host Server
cd /d "%~dp0"
echo ================================================================
echo   VELVET ^& SPOTLIGHT — XBOX SERIES S ^& WI-FI CO-OP HOST SERVER
echo ================================================================
echo.
echo   Keep this window open while playing on Xbox Series S or phones!
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4 Address"') do (
  for /f "tokens=* delims= " %%b in ("%%a") do (
    echo   XBOX SERIES S ^(Edge Browser^):  http://%%b:8088/xbox
    echo   WIFE / PARTNER PHONE ^(P2^):     http://%%b:8088/p2
    echo   THIS PC BROWSER:                http://localhost:8088
  )
)
echo.
echo   XBOX TIP: Open Microsoft Edge on Xbox Series S, enter the /xbox
echo   address above, then press Menu [=] -^> "Use game controls" so
echo   BOTH Xbox controllers control P1 ^& P2 directly on your TV!
echo ================================================================
echo.
python server.py 8088
pause
