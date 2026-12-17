# PowerShell 1-Click Startup Script for He Thong Ban Hang Da Kenh
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "  KHOI DONG TRON BO HE THONG BAN HANG DA KENH (REALTIME 100%)       " -ForegroundColor Yellow
Write-Host "====================================================================" -ForegroundColor Cyan

$baseDir = $PSScriptRoot

Write-Host "`n[1/3] Dang khoi dong FastAPI Backend (Port 8000)..." -ForegroundColor Green
$pyCmd = if (Test-Path "$baseDir\backend\.venv\Scripts\python.exe") { ".\.venv\Scripts\python.exe" } else { "python" }
Start-Process powershell -WorkingDirectory "$baseDir\backend" -ArgumentList "-NoExit", "-Command", "$pyCmd -m uvicorn app.main:app --reload --port 8000"

Write-Host "[2/3] Dang khoi dong Web Ban Hang Customer Storefront (Port 5173)..." -ForegroundColor Green
$feCmd = if (Test-Path "$baseDir\frontend\node_modules\.bin\vite.cmd") { "npm run dev" } else { "npm install; npm run dev" }
Start-Process powershell -WorkingDirectory "$baseDir\frontend" -ArgumentList "-NoExit", "-Command", $feCmd

Write-Host "[3/3] Dang khoi dong Web Quan Ly Admin Panel (Port 5174)..." -ForegroundColor Green
$adminCmd = if (Test-Path "$baseDir\Multi-channel Sales Management Web\node_modules\.bin\vite.cmd") { "npm run dev" } else { "npm install; npm run dev" }
Start-Process powershell -WorkingDirectory "$baseDir\Multi-channel Sales Management Web" -ArgumentList "-NoExit", "-Command", $adminCmd

Write-Host "`n====================================================================" -ForegroundColor Cyan
Write-Host "  DA KHOI DONG THANH CONG ALL 3 SERVICES!                           " -ForegroundColor Green
Write-Host "  - 1. Backend API & Docs  : http://localhost:8000/docs                 " -ForegroundColor White
Write-Host "  - 2. Web Ban Hang (Khach): http://localhost:5173                        " -ForegroundColor White
Write-Host "  - 3. Web Quan Ly (Admin) : http://localhost:5174/login                  " -ForegroundColor White
Write-Host "====================================================================" -ForegroundColor Cyan