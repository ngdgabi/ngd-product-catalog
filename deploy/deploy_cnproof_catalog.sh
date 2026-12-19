#!/usr/bin/env bash
set -euo pipefail
# One-command deploy script for https://cnproof.com/catalog/ (43.163.251.177)
# Usage: SSH_USER=youruser ./deploy/deploy_cnproof_catalog.sh

SSH_USER="${SSH_USER:-root}"
HOST="43.163.251.177"
TARGET_DIR="/srv/cnproof-catalog"

echo "Deploying NGD Atlas 2026 Catalog to ${SSH_USER}@${HOST}:${TARGET_DIR} ..."
ssh "${SSH_USER}@${HOST}" "sudo mkdir -p ${TARGET_DIR} && sudo chown -R ${SSH_USER}:${SSH_USER} ${TARGET_DIR}"
rsync -avz --delete \
  --exclude '.git' \
  --exclude 'deploy' \
  ./ "${SSH_USER}@${HOST}:${TARGET_DIR}/"
echo "Done! Verify Caddyfile includes deploy/Caddyfile.cnproof-catalog and reload Caddy: sudo systemctl reload caddy"
