#!/bin/bash
# Обновление уже развёрнутого приложения. Не трогает .env и сертификаты.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
COMPOSE_PROJECT="${COMPOSE_PROJECT:-ranepa_shedule}"
HEALTH_URL="${HEALTH_URL:-https://schedule.danik.space/api/health}"

if [ "${1:-}" != "--after-pull" ]; then
  cd "$REPO_ROOT"
  git fetch origin main
  git reset --hard origin/main
  exec bash "$SCRIPT_DIR/update.sh" --after-pull
fi

cd "$SCRIPT_DIR"

if [ ! -f .env ]; then
  echo "Нет файла .env, обновление остановлено." >&2
  exit 1
fi

sudo -n docker compose -p "$COMPOSE_PROJECT" up -d --build --remove-orphans

for i in $(seq 1 40); do
  if sudo -n docker compose -p "$COMPOSE_PROJECT" ps app | grep -q "(healthy)"; then
    break
  fi
  if [ "$i" -eq 40 ]; then
    echo "Приложение не стало healthy после обновления." >&2
    sudo -n docker compose -p "$COMPOSE_PROJECT" ps
    sudo -n docker compose -p "$COMPOSE_PROJECT" logs --tail=80 app
    exit 1
  fi
  sleep 3
done

for i in $(seq 1 20); do
  if curl -fsS "$HEALTH_URL" | grep -q '"ok":true'; then
    echo "Обновление завершено: $HEALTH_URL"
    exit 0
  fi
  sleep 2
done

echo "Публичный health check не прошёл: $HEALTH_URL" >&2
exit 1
