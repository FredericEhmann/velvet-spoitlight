@echo off
echo Adding Windows Firewall rule so your Xbox Series S and phones on home Wi-Fi can reach Velvet & Spotlight (Port 8088)...
netsh advfirewall firewall delete rule name="Velvet & Spotlight Xbox Co-Op (8088)" >nul 2>&1
netsh advfirewall firewall add rule name="Velvet & Spotlight Xbox Co-Op (8088)" dir=in action=allow protocol=TCP localport=8088 profile=private
if %errorlevel%==0 (
  echo.
  echo SUCCESS! Port 8088 is now open on your Private Home Wi-Fi for your Xbox Series S ^& phones!
) else (
  echo.
  echo Please right-click this file and choose "Run as administrator"!
)
echo.
pause
