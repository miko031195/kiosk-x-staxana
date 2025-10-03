@echo off
title Restoran Kiosk Başladıcı
echo Restoran Kiosk sistemi başladılır...
echo.
echo Python serveri (Backend) və Electron (Frontend) eyni anda işə düşür...
echo Bu pencere proqram islediyi muddetce aciq qalmalidir.
echo.

cd /d "%~dp0"

rem Backend-i ayrıca pəncərədə işə sal
start "Backend" cmd /k "py -m uvicorn main:app --reload"

rem Electron-u ayrıca pəncərədə işə sal
start "Electron" cmd /k "npm run electron"

pause