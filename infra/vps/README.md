# Kaalon VPS Control Panel Installer (Panel-Only)

Install Kaalon as a standalone control panel and studio on any Linux VPS or VPN host without touching existing proxies, databases, WireGuard/OpenVPN interfaces, or firewall rules.

## Supported Platforms

| Distribution | Package Manager | Init System |
| --- | --- | --- |
| Ubuntu 22.04 / 24.04 LTS & Debian 12 | `apt-get` | `systemd` |
| Rocky / AlmaLinux / Fedora / RHEL | `dnf` / `yum` | `systemd` |
| Arch Linux | `pacman` | `systemd` |
| Alpine Linux | `apk` | `OpenRC` |
| Minimal Containers | Auto-detected | `nohup` PID-file fallback |

## Quick Install

Install the control panel directly from `jhonrey-com/Kaalon`:

```bash
curl -fsSL https://raw.githubusercontent.com/jhonrey-com/Kaalon/main/infra/vps/kaalon-install.sh | \
  sudo bash -s -- --repo https://github.com/jhonrey-com/Kaalon.git --bind 0.0.0.0 --port 8083 --hostname panel.example.com
```

### VPN-Only Interface Binding

Restrict the panel strictly to a WireGuard or private mesh IP (such as `10.8.0.1` or `100.64.0.5`):

```bash
curl -fsSL https://raw.githubusercontent.com/jhonrey-com/Kaalon/main/infra/vps/kaalon-install.sh | \
  sudo bash -s -- --repo https://github.com/jhonrey-com/Kaalon.git --bind 10.8.0.1 --port 8083 --hostname vpn-panel.internal
```

### Dry-Run Preflight Check

Validate package detection, ports, and install paths before changing any files on disk:

```bash
bash infra/vps/kaalon-install.sh --bind 0.0.0.0 --port 8083 --dry-run
```

## Installer Flags

| Flag | Default | Purpose |
| --- | --- | --- |
| `--repo <url>` | Local `origin` or `jhonrey-com/Kaalon` | Git repository cloned for clean server installs |
| `--branch <name>` | `main` | Branch or release tag to deploy |
| `--bind <ip>` | `0.0.0.0` | Interface IP to listen on (`0.0.0.0`, `127.0.0.1`, or VPN IP) |
| `--port <port>` | `8083` | HTTP listening port for `kaalon-panel` |
| `--hostname <fqdn>` | Hostname from server | Display hostname shown in panel status and startup logs |
| `--dry-run` | Off | Check system readiness without modifying files or services |

## Upgrades & Removal

Upgrade the panel runtime without overwriting `/etc/kaalon/panel.env` or `/var/lib/kaalon`:

```bash
sudo bash /opt/kaalon/infra/vps/kaalon-update.sh
```

Remove binaries and service definitions while keeping data and secrets:

```bash
sudo bash /opt/kaalon/infra/vps/kaalon-uninstall.sh
```

Remove the service along with all panel data and `/etc/kaalon`:

```bash
sudo bash /opt/kaalon/infra/vps/kaalon-uninstall.sh --purge-data
```
