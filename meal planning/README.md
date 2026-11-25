# NutriAgent

NutriAgent is the monorepo for the personalized AI nutrition and meal-planning platform described in the project brief.

## Phase 0 included

- Monorepo scaffold for NestJS API + Vite React web app
- Docker Compose for PostgreSQL, Redis, MinIO, API, and web
- Environment config + typed configuration module
- Prisma schema for the application domain and seed data
- Swagger/OpenAPI setup and health endpoints
- Global response envelope and HTTP error handling

## Project structure

```bash
.
├── apps
│   ├── api
│   │   ├── prisma
│   │   └── src
│   └── web
│       ├── src
│       └── public
├── docker-compose.yml
├── .env.example
├── README.md
└── docs
    └── openapi.json
```

## Run locally

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev:api
npm run dev:web
```

Or use Docker:

```bash
docker compose up --build
```

## Verify

- API health: http://localhost:3000/health
- Swagger UI: http://localhost:3000/api/docs
- Web app: http://localhost:5173
- Postgres: localhost:5173
- Redis: localhost:6379
- MinIO Console: http://localhost:9001

## Seeded users

- admin@nutriagent.dev / admin123
- nutritionist1@nutriagent.dev / admin123
- nutritionist2@nutriagent.dev / admin123
- user1@nutriagent.dev / admin123
- user2@nutriagent.dev / admin123
- user3@nutriagent.dev / admin123
- user4@nutriagent.dev / admin123
- user5@nutriagent.dev / admin123
