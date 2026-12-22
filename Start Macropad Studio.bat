@echo off
title Macromation Studio v2
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 ( echo [ERROR] Node.js 18+ belum terpasang & pause & exit /b 1 )

node "lib\build-native.mjs"
if errorlevel 1 ( echo [ERROR] Gagal kompilasi & pause & exit /b 1 )

start "" "%~dp0Macromation.exe"
