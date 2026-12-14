@echo off
REM Weg B: startet einen lokalen Webserver fuer die KI-Konsole im Heimnetz.
REM Voraussetzung: Python ist installiert (python.org, bei der Installation "Add to PATH" anhaken).
cd /d "%~dp0"
echo.
echo Deine IP-Adresse(n) im WLAN:
ipconfig | findstr /i "IPv4"
echo.
echo Am Fire TV im Silk-Browser eingeben:  http://DEINE-IP:8000
echo Server beenden: dieses Fenster schliessen.
echo.
python -m http.server 8000
pause
