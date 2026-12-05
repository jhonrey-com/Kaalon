$ErrorActionPreference = "Stop"

Write-Host "Kaalon Windows Installer"
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
  Write-Error "Rust/Cargo is required to compile from source, or download the prebuilt .msi/.exe from GitHub Releases."
  exit 1
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Error "Node.js 20+ is required."
  exit 1
}

npm ci
npm run tauri:build
$msi = Get-ChildItem -Path "src-tauri\target\release\bundle\msi\*.msi" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($msi) {
  Write-Host "Built installer: $($msi.FullName)"
  Start-Process msiexec.exe -ArgumentList "/i `"$($msi.FullName)`""
} else {
  Write-Host "Build completed under src-tauri\target\release\bundle\"
}
