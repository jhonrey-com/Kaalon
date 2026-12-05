#!/usr/bin/env bash
set -euo pipefail

# Non-destructive updater for Kaalon Panel-Only VPS installations.
# Preserves /etc/kaalon/panel.env and /var/lib/kaalon site, panel, and backup state.

if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
  echo "Error: run this updater with sudo or root privileges." >&2
  exit 1
fi

INSTALL_DIR="${KAALON_INSTALL_DIR:-/opt/kaalon}"
SERVICE_USER="${KAALON_USER:-kaalon}"

if [[ ! -d "${INSTALL_DIR}" ]]; then
  echo "Error: Kaalon installation not found at ${INSTALL_DIR}" >&2
  exit 1
fi

if [[ -d "${INSTALL_DIR}/.git" ]]; then
  echo "Pulling latest Kaalon changes..."
  git -C "${INSTALL_DIR}" pull --ff-only
fi

cd "${INSTALL_DIR}"
npm ci --no-audit --no-fund
npm run build:web

chown -R "${SERVICE_USER}:${SERVICE_USER}" "${INSTALL_DIR}"
if command -v systemctl >/dev/null 2>&1; then
  systemctl restart kaalon-panel.service
  systemctl is-active --quiet kaalon-panel.service
fi
echo "Kaalon VPS Control Panel update complete."
