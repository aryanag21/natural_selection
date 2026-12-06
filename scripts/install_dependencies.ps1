# Dependency Installation Script
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Installing Natural Selection Dependencies" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# Install Python requirements
Write-Host "`n[1/2] Installing Python backend requirements..." -ForegroundColor Yellow
python -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) {
    Write-Host "[WARNING] pip install returned code $LASTEXITCODE. Verify dependencies manually." -ForegroundColor Yellow
} else {
    Write-Host "[OK] Python dependencies installed successfully." -ForegroundColor Green
}

# Install Frontend dependencies
Write-Host "`n[2/2] Installing Node.js frontend dependencies..." -ForegroundColor Yellow
if (Test-Path "frontend") {
    Push-Location "frontend"
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[WARNING] npm install returned code $LASTEXITCODE." -ForegroundColor Yellow
    } else {
        Write-Host "[OK] Frontend dependencies installed successfully." -ForegroundColor Green
    }
    Pop-Location
}

Write-Host "`nAll dependency installation steps completed." -ForegroundColor Cyan
