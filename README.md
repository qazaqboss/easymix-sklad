# EasyMix ERP — Workspace

## Быстрый старт

### 1. Запустить PostgreSQL и Redis
```bash
docker-compose up -d
```

### 2. Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed    # создаёт тестовые данные
npm run start:dev      # http://localhost:3001/api
                       # Swagger: http://localhost:3001/api/docs
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:3000
```

## Учётные записи (после seed)

| Email | Пароль | Роль |
|-------|--------|------|
| admin@easymix.kz | Admin123! | Администратор |
| production@easymix.kz | Manager123! | Менеджер производства |
| sales@easymix.kz | Sales123! | Менеджер продаж |

## Структура

```
Workspace/
├── backend/          # NestJS API
│   ├── src/
│   │   ├── modules/  # Auth, Warehouse, Recipes, Production, CRM, Sales, Reports
│   │   ├── prisma/   # Prisma Service
│   │   └── common/   # Guards, Decorators, Filters
│   └── prisma/       # Schema + Migrations + Seed
├── frontend/         # Next.js 14
│   ├── app/          # App Router pages
│   ├── components/   # UI + Layout компоненты
│   ├── lib/          # API client, utils
│   └── store/        # Zustand stores
└── docker-compose.yml
```
