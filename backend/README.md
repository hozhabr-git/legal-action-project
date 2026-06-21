# LegalActions Backend

Standalone NestJS API for the Legal Management Module.

## Setup

```bash
cd backend
cp ../.env.development .env   # optional — scripts also read ../.env.development
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

API: http://localhost:3000/api  
Swagger: http://localhost:3000/api/docs

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run e2e tests |
| `npm run verify` | typecheck + lint + test |
| `npm run db:seed` | Seed demo data (idempotent — safe to re-run) |
| `npm run db:reset` | Reset DB, run migrations, and seed |

## Roles

| Role | Description |
|------|-------------|
| `LEGAL_ADMIN` | Full access, bulk offboarding |
| `LEGAL_MANAGER` | Manage records, reassign ownership |
| `LEGAL_COUNSEL` | Create/update cases, contracts, notices |
| `VIEWER` | Read-only access |

## Environment

See `../.env.example` or `../.env.development`. Prisma and NestJS load, in order:

1. `backend/.env`
2. `../.env.development`
3. `../.env.example`

Key variables:

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — JWT signing secret
- `AI_PROVIDER` — `mock` or `openai`
- `CORS_ORIGIN` — Comma-separated frontend URLs for CORS (e.g. `http://localhost:5173,http://localhost:5175`)
