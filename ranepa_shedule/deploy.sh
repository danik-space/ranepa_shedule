#!/bin/bash
# ============================================
# Скрипт первоначального деплоя
# ============================================
set -euo pipefail

DOMAIN="${DOMAIN:-schedule.danik.space}"
EMAIL="${EMAIL:-danik@danik.space}"
COMPOSE_PROJECT="${COMPOSE_PROJECT:-ranepa_shedule}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CERTS_DIR="$SCRIPT_DIR/certs"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*" >&2; }

# ── Проверки перед запуском ──────────────────────
echo "============================================"
echo " Деплой $DOMAIN"
echo "============================================"

for cmd in docker openssl; do
  if ! command -v "$cmd" &> /dev/null; then
    log_error "Не найден: $cmd"
    echo "Установите Docker перед запуском этого скрипта."
    exit 1
  fi
done

# ── 1. Создаём директории ─────────────────────
log_info "Создаём директории..."
mkdir -p "$CERTS_DIR/acme-challenge"
mkdir -p "$CERTS_DIR/ssl"

# ── 2. Генерируем self-signed SSL (fallback) ──
log_info "Проверяем SSL-сертификаты..."
if [ ! -f "$CERTS_DIR/ssl/fullchain.pem" ] || [ ! -f "$CERTS_DIR/ssl/privkey.pem" ]; then
  log_warn "Реальных сертификатов нет, генерируем self-signed для первого запуска..."
  openssl req -x509 -nodes -days 365 \
    -newkey rsa:2048 \
    -keyout "$CERTS_DIR/ssl/privkey.pem" \
    -out "$CERTS_DIR/ssl/fullchain.pem" \
    -subj "/CN=$DOMAIN" \
    -addext "subjectAltName=DNS:$DOMAIN,DNS:www.$DOMAIN" 2>/dev/null
  log_info "Self-signed SSL создан (будет заменён Let's Encrypt)"
else
  log_info "SSL-сертификаты уже существуют"
fi

# ── 3. Запускаем контейнеры ──────────────────
log_info "Запускаем контейнеры..."
docker compose -p "$COMPOSE_PROJECT" up -d

# Ждём, пока nginx поднимется
log_info "Ожидание запуска nginx..."
for i in $(seq 1 30); do
  if docker compose -p "$COMPOSE_PROJECT" ps nginx 2>/dev/null | grep -q "Up"; then
    log_info "Nginx запущен"
    break
  fi
  sleep 1
done

# ── 4. Получаем реальный SSL от Let's Encrypt ──
log_info "Получаем SSL-сертификат от Let's Encrypt..."
CERTBOT_OK=true
docker run --rm \
  -v "$CERTS_DIR/acme-challenge:/var/www/certbot" \
  -v "$CERTS_DIR/ssl:/etc/letsencrypt/live/$DOMAIN" \
  certbot/certbot certonly --webroot \
  --webroot-path /var/www/certbot \
  --email "$EMAIL" \
  --agree-tos \
  --no-eff-email \
  -d "$DOMAIN" -d "www.$DOMAIN" || CERTBOT_OK=false

if $CERTBOT_OK; then
  log_info "SSL-сертификат получен успешно"
else
  log_warn "Let's Encrypt вернул ошибку (возможно, DNS не propagated или rate-limited)"
  log_warn "Используем self-signed сертификат и попробуйте позже:"
  log_warn "  docker compose -p $COMPOSE_PROJECT stop && docker compose -p $COMPOSE_PROJECT up -d"
fi

# ── 5. Перезапускаем nginx ───────────────────
log_info "Перезапускаем nginx..."
docker compose -p "$COMPOSE_PROJECT" restart nginx
log_info "Nginx перезапущен"

# ── 6. Итоговая информация ────────────────────
echo ""
echo "============================================"
echo " Деплой завершён!"
echo "============================================"
echo ""
echo " 🌐 https://$DOMAIN"
echo " 📧 Email: $EMAIL"
echo ""

if grep -q "Let's Encrypt" "$CERTS_DIR/ssl/fullchain.pem" 2>/dev/null; then
  log_info "✅ Let's Encrypt сертификат активен"
else
  log_warn "⚠️  Self-signed сертификат (Let's Encrypt не получен)"
fi

echo ""
echo "⚙️ Автоматическое обновление сертификатов:"
echo ""
echo "  1. Добавьте в crontab (crontab -e):"
echo ""
echo "    0 3 * * 1 $SCRIPT_DIR/certbot-renew.sh >> /var/log/certbot-renew.log 2>&1"
echo ""
echo "  2. Проверьте: crontab -l"
echo ""
echo "📁 Пути сертификатов:"
echo "   Ключ:   $CERTS_DIR/ssl/privkey.pem"
echo "   Сертиф: $CERTS_DIR/ssl/fullchain.pem"
echo "============================================"
