# Kaalon VPS Control Panel Installer (Panel-Only)

Install Kaalon strictly as a standalone Control Panel + Studio on any Linux VPS or VPN server without altering existing web proxies, databases, WireGuard/OpenVPN interfaces, or firewall rules.

## Supported Linux Distributions & Init Systems

- Ubuntu 22.04 / 24.04 LTS & Debian 12 (`apt-get`, `systemd`)
- Rocky / Alma / Fedora / RHEL (`dnf` / `yum`, `systemd`)
- Arch Linux (`pacman`, `systemd`)
- Alpine Linux (`apk`, `OpenRC`)
- Minimal Linux containers (`nohup` PID-file fallback)

## Install Directly from GitHub

Replace `<owner>/<repo>` with your GitHub repository path:

```bash
curl -fsSL https://raw.githubusercontent.com/<owner>/<repo>/main/infra/vps/kaalon-install.sh | \
  sudo bash -s -- --repo https://github.com/<owner>/<repo>.git --bind 0.0.0.0 --port 8083 --hostname panel.example.com
```

Bind strictly to a private WireGuard or VPN IP (for example `10.8.0.1` or `100.64.0.5`) so the panel is reachable only inside your VPN tunnel:

```bash
curl -fsSL https://raw.githubusercontent.com/<owner>/<repo>/main/infra/vps/kaalon-install.sh | \
  sudo bash -s -- --repo https://github.com/<owner>/<repo>.git --bind 10.8.0.1 --port 8083 --hostname vpn-panel.internal
```

Run a dry-run preflight check from a local clone before modifying any files:

```bash
bash infra/vps/kaalon-install.sh --bind 0.0.0.0 --port 8083 --dry-run
```

### Installer Flags

- `--repo <git-url>`: GitHub/Git repository URL cloned on clean installs (auto-detects local `origin` when run inside a repository).
- `--branch <name>`: Branch or tag to install (default `main`).
- `--bind <ip>`: Listen IP address (`0.0.0.0`, `127.0.0.1`, or VPN interface IP, default `0.0.0.0`).
- `--port <port>`: HTTP port for `kaalon-panel` (default `8083`).
- `--hostname <fqdn>`: Display hostname shown in panel output and telemetry.
- `--dry-run`: Checks package manager, port availability, and flags without modifying files or services.

## Upgrades & Removal

Upgrade without overwriting `/etc/kaalon/panel.env` or `/var/lib/kaalon`:

```bash
sudo bash /opt/kaalon/infra/vps/kaalon-update.sh
```

Remove binaries & service while keeping data/secrets:

```bash
sudo bash /opt/kaalon/infra/vps/kaalon-uninstall.sh
```

Remove everything including data and `/etc/kaalon`:

```bash
sudo bash /opt/kaalon/infra/vps/kaalon-uninstall.sh --purge-data
```
