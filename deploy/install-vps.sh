#!/usr/bin/env bash
set -euo pipefail

INSTALL_DIR="/opt/kaalon"
DATA_DIR="/var/lib/kaalon"
ENV_FILE="/etc/kaalon/kaalon.env"
DOMAIN=""
AUTO_NODE=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --domain)
      DOMAIN="${2:-}"
      shift 2
      ;;
    --auto-node)
      AUTO_NODE=1
      shift 1
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [ "$(id -u)" -ne 0 ]; then
  echo "Run this installer as root (sudo bash deploy/install-vps.sh [--domain example.com] [--auto-node])." >&2
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  if [ "$AUTO_NODE" -eq 1 ]; then
    if command -v apt-get >/dev/null 2>&1; then
      apt-get update && apt-get install -y nodejs npm caddy || apt-get install -y nodejs npm
    elif command -v dnf >/dev/null 2>&1; then
      dnf install -y nodejs npm
    elif command -v pacman >/dev/null 2>&1; then
      pacman -Sy --noconfirm nodejs npm
    fi
  fi
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 20+ is required. Install Node.js first or pass --auto-node." >&2
  exit 1
fi

if [ -n "$DOMAIN" ] && ! printf '%s' "$DOMAIN" | grep -Eq '^[A-Za-z0-9.-]+$'; then
  echo "Invalid domain format: $DOMAIN" >&2
  exit 1
fi

id -u kaalon >/dev/null 2>&1 || useradd --system --home-dir "$DATA_DIR" --shell /usr/sbin/nologin kaalon

mkdir -p "$INSTALL_DIR" "$DATA_DIR" /etc/kaalon
cp -r dist server package.json "$INSTALL_DIR/"
chown -R kaalon:kaalon "$DATA_DIR" "$INSTALL_DIR"

if [ ! -f "$ENV_FILE" ]; then
  RAND_PW="$(tr -dc 'A-Za-z0-9' </dev/urandom | head -c 20)"
  cat >"$ENV_FILE" <<EOF
PORT=3000
HOST=127.0.0.1
KAALON_DATA_DIR=$DATA_DIR
KAALON_DIST_DIR=$INSTALL_DIR/dist
KAALON_ADMIN_PASSWORD=$RAND_PW
KAALON_TRUST_PROXY=1
EOF
  chmod 600 "$ENV_FILE"
  echo "Created $ENV_FILE with generated KAALON_ADMIN_PASSWORD=$RAND_PW"
fi

cp deploy/kaalon.service /etc/systemd/system/kaalon.service
systemctl daemon-reload
systemctl enable --now kaalon

if [ -n "$DOMAIN" ] && command -v caddy >/dev/null 2>&1; then
  cat >/etc/caddy/Caddyfile <<EOF
$DOMAIN {
  encode zstd gzip
  reverse_proxy 127.0.0.1:3000 {
    header_up X-Forwarded-Proto https
  }
}
EOF
  systemctl reload caddy || systemctl restart caddy || true
  echo "Configured Caddy HTTPS reverse proxy for https://$DOMAIN"
fi

echo "Kaalon is running on http://127.0.0.1:3000"
echo "Studio login: http://127.0.0.1:3000/studio/"
if [ -n "$DOMAIN" ]; then
  echo "Domain URL: https://$DOMAIN/studio/"
else
  echo "Configure deploy/Caddyfile or deploy/nginx.conf to expose your domain with HTTPS."
fi
