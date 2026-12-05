#!/usr/bin/env bash
set -euo pipefail

# Uninstaller for Kaalon VPS Control Panel.
# Keeps /var/lib/kaalon and /etc/kaalon unless --purge-data is passed.

if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
  echo "Error: run this uninstaller with sudo or root privileges." >&2
  exit 1
fi

PURGE_DATA="no"
if [[ "${1:-}" == "--purge-data" ]]; then
  PURGE_DATA="yes"
fi

INSTALL_DIR="/opt/kaalon"
DATA_DIR="/var/lib/kaalon"
CONF_DIR="/etc/kaalon"
SERVICE_USER="kaalon"

if command -v systemctl >/dev/null 2>&1; then
  systemctl disable --now kaalon-panel.service 2>/dev/null || true
  rm -f /etc/systemd/system/kaalon-panel.service
  systemctl daemon-reload
fi

rm -rf "${INSTALL_DIR}"

if [[ "${PURGE_DATA}" == "yes" ]]; then
  rm -rf "${DATA_DIR}" "${CONF_DIR}"
  userdel "${SERVICE_USER}" 2>/dev/null || true
  echo "Removed Kaalon panel application, service, and persisted data."
else
  echo "Removed Kaalon panel service and binaries. Preserved ${DATA_DIR} and ${CONF_DIR}."
fi
