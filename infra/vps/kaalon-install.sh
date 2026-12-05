#!/usr/bin/env bash
set -euo pipefail

# Kaalon Self-Hosted VPS Control Panel Installer (Panel-Only, GitHub-Ready)
# Installs Node.js 20+ (if missing), clones/builds Kaalon from GitHub or local
# checkout, and starts kaalon-panel under systemd, OpenRC, or PID fallback
# without modifying existing proxies, databases, VPN tunnels, or firewalls.

BIND_HOST="0.0.0.0"
PANEL_PORT="8083"
HOSTNAME_FQDN="$(hostname -f 2>/dev/null || hostname 2>/dev/null || echo 'localhost')"
GIT_BRANCH="main"
DRY_RUN="no"
DEFAULT_REPO="https://github.com/kaalon/kaalon.git"
if command -v git >/dev/null 2>&1 && git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  ORIGIN_URL="$(git config --get remote.origin.url 2>/dev/null || true)"
  if [[ -n "${ORIGIN_URL}" ]]; then
    DEFAULT_REPO="${ORIGIN_URL}"
  fi
fi
REPO_URL="${KAALON_REPO_URL:-${DEFAULT_REPO}}"
INSTALL_DIR="/opt/kaalon"
DATA_DIR="/var/lib/kaalon"
CONF_DIR="/etc/kaalon"
SERVICE_USER="kaalon"

usage() {
  cat <<'EOF'
Kaalon VPS Control Panel Installer (Panel-Only)
Usage:
  curl -fsSL https://raw.githubusercontent.com/<owner>/<repo>/main/infra/vps/kaalon-install.sh | \
    sudo bash -s -- --repo https://github.com/<owner>/<repo>.git --bind 0.0.0.0 --port 8083

Options:
  --repo <git-url>     GitHub/Git repository URL [default: origin remote or upstream]
  --branch <name>      Git branch or tag to deploy [default: main]
  --bind <ip>          Interface IP to bind (0.0.0.0, 127.0.0.1, or VPN IP) [default: 0.0.0.0]
  --port <port>        Control panel HTTP port [default: 8083]
  --hostname <fqdn>    Public or internal VPN hostname label [default: host FQDN]
  --dry-run            Validate flags, package manager, and ports without changing the host
  --help, -h           Show usage information
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --repo) REPO_URL="$2"; shift 2 ;;
    --branch) GIT_BRANCH="$2"; shift 2 ;;
    --bind) BIND_HOST="$2"; shift 2 ;;
    --port) PANEL_PORT="$2"; shift 2 ;;
    --hostname) HOSTNAME_FQDN="$2"; shift 2 ;;
    --dry-run) DRY_RUN="yes"; shift ;;
    --help|-h) usage; exit 0 ;;
    *)
      echo "Error: unknown option '$1'" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if ! [[ "${PANEL_PORT}" =~ ^[0-9]+$ ]] || [[ "${PANEL_PORT}" -lt 1 || "${PANEL_PORT}" -gt 65535 ]]; then
  echo "Error: --port must be between 1 and 65535 (got '${PANEL_PORT}')" >&2
  exit 1
fi

if [[ "${DRY_RUN}" != "yes" && "${EUID:-$(id -u)}" -ne 0 ]]; then
  echo "Error: run this installer with sudo or root privileges." >&2
  exit 1
fi

detect_pkg_mgr() {
  if command -v apt-get >/dev/null 2>&1; then
    echo "apt"
  elif command -v dnf >/dev/null 2>&1; then
    echo "dnf"
  elif command -v yum >/dev/null 2>&1; then
    echo "yum"
  elif command -v pacman >/dev/null 2>&1; then
    echo "pacman"
  elif command -v apk >/dev/null 2>&1; then
    echo "apk"
  else
    echo "unknown"
  fi
}

PKG_MGR="$(detect_pkg_mgr)"

check_port_free() {
  if command -v ss >/dev/null 2>&1; then
    if ss -lnt 2>/dev/null | awk '{print $4}' | grep -Eq "[:.]${PANEL_PORT}$"; then
      if systemctl is-active --quiet kaalon-panel.service 2>/dev/null || rc-service kaalon-panel status >/dev/null 2>&1; then
        echo "Existing kaalon-panel service holds port ${PANEL_PORT}; preserving binding on upgrade."
      else
        echo "Error: TCP port ${PANEL_PORT} is already in use by another process." >&2
        exit 1
      fi
    fi
  fi
}

install_prereqs() {
  case "${PKG_MGR}" in
    apt)
      export DEBIAN_FRONTEND=noninteractive
      apt-get update -qq
      apt-get install -y -qq curl git ca-certificates gnupg openssl
      ;;
    dnf)
      dnf install -y -q curl git ca-certificates gnupg2 openssl
      ;;
    yum)
      yum install -y -q curl git ca-certificates gnupg2 openssl
      ;;
    pacman)
      pacman -Sy --noconfirm --needed curl git ca-certificates openssl
      ;;
    apk)
      apk add --no-cache bash curl git ca-certificates openssl nodejs npm shadow
      ;;
    *)
      echo "Error: unsupported Linux package manager. Install curl, git, openssl, and Node.js 20+ manually." >&2
      exit 1
      ;;
  esac
}

ensure_node20() {
  local need_node="no"
  if ! command -v node >/dev/null 2>&1; then
    need_node="yes"
  else
    local major
    major="$(node -v | sed 's/^v//' | cut -d. -f1)"
    if [[ "${major}" -lt 20 ]]; then
      need_node="yes"
    fi
  fi

  if [[ "${need_node}" == "no" ]]; then
    echo "[2/6] Node.js $(node -v) detected at $(command -v node)."
    return 0
  fi

  echo "[2/6] Installing Node.js 20 LTS..."
  case "${PKG_MGR}" in
    apt)
      mkdir -p /etc/apt/keyrings
      curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key \
        | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
      echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" \
        > /etc/apt/sources.list.d/nodesource.list
      apt-get update -qq
      apt-get install -y -qq nodejs
      ;;
    dnf|yum)
      curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
      "${PKG_MGR}" install -y -q nodejs
      ;;
    pacman)
      pacman -Sy --noconfirm --needed nodejs npm
      ;;
    apk)
      apk add --no-cache nodejs npm
      ;;
    *)
      echo "Error: cannot auto-install Node.js 20 on package manager '${PKG_MGR}'." >&2
      exit 1
      ;;
  esac
}

echo "Kaalon Panel-Only Installer"
echo "  Repository      : ${REPO_URL} (${GIT_BRANCH})"
echo "  Package Manager : ${PKG_MGR}"
echo "  Bind Address    : ${BIND_HOST}:${PANEL_PORT}"
echo "  Hostname        : ${HOSTNAME_FQDN}"

check_port_free

if [[ "${DRY_RUN}" == "yes" ]]; then
  echo "Dry-run validation succeeded. No files or services were changed."
  exit 0
fi

echo "[1/6] Checking system packages..."
install_prereqs
ensure_node20

NODE_BIN="$(command -v node)"
if [[ -z "${NODE_BIN}" ]]; then
  echo "Error: node binary not found in PATH after installation." >&2
  exit 1
fi

echo "[3/6] Creating isolated system account & directories..."
if ! id "${SERVICE_USER}" >/dev/null 2>&1; then
  useradd --system --create-home --home-dir "${DATA_DIR}" --shell /usr/sbin/nologin "${SERVICE_USER}" 2>/dev/null \
    || adduser -S -D -H -h "${DATA_DIR}" -s /sbin/nologin "${SERVICE_USER}"
fi
mkdir -p "${INSTALL_DIR}" "${DATA_DIR}/sites" "${DATA_DIR}/backups" "${CONF_DIR}"

echo "[4/6] Installing Kaalon Control Panel into ${INSTALL_DIR}..."
if [[ -f "./package.json" && -f "./server/index.mjs" ]]; then
  cp -a . "${INSTALL_DIR}/"
else
  if [[ -d "${INSTALL_DIR}/.git" ]]; then
    git -C "${INSTALL_DIR}" fetch --depth 1 origin "${GIT_BRANCH}"
    git -C "${INSTALL_DIR}" checkout -f "origin/${GIT_BRANCH}"
  else
    rm -rf "${INSTALL_DIR}"
    git clone --depth 1 --branch "${GIT_BRANCH}" "${REPO_URL}" "${INSTALL_DIR}"
  fi
fi

cd "${INSTALL_DIR}"
npm ci --no-audit --no-fund || npm install --no-audit --no-fund
npm run build:web

if [[ ! -f "${INSTALL_DIR}/dist/index.html" ]]; then
  echo "Error: frontend build missing ${INSTALL_DIR}/dist/index.html" >&2
  exit 1
fi

echo "[5/6] Writing panel environment & service manager unit..."
ENV_FILE="${CONF_DIR}/panel.env"
GENERATED_PASSWORD=""
if [[ ! -f "${ENV_FILE}" ]]; then
  GENERATED_PASSWORD="$(openssl rand -base64 24 | tr -d '\n/+=' | head -c 28)"
  cat > "${ENV_FILE}" <<EOF
PORT=${PANEL_PORT}
HOST=${BIND_HOST}
KAALON_PANEL_ONLY=1
KAALON_DATA_DIR=${DATA_DIR}
KAALON_SITE_DIR=${DATA_DIR}/sites
KAALON_DIST_DIR=${INSTALL_DIR}/dist
KAALON_ADMIN_PASSWORD=${GENERATED_PASSWORD}
KAALON_PUBLIC_HOST=${HOSTNAME_FQDN}
EOF
  chmod 600 "${ENV_FILE}"
  chown "${SERVICE_USER}:${SERVICE_USER}" "${ENV_FILE}"
else
  echo "Preserving existing ${ENV_FILE}."
fi

chown -R "${SERVICE_USER}:${SERVICE_USER}" "${DATA_DIR}" "${INSTALL_DIR}"
chmod 750 "${CONF_DIR}" "${DATA_DIR}"

if command -v systemctl >/dev/null 2>&1 && [[ -d /etc/systemd/system ]]; then
  sed \
    -e "s|{{NODE_BIN}}|${NODE_BIN}|g" \
    -e "s|{{SERVICE_USER}}|${SERVICE_USER}|g" \
    -e "s|{{INSTALL_DIR}}|${INSTALL_DIR}|g" \
    -e "s|{{DATA_DIR}}|${DATA_DIR}|g" \
    -e "s|{{CONF_DIR}}|${CONF_DIR}|g" \
    "${INSTALL_DIR}/infra/vps/kaalon-panel.service.tmpl" > /etc/systemd/system/kaalon-panel.service
  systemctl daemon-reload
  systemctl enable --now kaalon-panel.service
  systemctl restart kaalon-panel.service
elif command -v rc-service >/dev/null 2>&1 && [[ -d /etc/init.d ]]; then
  cat > /etc/init.d/kaalon-panel <<EOF
#!/sbin/openrc-run
name="kaalon-panel"
description="Kaalon Self-Hosted VPS Control Panel"
command="${NODE_BIN}"
command_args="${INSTALL_DIR}/server/index.mjs"
command_user="${SERVICE_USER}"
command_background=true
pidfile="/run/kaalon-panel.pid"
directory="${INSTALL_DIR}"

start_pre() {
  set -a
  . "${ENV_FILE}"
  set +a
}
EOF
  chmod +x /etc/init.d/kaalon-panel
  rc-update add kaalon-panel default >/dev/null 2>&1 || true
  rc-service kaalon-panel restart
else
  echo "No systemd or OpenRC init detected; launching background PID process..."
  if [[ -f /run/kaalon-panel.pid ]]; then
    kill "$(cat /run/kaalon-panel.pid)" 2>/dev/null || true
  fi
  set -a
  # shellcheck disable=SC1090
  . "${ENV_FILE}"
  set +a
  nohup "${NODE_BIN}" "${INSTALL_DIR}/server/index.mjs" >/var/log/kaalon-panel.log 2>&1 &
  echo "$!" > /run/kaalon-panel.pid
fi

echo "[6/6] Verifying local control panel health..."
HEALTH_OK="no"
for _ in $(seq 1 15); do
  if curl -fsS "http://127.0.0.1:${PANEL_PORT}/api/health" >/dev/null 2>&1; then
    HEALTH_OK="yes"
    break
  fi
  sleep 1
done

if [[ "${HEALTH_OK}" != "yes" ]]; then
  echo "Error: kaalon-panel failed health check on http://127.0.0.1:${PANEL_PORT}/api/health" >&2
  if command -v journalctl >/dev/null 2>&1; then
    journalctl -u kaalon-panel.service -n 25 --no-pager >&2 || true
  fi
  exit 1
fi

echo ""
echo "Kaalon Control Panel installation completed (panel-only mode)."
echo "Local Panel URL : http://127.0.0.1:${PANEL_PORT}/panel/"
echo "Bound Access    : http://${BIND_HOST}:${PANEL_PORT}/panel/"
echo "Host Label URL  : http://${HOSTNAME_FQDN}:${PANEL_PORT}/panel/"
echo "Config Secrets  : ${ENV_FILE} (mode 600)"
if [[ -n "${GENERATED_PASSWORD}" ]]; then
  echo "Admin Password  : ${GENERATED_PASSWORD}"
  echo "Store this password now; it is not saved in plaintext logs."
fi
