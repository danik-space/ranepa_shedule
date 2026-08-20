#!/bin/bash
# Копирует Let's Encrypt сертификаты в контейнер nginx
# Запускается из certbot --deploy-hook (на хосте, не в контейнере)

NGINX_CONTAINER="ranepa_shedule-nginx-1"
DOMAIN="schedule.danik.space"
CERT_DIR="/etc/letsencrypt/live/$DOMAIN"

echo "[deploy-hook] Копирование сертификатов в nginx..."

docker cp "${CERT_DIR}/fullchain.pem" "${NGINX_CONTAINER}:/etc/nginx/ssl/fullchain.pem"
docker cp "${CERT_DIR}/privkey.pem" "${NGINX_CONTAINER}:/etc/nginx/ssl/privkey.pem"

docker exec "${NGINX_CONTAINER}" nginx -s reload

echo "[deploy-hook] Нginx перезапущен с новым SSL"
