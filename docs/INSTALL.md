# Installing Kaalon Across Platforms

Kaalon runs natively on Windows, macOS, and Linux desktops, directly in desktop browsers, or on self-hosted VPS servers.

## 1. Windows (Desktop App)

Download the `.msi` or `.exe` installer from GitHub Releases, or build from source with Node.js 20+ and Rust:

```powershell
powershell -ExecutionPolicy Bypass -File deploy\install-windows.ps1
```

Requires the Microsoft Edge WebView2 runtime (preinstalled on Windows 10/11).

## 2. macOS (Apple Silicon and Intel)

Download the universal `.dmg` from GitHub Releases and drag **Kaalon** to `/Applications`, or build from source:

```bash
bash deploy/install-macos.sh
```

## 3. Linux (.AppImage, .deb, .rpm)

Download the `.AppImage`, `.deb`, or `.rpm` from GitHub Releases, or compile locally:

```bash
bash deploy/install-linux.sh
```

On Debian and Ubuntu, ensure WebKitGTK development libraries are installed (`libwebkit2gtk-4.1-dev`, `libappindicator3-dev`, `librsvg2-dev`, `patchelf`).

## 4. Browser Web Studio & GitHub Pages

Build static browser assets into `dist/`:

```bash
npm ci
npm run build:web
```

`.github/workflows/pages.yml` publishes `dist/` automatically to GitHub Pages on pushes to `main`.

## 5. Self-Hosted VPS (Docker or systemd)

See [docs/SELF_HOSTING.md](SELF_HOSTING.md) for Docker Compose, `deploy/install-vps.sh`, Caddy, and Nginx setup.
