# Self-Hosting Kaalon on a VPS

Kaalon includes a Node.js server (`server/index.mjs`) that serves both your live published website and the studio editor on the same domain.

## Routes

- `/` — Public published website (files written to `KAALON_DATA_DIR/site/`)
- `/studio/` — Kaalon Builder Studio (protected by admin login)
- `/course/` — Kaalon Academy lessons
- `/help/` — Help Center & FAQ
- `/api/sites` — Authenticated multi-site workspace sync endpoints (`GET`, `POST`, `DELETE`)
- `/api/mail` — Rate-limited form & contact email intake (`KAALON_DATA_DIR/mail-submissions.jsonl` + optional `KAALON_MAIL_WEBHOOK_URL` relay)
- `/api/health` — Health check (`{ "ok": true }`)

## Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port to bind |
| `HOST` | `0.0.0.0` | Network interface to bind |
| `KAALON_ADMIN_PASSWORD` | Generated on startup if unset | Password used to sign in at `/studio/` |
| `KAALON_SESSION_SECRET` | Random 32 bytes per boot | Secret used to sign `HttpOnly` session cookies |
| `KAALON_DATA_DIR` | `./data` | Directory storing `project.json`, `sites.json`, mail queue, and published `site/` files |
| `KAALON_MAIL_WEBHOOK_URL` | Unset | Optional HTTPS webhook URL to forward `/api/mail` contact payloads |
| `KAALON_DIST_DIR` | `./dist` | Built studio assets from `npm run build:web` |
| `KAALON_TRUST_PROXY` | `0` | Set to `1` behind Caddy or Nginx so `Secure` cookies work over HTTPS |

## Docker Setup

```bash
export KAALON_ADMIN_PASSWORD="replace-with-strong-password"
docker compose up -d --build
```

The container listens on `127.0.0.1:3000` and persists projects and published files in the `kaalon_data` volume.

## Ubuntu / Debian Systemd Setup

1. Build the studio web bundle:

   ```bash
   npm ci
   npm run build:web
   ```

2. Run the root/sudo installer script (optionally passing `--domain` and `--auto-node`):

   ```bash
   sudo bash deploy/install-vps.sh --domain yourdomain.com --auto-node
   ```

   This installs Node.js if needed, creates the `kaalon` system user, copies runtime files to `/opt/kaalon`, stores persistent data in `/var/lib/kaalon`, writes `/etc/kaalon/kaalon.env`, configures Caddy HTTPS when `--domain` is set, and starts the `kaalon` systemd service on `127.0.0.1:3000`.

## HTTPS Reverse Proxy

Point your domain DNS A/AAAA records to your server IP, then use either `deploy/Caddyfile` (automatic TLS) or `deploy/nginx.conf`:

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

Copy `deploy/nginx.conf` to `/etc/nginx/sites-available/kaalon`, replace `example.com` with your domain, enable the site, and run Certbot for TLS certificates.

## Publishing Workflow

1. Visit `https://yourdomain.com/studio/` and sign in with `KAALON_ADMIN_PASSWORD`.
2. Design pages, favicons, styles, and logic blocks in the studio.
3. Changes auto-save to `/var/lib/kaalon/project.json`.
4. Click **Publish** in the topbar to write clean static files to `/var/lib/kaalon/site/` so visitors see updates at `https://yourdomain.com/`.
