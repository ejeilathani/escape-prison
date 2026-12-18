@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 20 or newer and try again.
 pause
 exit /b 1
)
set "ADB=adb.exe"
if exist "%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe" set "ADB=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"
if exist "%~dp0platform-tools\adb.exe" set "ADB=%~dp0platform-tools\adb.exe"
"%ADB%" reverse tcp:8181 tcp:8181
if errorlevel 1 (
 echo Check Android platform-tools, the USB data cable and the debugging prompt inside your Quest.
 pause
 exit /b 1
)
node server.cjs
"%ADB%" reverse --remove tcp:8181
pause
