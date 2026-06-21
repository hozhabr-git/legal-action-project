# LegalActions — Legal Management Module

AI-first legal workspace for managing cases, contracts, notices, deadlines, tasks, documents, and activity logs — with Persian (Jalali) date support, role-based access control, and an extensible AI abstraction layer.

## Features

| Area | Capabilities |
|------|--------------|
| **Cases** | Reference codes, types, status, priority, owners, parties, timeline |
| **Contracts** | Counterparty tracking, dates, key terms, case linking |
| **Notices** | Court, internal, client, and deadline notices |
| **Deadlines** | Upcoming, overdue, today, and assigned-to-me views |
| **Tasks** | Priority-based assignment linked to legal matters |
| **Documents** | Metadata management with access control |
| **Activity logs** | Full audit trail (create, update, reassign, offboard) |
| **Dashboard** | Permission-aware stats, deadlines, and recent activity |
| **AI** | Case analysis, summarization, text completion (Mock / OpenAI) |

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 18, Vite, TypeScript, RTL + Vazirmatn, Jalali calendar |
| Backend | NestJS, Clean Architecture (Domain → Infrastructure → Application → Presentation) |
| Database | PostgreSQL 16, Prisma ORM |
| Auth | JWT (Passport), 4-tier RBAC |
| API | REST, Swagger at `/api/docs` |
| AI | Strategy pattern — `mock` (default) or `openai` |
| Testing | Jest, Supertest (backend); Vitest, React Testing Library (frontend) |
| DevOps | Docker multi-stage builds, Compose (dev & prod), Nginx (prod) |

## Prerequisites

- **Node.js** 20+
- **PostgreSQL** 16+ (local install or Docker)
- **npm** (each app manages its own dependencies)

## Project Structure

```
LegalActions/
├── backend/                 # NestJS API (standalone)
├── frontend/                # React + Vite app (standalone)
├── docker/                  # Nginx config for production
├── docker-compose.dev.yml   # Dev stack (Postgres + API + web)
├── docker-compose.prod.yml  # Production stack
├── .env.example             # Environment template
├── .env.development         # Local development defaults
└── docs (*.md)              # Architecture, API, database, AI, verification
```

Each app has its own `package.json`, dependencies, and README:

- [backend/README.md](./backend/README.md)
- [frontend/README.md](./frontend/README.md)

## Quick Start

### 1. Environment

Copy the example env and adjust as needed:

```bash
cp .env.example .env.development
```

Key variables (see `.env.example` for the full list):

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | JWT signing secret (min 32 chars in production) |
| `AI_PROVIDER` | `mock` or `openai` |
| `CORS_ORIGIN` | Comma-separated frontend URLs |
| `VITE_API_URL` | Backend API base URL for the frontend |

Backend and Prisma load env from `backend/.env`, then `../.env.development`, then `../.env.example`.

### 2. Backend

```bash
cd backend
cp ../.env.example .env          # optional if .env.development is present
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api/docs

Ensure the database in `DATABASE_URL` exists before `db:push` (e.g. `createdb legalactions`).

### 3. Frontend

```bash
cd frontend
echo "VITE_API_URL=http://localhost:3000/api" > .env
npm install
npm run dev
```

- App: http://localhost:5173

### 4. Root convenience scripts

From the repository root:

```bash
npm run install:all      # Install backend + frontend deps
npm run backend:dev      # Start API in watch mode
npm run frontend:dev     # Start Vite dev server
npm run backend:seed     # Re-seed demo data
npm run verify           # Typecheck, lint, and test both apps
```

## Docker

### Development

Starts PostgreSQL, backend, and frontend with hot reload:

```bash
docker compose -f docker-compose.dev.yml up --build
```

### Production

```bash
cp .env.production .env   # set secrets before deploying
docker compose -f docker-compose.prod.yml up -d --build
```

Production serves the frontend on port **80** via Nginx; the API is proxied at `/api`.

## Roles & Seed Users

Password for each seed user **matches their email** (e.g. `manager@legalactions.com` / `manager@legalactions.com`).

| Email | Role | Access |
|-------|------|--------|
| admin@legalactions.com | Legal Admin | Full access, bulk offboarding |
| manager@legalactions.com | Legal Manager | Reassign ownership, delete records |
| counsel@legalactions.com | Legal Counsel | Create/update cases, contracts, notices, deadlines |
| viewer@legalactions.com | Viewer | Read-only |

## Verification

Run the full quality gate:

```bash
npm run verify
# or per app:
cd backend && npm run verify    # typecheck + lint + unit tests
cd frontend && npm run verify   # typecheck + lint + Vitest
```

See [VERIFICATION.md](./VERIFICATION.md) for the complete checklist (ports, RBAC, Swagger, dashboard, etc.).

## Documentation

| Document | Contents |
|----------|----------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Clean Architecture layers, auth flow, RBAC |
| [DATABASE.md](./DATABASE.md) | Schema, entities, relationships |
| [API_REFERENCE.md](./API_REFERENCE.md) | REST endpoints and examples |
| [AI_USAGE.md](./AI_USAGE.md) | AI abstraction layer, providers, auth, Swagger, API, testing |
| [PRESENTATION.md](./PRESENTATION.md) | Problem statement, differentiators, roadmap |
| [VERIFICATION.md](./VERIFICATION.md) | Setup and runtime verification checklist |
