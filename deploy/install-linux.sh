#!/usr/bin/env bash
set -euo pipefail

echo "Kaalon Linux Builder & Installer"
command -v node >/dev/null 2>&1 || { echo "Install Node.js 20+ first." >&2; exit 1; }
command -v cargo >/dev/null 2>&1 || { echo "Install Rust via https://rustup.rs first." >&2; exit 1; }

if command -v apt-get >/dev/null 2>&1; then
  sudo apt-get update
  sudo apt-get install -y libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf
fi

npm ci
npm run tauri:build
echo "Bundles generated in src-tauri/target/release/bundle/ (deb, rpm, appimage)."
