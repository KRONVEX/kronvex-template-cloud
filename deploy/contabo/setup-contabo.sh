#!/usr/bin/env bash
# Contabo VPS Production Hardening & Zero-Downtime Bootstrap
set -euo pipefail

echo "[1/4] Configuring UFW Firewall (SSH + HTTP/HTTPS only)..."
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "[2/4] Enabling Fail2Ban SSH brute-force protection..."
apt-get update -qq && apt-get install -y -qq fail2ban ca-certificates curl
systemctl enable --now fail2ban

echo "[3/4] Checking required secrets..."
if [[ ! -f .env ]]; then
  echo "ERROR: Create .env with API_DOMAIN, POSTGRES_PASSWORD, and WEBHOOK_SECRET before starting."
  exit 1
fi

echo "[4/4] Starting Contabo production stack (Caddy Auto-TLS + API + PostgreSQL 16)..."
docker compose -f docker-compose.prod.yml up -d --build --remove-orphans
docker compose -f docker-compose.prod.yml ps
