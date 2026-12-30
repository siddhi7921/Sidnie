@echo off
chcp 65001 >nul
title Sidnie OS
cd /d "%~dp0"

REM ============================================================
REM  Sidnie OS - Desktop App Launcher for Windows.
REM  Starts the background server, system tray hotkey helper
REM  (Ctrl+Alt+Space), and opens the dashboard in app mode.
REM ============================================================

if "%JAVIS_PORT%"=="" set JAVIS_PORT=7777
set "URL=http://127.0.0.1:%JAVIS_PORT%"

curl -sf -m 2 -o nul %URL%/health 2>nul
if %errorlevel%==0 goto :start_tray

echo Starting Sidnie OS in the background (logs: server\javis.log)...
wscript //nologo start-javis.vbs

where curl >nul 2>&1
if not %errorlevel%==0 (
  timeout /t 8 >nul
  goto :start_tray
)
set /a _tries=0
:wait
set /a _tries+=1
if %_tries% gtr 45 goto :start_tray
timeout /t 1 >nul
curl -sf -m 2 -o nul %URL%/health 2>nul
if not %errorlevel%==0 goto :wait

:start_tray
if exist "%~dp0.venv\Scripts\pythonw.exe" (
  start "" "%~dp0.venv\Scripts\pythonw.exe" "%~dp0tray_launcher.py"
)

:open
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" ( start "" "%EDGE%" --app=%URL% & goto :eof )
set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" ( start "" "%EDGE%" --app=%URL% & goto :eof )
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME%" ( start "" "%CHROME%" --app=%URL% & goto :eof )
set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME%" ( start "" "%CHROME%" --app=%URL% & goto :eof )
start "" %URL%
