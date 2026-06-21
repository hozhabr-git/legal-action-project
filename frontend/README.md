# LegalActions Frontend

Standalone React + Vite frontend for the Legal Management Module.

## Setup

```bash
cd frontend
cp ../.env.example .env
# Set VITE_API_URL=http://localhost:3000/api in .env
npm install
npm run dev
```

App: http://localhost:5173

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run test` | Run tests (Vitest + RTL) |
| `npm run verify` | typecheck + lint + test |

## Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:3000/api` | Backend API base URL |

## Default Login

Use backend seed credentials — password matches email, e.g. `admin@legalactions.com` / `admin@legalactions.com`
