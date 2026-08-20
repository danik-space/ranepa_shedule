#!/bin/sh
# Генерирует self-signed SSL, если реального ещё нет (fallback)
set -e

SSL_DIR="/etc/nginx/ssl"
mkdir -p "$SSL_DIR"

if [ ! -f "$SSL_DIR/fullchain.pem" ] || [ ! -f "$SSL_DIR/privkey.pem" ]; then
  echo "[nginx] Self-signed SSL not found, generating for first launch..."
  openssl req -x509 -nodes -days 365 \
    -newkey rsa:2048 \
    -keyout "$SSL_DIR/privkey.pem" \
    -out "$SSL_DIR/fullchain.pem" \
    -subj "/CN=schedule.danik.space" \
    -addext "subjectAltName=DNS:schedule.danik.space,DNS:www.schedule.danik.space" 2>/dev/null
fi

exec nginx -g 'daemon off;'
