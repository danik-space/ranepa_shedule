#!/bin/bash
# ============================================
# Перезагружает nginx после обновления SSL-сертификата
# Запускается из crontab при обновлении сертификатов
# ============================================
set -euo pipefail

COMPOSE_PROJECT="${COMPOSE_PROJECT:-ranepa_shedule}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CERTS_DIR="$SCRIPT_DIR/certs"

log_info()  { echo "[certbot-renew] $*"; }
log_error() { echo "[certbot-renew] ERROR: $*" >&2; }

log_info "Обновление SSL-сертификатов..."

# Проверяем, запущены ли контейнеры
if ! docker compose -p "$COMPOSE_PROJECT" ps nginx &> /dev/null; then
  log_error "Nginx контейнер не запущен. Запустите: docker compose -p $COMPOSE_PROJECT up -d"
  exit 1
fi

# Перезагружаем nginx для загрузки нового сертификата
if docker compose -p "$COMPOSE_PROJECT" exec -T nginx nginx -t 2>/dev/null; then
  docker compose -p "$COMPOSE_PROJECT" exec -T nginx nginx -s reload
  log_info "Nginx перезагружен с новым SSL-сертификатом"
else
  log_error "nginx -t не прошёл проверку. Сертификаты могут быть невалидными."
  # Проверяем, есть ли файлы
  if [ ! -f "$CERTS_DIR/ssl/fullchain.pem" ]; then
    log_error "Файл fullchain.pem не найден в $CERTS_DIR/ssl/"
  fi
  if [ ! -f "$CERTS_DIR/ssl/privkey.pem" ]; then
    log_error "Файл privkey.pem не найден в $CERTS_DIR/ssl/"
  fi
  exit 1
fi

log_info "Обновление завершено успешно"
