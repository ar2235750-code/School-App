@echo off
title School Technology Platform Launcher
echo ========================================================
echo   Starting School Technology Platform Ecosystem
echo ========================================================

cd /d "%~dp0"

echo [1/6] Starting PostgreSQL Database...
start "PostgreSQL Database" cmd /k "pgsql\bin\postgres.exe -D pgsql\data"

timeout /t 3 /nobreak >nul

echo [2/6] Starting Centralized NestJS API (Port 4000)...
start "NestJS API" cmd /k "cd apps\api && node dist\src\main.js"

timeout /t 3 /nobreak >nul

echo [3/6] Starting Admin App (Port 3001)...
start "Admin Web (Port 3001)" cmd /k "npm run dev:admin"

echo [4/6] Starting Teacher App (Port 3002)...
start "Teacher Web (Port 3002)" cmd /k "npm run dev:teacher"

echo [5/6] Starting Student App (Port 3003)...
start "Student Web (Port 3003)" cmd /k "npm run dev:student"

echo [6/6] Starting Parent App (Port 3004)...
start "Parent Web (Port 3004)" cmd /k "npm run dev:parent"

echo ========================================================
echo   All 6 services launched!
echo   Admin App:    http://localhost:3001
echo   Teacher App:  http://localhost:3002
echo   Student App:  http://localhost:3003
echo   Parent App:   http://localhost:3004
echo   Backend API:  http://localhost:4000/api
echo ========================================================
pause
