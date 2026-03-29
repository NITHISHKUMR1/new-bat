@echo off
echo Installing CricTek Bit dependencies...
echo.

echo Installing frontend dependencies...
cd /d %~dp0
npm install

echo.
echo Installing backend dependencies...
cd server
npm install

echo.
echo Installation complete!
echo.
echo To start the application:
echo 1. Run "npm run dev" in the main directory for the frontend
echo 2. Run "npm run dev" in the server directory for the backend
echo.
echo Frontend will be available at: http://localhost:5173
echo Backend will be running at: http://localhost:3001
echo.
pause