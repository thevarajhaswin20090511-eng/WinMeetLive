@echo off
title Free Umigle - One Click Setup
cd /d "%~dp0"

echo [1/3] Running npm install...
call npm install
echo.

echo [2/3] Starting Server...
start "Server - npm start" cmd /k npm start

timeout /t 4 /nobreak >nul

echo [3/3] Opening new CMD for Ngrok...
start "Ngrok Tunnel" cmd /k ngrok http 3000

timeout /t 3 /nobreak >nul

echo [4/4] Opening Browser...
start http://localhost:3000

echo.
echo ✅ All Done!
echo 1. Server running in "Server" window
echo 2. Ngrok running in "Ngrok Tunnel" window  
echo 3. Browser opened automatically
echo.
echo Copy https link from Ngrok window and send to friends.
echo DO NOT close the Server and Ngrok windows!
pause