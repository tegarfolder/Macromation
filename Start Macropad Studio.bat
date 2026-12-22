@echo off
title Macromation Studio v2
cd /d "%~dp0"

if not exist "hid-bridge.exe" (
  echo [INFO] Mengompilasi hid-bridge.exe...
  "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /optimize+ /target:exe /r:System.Web.Extensions.dll /out:"hid-bridge.exe" "hid-bridge.cs"
  if errorlevel 1 ( echo [ERROR] Gagal kompilasi hid-bridge.exe & pause & exit /b 1 )
)

if not exist "companion-daemon.exe" (
  echo [INFO] Mengompilasi companion-daemon.exe...
  "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /optimize+ /target:winexe /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.Web.Extensions.dll /out:"companion-daemon.exe" "companion-daemon.cs"
  if errorlevel 1 ( echo [ERROR] Gagal kompilasi companion-daemon.exe & pause & exit /b 1 )
)

netstat -ano | findstr /R /C:":11890 .*LISTENING" >nul 2>&1
if errorlevel 1 (
  wscript.exe //B "%~dp0Start Background Companion.vbs"
  timeout /t 1 /nobreak >nul
)

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
  start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app=http://127.0.0.1:11890 --window-size=735,495
) else (
  start "" http://127.0.0.1:11890
)
