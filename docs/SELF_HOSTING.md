# Self-Hosting Kaalon on a VPS

Kaalon ships a zero-dependency Node.js server (`server/index.mjs`) that serves both your live published website and the studio editor on the same host.

## HTTP Routes

| Route | Visibility | Purpose |
| --- | --- | --- |
| `/` | Public | Published website served from `KAALON_DATA_DIR/site/` |
| `/studio/` | Admin login | Web Studio editor backed by server project persistence |
| `/course/` | Public | Static Kaalon Academy lessons |
| `/help/` | Public | Help Center and FAQ |
| `/api/sites` | Admin login | Workspace sync endpoints (`GET`, `POST`, `DELETE`) |
| `/api/mail` | Public (rate-limited) | Form intake persisted to `KAALON_DATA_DIR/mail-submissions.jsonl` with optional webhook forwarding |
| `/api/health` | Public | Health check returning `{ "ok": true }` |

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | TCP port to bind |
| `HOST` | `0.0.0.0` | Network interface to bind |
| `KAALON_ADMIN_PASSWORD` | Generated at boot if unset | Admin password for `/studio/` sign-in |
| `KAALON_SESSION_SECRET` | Random 32 bytes per boot | Signing key for `HttpOnly` session cookies |
| `KAALON_DATA_DIR` | `./data` | Storage directory for `project.json`, `sites.json`, mail logs, and `site/` output |
| `KAALON_MAIL_WEBHOOK_URL` | Unset | Optional HTTPS endpoint to forward `/api/mail` form payloads |
| `KAALON_DIST_DIR` | `./dist` | Compiled web studio output from `npm run build:web` |
| `KAALON_TRUST_PROXY` | `0` | Set to `1` behind Caddy or Nginx so `Secure` cookies apply over HTTPS |

## Deployment Options

### Option A: Panel-Only Installer (Recommended for Live Servers)

Install Kaalon strictly as a standalone control panel without altering existing web proxies, databases, or firewall configs:

```bash
curl -fsSL https://raw.githubusercontent.com/jhonrey-com/Kaalon/main/infra/vps/kaalon-install.sh | \
  sudo bash -s -- --repo https://github.com/jhonrey-com/Kaalon.git --bind 0.0.0.0 --port 8083 --hostname panel.example.com
```

See [infra/vps/README.md](../infra/vps/README.md) for VPN tunnel binding (`--bind 10.8.0.1`), upgrades, and clean removal.

### Option B: Docker Compose

```bash
export KAALON_ADMIN_PASSWORD="replace-with-strong-password"
docker compose up -d --build
```

Listens on `127.0.0.1:3000` and persists workspace state in the `kaalon_data` Docker volume.

### Option C: Ubuntu / Debian systemd

```bash
npm ci
npm run build:sdk
npm run build:web
sudo bash deploy/install-vps.sh --domain yourdomain.com --auto-node
```

Installs Node.js if missing, creates the `kaalon` system user, installs files into `/opt/kaalon`, persists data in `/var/lib/kaalon`, writes `/etc/kaalon/kaalon.env`, configures Caddy HTTPS when `--domain` is provided, and starts `kaalon.service` on `127.0.0.1:3000`.

## Reverse Proxy Setup

Point your DNS `A`/`AAAA` records at your server IP, then pick either **Caddy** (automatic TLS) or **Nginx**.

### Caddy

```caddyfile
yourdomain.com {
  encode zstd gzip
  reverse_proxy 127.0.0.1:3000 {
    header_up X-Forwarded-Proto {scheme}
  }
}
```

### Nginx

Copy `deploy/nginx.conf` to `/etc/nginx/sites-available/kaalon`, replace `example.com` with your domain, enable the site configuration, and issue TLS certificates with Certbot.

## Publishing Workflow

1. Open `https://yourdomain.com/studio/` and sign in with `KAALON_ADMIN_PASSWORD`.
2. Edit pages, palettes, logic flows, and favicons inside the studio.
3. Changes auto-save to `/var/lib/kaalon/project.json`.
4. Select **Publish** in the topbar to write clean static site files into `/var/lib/kaalon/site/`, making updates live at `https://yourdomain.com/`.
