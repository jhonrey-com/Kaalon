#!/usr/bin/env bash
set -euo pipefail

echo "Kaalon macOS Builder & Installer"
command -v node >/dev/null 2>&1 || { echo "Install Node.js 20+ first." >&2; exit 1; }
command -v cargo >/dev/null 2>&1 || { echo "Install Rust via https://rustup.rs first." >&2; exit 1; }

npm ci
npm run tauri:build
APP_PATH="$(find src-tauri/target/release/bundle/macos -maxdepth 1 -name '*.app' | head -n 1 || true)"
if [ -n "$APP_PATH" ]; then
  echo "Installing $APP_PATH to /Applications/"
  rm -rf "/Applications/Kaalon.app"
  cp -R "$APP_PATH" "/Applications/Kaalon.app"
  echo "Installed /Applications/Kaalon.app"
else
  echo "Bundle created inside src-tauri/target/release/bundle/"
fi
