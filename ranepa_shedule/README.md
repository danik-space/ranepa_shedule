# ranepa_shedule

Расписание занятий для НИУ ВЫ (Нижегородский институт управления — RANEPA).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## Self-Hosted Deployment (Docker Compose + Nginx + Certbot)

### Требования

- Docker ≥ 24.0
- Docker Compose v2
- Публичный IP-адрес с проброшенными портами 80/443
- DNS A-запись, указывающая `schedule.danik.space` на ваш IP

### Автодеплой

После пуша в `main` GitHub Actions проверяет lint, типы и тесты, затем по SSH запускает `update.sh` на сервере. Скрипт подтягивает `origin/main`, пересобирает контейнеры и проверяет `/api/health`. Файл `.env` и каталог `certs/` на сервере не затираются.

Нужные секреты репозитория: `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`.

### Быстрый старт

```bash
# 1. Клонировать репозиторий
git clone <repo-url>
cd ranepa_shedule

# 2. Скопировать и настроить окружение
cp .env.example .env
# Отредактируйте .env, если изменили DOMAIN или EMAIL

# 3. Запустить скрипт деплоя
bash deploy.sh
```

Скрипт выполнит:
1. Создание директорий для сертификатов (`certs/ssl/`, `certs/acme-challenge/`)
2. Генерацию временного self-signed SSL-сертификата
3. Запуск Docker-контейнеров (app + nginx)
4. Запрос production SSL-сертификата от Let's Encrypt
5. Перезагрузку nginx с реальным сертификатом

### Ручное обновление сертификатов

```bash
# Обновить сертификаты вручную
docker run --rm \
  -v ./certs/acme-challenge:/var/www/certbot \
  -v ./certs/ssl:/etc/letsencrypt/live/schedule.danik.space \
  certbot/certbot renew --force-renew

# Перезагрузить nginx
docker compose -p ranepa_shedule exec -T nginx nginx -s reload
```

### Автоматическое обновление (Cron)

Добавьте в crontab (`crontab -e`):

```cron
0 3 * * 1 /path/to/ranepa_shedule/certbot-renew.sh >> /var/log/certbot-renew.log 2>&1
```

Запускается каждый понедельник в 3:00. Скрипт проверяет, запущен ли nginx, и перезагружает его только если новые сертификаты прошли валидацию.

### Архитектура

```
                Интернет
                    │
                    ▼
          ┌─────────────────────┐
          │     Nginx (80/443)  │
          │   (reverse proxy)   │
          └─────────┬───────────┘
                    │ внутренняя сеть Docker
                    ▼
          ┌─────────────────────┐
          │   Next.js (3000)    │
          │   (standalone)      │
          └─────────────────────┘
```

- **Nginx** обрабатывает SSL, HTTP→HTTPS редиректы и ACME-челленджи
- **Next.js** работает в standalone-режиме (без Express/Node сервера)
- Оба контейнера используют приватную Docker bridge-сеть
- Nginx ждёт прохождения health check приложением перед приёмом трафика

### Устранение неполадок

| Проблема | Решение |
|----------|---------|
| `deploy.sh` завершается с ошибкой Let's Encrypt | Подождите propagation DNS, затем перезапустите `bash deploy.sh` |
| Nginx возвращает 502 после деплоя | Проверьте логи: `docker compose -p ranepa_shedule logs app` |
| Сертификаты не обновляются | Проверьте cron: `crontab -l` |
| Self-signed сертификат в браузере | Сертификат ещё не распространился; запустите certbot renew вручную |
| Nginx не запускается | Проверьте конфиг: `docker compose -p ranepa_shedule exec nginx nginx -t` |
| Health check приложения всегда падает | Увеличьте `start_period` в docker-compose.yml или проверьте логи app |

### Контрольный список безопасности

- [x] Только TLS 1.2+ (1.0/1.1 отключены)
- [x] HSTS с max-age=2 года
- [x] Только современные ECDHE cipher suites
- [x] Автоматическое обновление сертификатов через cron
- [ ] (Опционально) Добавить `security.txt` в `/app/security.txt`
- [ ] (Опционально) Добавить заголовки Content-Security-Policy в nginx
