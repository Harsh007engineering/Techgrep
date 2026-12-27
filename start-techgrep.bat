@echo off
setlocal
cd /d "%~dp0"
where.exe node.exe >nul 2>&1
if errorlevel 1 (
  echo Techgrep needs Node.js 22.12 or newer. Node.js 24 is recommended.
  pause
  exit /b 1
)
node.exe scripts\start.mjs %*
if errorlevel 1 (
  echo Techgrep could not start. See the message above.
  if not "%~1"=="--smoke" pause
  exit /b 1
)
endlocal
