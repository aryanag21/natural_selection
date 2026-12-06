# Setup Environment Script for Natural Selection
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Setting up Natural Selection - Evolutionary Fly Simulator" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Verify Python
$pythonVersion = python --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Python is not installed or not in PATH." -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Detected: $pythonVersion" -ForegroundColor Green

# 2. Verify Node / npm
$nodeVersion = node --version 2>&1
$npmVersion = npm --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Node.js or npm is not installed or not in PATH." -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Detected Node $nodeVersion and npm $npmVersion" -ForegroundColor Green

# 3. Create required data directories if not present
$dirs = @(
    "data\populations",
    "data\generations",
    "data\experiments",
    "data\genealogy",
    "data\brain_models",
    "data\simulation_snapshots"
)
foreach ($d in $dirs) {
    if (-not (Test-Path $d)) {
        New-Item -ItemType Directory -Path $d -Force | Out-Null
    }
}
Write-Host "[OK] Verified data directories." -ForegroundColor Green

Write-Host "`nEnvironment setup check complete. Next run: .\scripts\install_dependencies.ps1" -ForegroundColor Yellow
