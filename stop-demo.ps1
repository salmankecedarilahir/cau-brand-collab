# Script untuk menghentikan PostgreSQL lokal demo (port 5435)
Set-Location $PSScriptRoot
$pgBin = "C:\Program Files\PostgreSQL\17\bin"
$pgData = Join-Path $PSScriptRoot ".pgdata"

if (Test-Path $pgData) {
    & "$pgBin\pg_ctl.exe" -D $pgData stop -m fast
    Write-Host "PostgreSQL lokal demo (port 5435) dihentikan." -ForegroundColor Green
} else {
    Write-Host "Database lokal .pgdata tidak ditemukan." -ForegroundColor Yellow
}
