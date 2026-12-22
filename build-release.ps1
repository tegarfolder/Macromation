# Macromation v2 — Standalone Portable Release Builder
# Menghasilkan folder & file ZIP siap rilis (dist\Macromation-v2-win64.zip)
# User penerima TIDAK perlu install Node.js atau compiler apapun.

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

Write-Host "[1/5] Compiling native binaries..." -ForegroundColor Cyan
node "lib\build-native.mjs" --force
if ($LASTEXITCODE -ne 0) { throw "Kompilasi gagal. Tutup Macromation (tray > Quit) lalu coba lagi." }

$distRoot = Join-Path $root "dist"
$appDir   = Join-Path $distRoot "Macromation"
$binDir   = Join-Path $appDir "app"

if (Test-Path $appDir) { Remove-Item -Recurse -Force $appDir }
New-Item -ItemType Directory -Force -Path $binDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $binDir "profiles") | Out-Null

Write-Host "[2/5] Copying application assets & offline TikTok Sans fonts..." -ForegroundColor Cyan
Copy-Item "hid-bridge.exe" $binDir
Copy-Item "companion-daemon.exe" $binDir
Copy-Item "server.mjs" $binDir
Copy-Item -Recurse "lib" (Join-Path $binDir "lib")
Copy-Item -Recurse "public" (Join-Path $binDir "public")
Copy-Item -Recurse "vendor" (Join-Path $binDir "vendor")
Copy-Item "profiles\default.json" (Join-Path $binDir "profiles\default.json")

Write-Host "[3/5] Bundling portable Node.js runtime..." -ForegroundColor Cyan
$nodePath = (Get-Command node).Source
Copy-Item $nodePath (Join-Path $binDir "node.exe")

Write-Host "[4/5] Adding the desktop app (Macromation.exe)..." -ForegroundColor Cyan
Copy-Item "Macromation.exe" $appDir

Write-Host "[5/5] Creating release ZIP archive..." -ForegroundColor Cyan
$zipPath = Join-Path $distRoot "Macromation-v2-win64.zip"
if (Test-Path $zipPath) { Remove-Item -Force $zipPath }
Compress-Archive -Path "$appDir\*" -DestinationPath $zipPath -CompressionLevel Optimal

$zipMb = [Math]::Round((Get-Item $zipPath).Length / 1MB, 1)
Write-Host "DONE! Release siap di: $zipPath ($zipMb MB)" -ForegroundColor Green
