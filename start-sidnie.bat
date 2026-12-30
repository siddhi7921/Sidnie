@echo off
chcp 65001 >nul
title Starting Sidnie OS
cd /d "%~dp0"

echo Starting Sidnie OS in the background on port 7777...
wscript //nologo start-javis.vbs

echo.
echo Sidnie OS started. Wait ~10 seconds, then open http://localhost:7777 (Ctrl+Shift+R).
echo To stop: run stop-sidnie.bat. Logs: server\javis.log
timeout /t 4 >nul
