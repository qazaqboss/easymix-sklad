#!/bin/bash
set -e

export PATH="$HOME/.nvm/versions/node/v20.20.1/bin:$PATH"
WORKSPACE="$(cd "$(dirname "$0")" && pwd)"
BACKEND="$WORKSPACE/backend"

echo "╔══════════════════════════════════════════════╗"
echo "║         EasyMix ERP — Запуск системы         ║"
echo "╚══════════════════════════════════════════════╝"

# 1. Check Node
echo ""
echo "→ Node.js: $(node --version)"
echo "→ npm:     $(npm --version)"

# 2. PostgreSQL — try to start or use local
echo ""
echo "→ Проверка PostgreSQL..."
if command -v docker &>/dev/null; then
  echo "  Docker найден, поднимаю контейнер..."
  cd "$WORKSPACE"
  docker compose up -d postgres redis
  echo "  Ожидание PostgreSQL..."
  sleep 5
elif command -v brew &>/dev/null && brew services list | grep -q postgresql; then
  brew services start postgresql
  echo "  PostgreSQL запущен через Homebrew"
else
  echo "  ⚠️  PostgreSQL не найден. Установите Docker или PostgreSQL:"
  echo "      brew install postgresql@15 && brew services start postgresql@15"
  echo ""
  echo "  Или скачайте Docker Desktop: https://docker.com/products/docker-desktop"
  echo ""
  echo "  Для быстрого теста можно использовать SQLite:"
  read -p "  Использовать SQLite (только для демо)? [y/N]: " use_sqlite
  if [[ "$use_sqlite" == "y" ]]; then
    sed -i '' 's|postgresql://.*|file:./dev.db"|' "$BACKEND/prisma/schema.prisma"
    sed -i '' 's|provider = "postgresql"|provider = "sqlite"|' "$BACKEND/prisma/schema.prisma"
    sed -i '' 's|DATABASE_URL=.*|DATABASE_URL="file:./dev.db"|' "$BACKEND/.env"
    echo "  ✓ Переключено на SQLite"
  fi
fi

# 3. Backend dependencies
echo ""
echo "→ Установка зависимостей backend..."
cd "$BACKEND"
npm install --silent 2>/dev/null

# 4. Prisma generate & migrate
echo "→ Генерация Prisma клиента..."
npx prisma generate

echo "→ Применение миграций..."
npx prisma db push --accept-data-loss 2>/dev/null || echo "  ⚠️  Миграция пропущена (нет БД)"

echo "→ Заполнение тестовыми данными..."
npx ts-node -r tsconfig-paths/register src/seed.ts 2>/dev/null || echo "  ⚠️  Seed пропущен (нет БД)"

# 5. Start backend
echo ""
echo "→ Запуск Backend API (порт 3001)..."
npx ts-node -r tsconfig-paths/register src/main.ts &
BACKEND_PID=$!
echo "  PID: $BACKEND_PID"
sleep 3

# 6. Frontend
if [ -d "$WORKSPACE/frontend" ] && [ -f "$WORKSPACE/frontend/package.json" ]; then
  echo ""
  echo "→ Запуск Frontend (порт 3000)..."
  cd "$WORKSPACE/frontend"
  npm install --silent 2>/dev/null
  npm run dev &
  FRONTEND_PID=$!
  echo "  PID: $FRONTEND_PID"
fi

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║  🚀 EasyMix ERP запущен!                     ║"
echo "║                                              ║"
echo "║  Backend API: http://localhost:3001/api      ║"
echo "║  Swagger:     http://localhost:3001/api/docs ║"
echo "║  Frontend:    http://localhost:3000          ║"
echo "║                                              ║"
echo "║  Логин:  admin@easymix.kz                   ║"
echo "║  Пароль: admin123                            ║"
echo "╚══════════════════════════════════════════════╝"
echo ""
echo "Нажмите Ctrl+C для остановки"
wait
