# NutriAgent

NutriAgent is split into separate Frontend and Backend projects.

## Project structure

```text
Nutrition Project/
├── Frontend/
│   ├── package.json
│   ├── .env.example
│   ├── public/
│   └── src/
├── Backend/
│   ├── package.json
│   ├── .env.example
│   ├── prisma/
│   └── src/
├── docs/
│   └── openapi.json
├── docker-compose.yml
├── package.json
└── README.md
```

## Install

```powershell
npm run install:all
Copy-Item Backend\.env.example Backend\.env
Copy-Item Frontend\.env.example Frontend\.env
```

## Run locally

Start the backend:

```powershell
npm run dev:backend
```

Start the frontend in another terminal:

```powershell
npm run dev:frontend
```

## Database setup

```powershell
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

## Run with Docker

```powershell
npm run docker:up
```

## Verify

- Frontend: http://localhost:5173
- API health: http://localhost:3000/health
- Swagger UI: http://localhost:3000/api/docs
- PostgreSQL: localhost:5432
- Redis: localhost:6379
- MinIO console: http://localhost:9001

## Seeded users

- admin@nutriagent.dev / admin123
- nutritionist1@nutriagent.dev / admin123
- nutritionist2@nutriagent.dev / admin123
- user1@nutriagent.dev / admin123
- user2@nutriagent.dev / admin123
- user3@nutriagent.dev / admin123
- user4@nutriagent.dev / admin123
- user5@nutriagent.dev / admin123
