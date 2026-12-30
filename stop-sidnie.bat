@echo off
chcp 65001 >nul
title Stopping Sidnie OS
echo Stopping Sidnie OS server and tray helper...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0stop-javis.ps1"
taskkill /F /FI "IMAGENAME eq pythonw.exe" /FI "WINDOWTITLE eq *tray_launcher*" >nul 2>&1
taskkill /F /FI "IMAGENAME eq cmd.exe" /FI "WINDOWTITLE eq Javis OS*" >nul 2>&1
taskkill /F /FI "IMAGENAME eq cmd.exe" /FI "WINDOWTITLE eq Sidnie OS*" >nul 2>&1
echo Done.
exit /b 0
