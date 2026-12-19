
# AQUA INTEL AI - Local Development Launcher

$projectDir = $PSScriptRoot

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "       LAUNCHING AQUA INTEL AI" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Start FastAPI + PyTorch U-Net backend
Write-Host "[1/2] Starting ML Backend on port 8000..." -ForegroundColor Green

Start-Process powershell.exe -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location -LiteralPath '$projectDir'; python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000"
)

Start-Sleep -Seconds 2

# Start React frontend
Write-Host "[2/2] Starting Frontend on port 3000..." -ForegroundColor Cyan

Start-Process powershell.exe -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location -LiteralPath '$projectDir\frontend'; npm run dev"
)

Write-Host ""
Write-Host "AQUA INTEL AI launched!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "Backend:  http://127.0.0.1:8000" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
