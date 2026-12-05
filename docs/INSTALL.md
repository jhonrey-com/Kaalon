# Installing Kaalon Across Platforms

Kaalon runs natively on Windows, macOS, and Linux desktops, directly in desktop web browsers, or on self-hosted Linux servers.

## Prebuilt Downloads (`v3.0.0`)

| Platform | Package | Download |
| --- | --- | --- |
| **Web Studio** | Hosted Static App | [Launch on GitHub Pages](https://jhonrey-com.github.io/Kaalon/) |
| **Windows** | NSIS Setup Installer (`.exe`) | [`Kaalon_3.0.0_x64-setup.exe`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_x64-setup.exe) |
| **Windows** | MSI Package (`.msi`) | [`Kaalon_3.0.0_x64_en-US.msi`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_x64_en-US.msi) |
| **macOS** | Universal Apple Silicon + Intel (`.dmg`) | [`Kaalon_3.0.0_universal.dmg`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_universal.dmg) |
| **macOS** | Bundle Archive (`.app.tar.gz`) | [`Kaalon_universal.app.tar.gz`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_universal.app.tar.gz) |
| **Linux** | Portable Binary (`.AppImage`) | [`Kaalon_3.0.0_amd64.AppImage`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_amd64.AppImage) |
| **Linux** | Debian / Ubuntu (`.deb`) | [`Kaalon_3.0.0_amd64.deb`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_amd64.deb) |
| **Linux** | Fedora / RHEL (`.rpm`) | [`Kaalon-3.0.0-1.x86_64.rpm`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon-3.0.0-1.x86_64.rpm) |

## 1. Windows

Download the `.exe` or `.msi` installer above, or compile locally using Node.js 20+ and Rust:

```powershell
powershell -ExecutionPolicy Bypass -File deploy\install-windows.ps1
```

Requires the Microsoft Edge WebView2 runtime (included on Windows 10 and 11).

## 2. macOS (Apple Silicon & Intel)

Download `Kaalon_3.0.0_universal.dmg` and drag **Kaalon** into `/Applications`, or compile from source:

```bash
bash deploy/install-macos.sh
```

## 3. Linux

Download the `.AppImage`, `.deb`, or `.rpm` package for `x86_64`, or build locally:

```bash
bash deploy/install-linux.sh
```

On Debian and Ubuntu systems, install WebKitGTK build dependencies first:

```bash
sudo apt-get update
sudo apt-get install -y libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf
```

## 4. Browser Web Studio (GitHub Pages)

Compile static browser assets into `dist/`:

```bash
npm ci
npm run build:sdk
npm run build:web
```

`.github/workflows/pages.yml` builds and publishes `dist/` automatically to https://jhonrey-com.github.io/Kaalon/ on every push to `main`.

## 5. Self-Hosted VPS & Control Panel

See [SELF_HOSTING.md](SELF_HOSTING.md) for Docker Compose, systemd, Caddy, and Nginx deployment, or [infra/vps/README.md](../infra/vps/README.md) for the standalone panel installer.
