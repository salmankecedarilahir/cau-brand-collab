# Script 1-klik untuk menjalankan Demo Lokal Sempro (PostgreSQL lokal port 5435 + Next.js)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$pgBin = "C:\Program Files\PostgreSQL\17\bin"
$pgData = Join-Path $PSScriptRoot ".pgdata"
$pgLog = Join-Path $PSScriptRoot "pg.log"

Write-Host "=== CAU Brand Collaboration System (Demo Lokal Sempro) ===" -ForegroundColor Cyan

# 1. Pastikan PostgreSQL 17 lokal di port 5435 aktif
if (-not (Test-Path $pgData)) {
    Write-Host "[1/3] Inisialisasi database lokal baru di .pgdata..." -ForegroundColor Yellow
    $pwFile = Join-Path $env:TEMP "cau_pg_pw.txt"
    [System.IO.File]::WriteAllText($pwFile, "cau_dev_password")
    & "$pgBin\initdb.exe" -D $pgData -U cau -A scram-sha-256 --pwfile=$pwFile -E UTF8 --locale=C
    Remove-Item -Force $pwFile
    Add-Content -Path (Join-Path $pgData "postgresql.conf") -Value "`nport = 5435`nlisten_addresses = '127.0.0.1'`n"
    & "$pgBin\pg_ctl.exe" -D $pgData -l $pgLog start
    $env:PGPASSWORD = "cau_dev_password"
    & "$pgBin\createdb.exe" -h 127.0.0.1 -p 5435 -U cau cau_brand_collab
    pnpm db:push
    pnpm db:seed
} else {
    $status = & "$pgBin\pg_ctl.exe" -D $pgData status 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[1/3] Menyalakan PostgreSQL lokal (port 5435)..." -ForegroundColor Yellow
        & "$pgBin\pg_ctl.exe" -D $pgData -l $pgLog start
    } else {
        Write-Host "[1/3] PostgreSQL lokal (port 5435) sudah aktif." -ForegroundColor Green
    }
}

Write-Host "[2/3] Akun demo lokal siap dipakai:" -ForegroundColor Green
Write-Host "      ADMIN  : admin@cau.local  / DemoSempro2026!"
Write-Host "      EDITOR : editor@cau.local / DemoSempro2026!"
Write-Host "      VIEWER : viewer@cau.local / DemoSempro2026!"

Write-Host "[3/3] Menjalankan aplikasi web di http://localhost:3000 ..." -ForegroundColor Cyan
Write-Host "      Tekan Ctrl+C untuk menghentikan server web." -ForegroundColor DarkGray

# Buka browser otomatis setelah 3 detik
Start-Job -ScriptBlock {
    Start-Sleep -Seconds 3
    Start-Process "http://localhost:3000"
} | Out-Null

pnpm dev
