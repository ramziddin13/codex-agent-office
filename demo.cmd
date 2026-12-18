@echo off
cd /d "%~dp0"
node server.js --demo
if errorlevel 1 pause
