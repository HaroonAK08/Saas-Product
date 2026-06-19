# DevSprint — Architecture

## Overview

DevSprint is a multi-tenant team workspace platform with three clients sharing one backend API.

```
┌─────────────┐     ┌─────────────┐
│  Frontend   │     │   Mobile    │
│  (Next.js)  │     │   (Expo)    │
└──────┬──────┘     └──────┬──────┘
       │                   │
       └─────────┬─────────┘
                 │ REST /api/v1
                 ▼
         ┌───────────────┐
         │ Django + DRF  │
         └───────┬───────┘
                 │
       ┌─────────┴─────────┐
       ▼                   ▼
  PostgreSQL            Redis
```

## Repository layout

| Path | Stack | Purpose |
|------|-------|---------|
| `backend/` | Django, DRF, PostgreSQL, Redis | Business logic and REST API |
| `frontend/` | Next.js, TypeScript, Tailwind | Web admin and management |
| `mobile/` | Expo, React Native | Daily task execution |
| `docs/` | Markdown | API and architecture docs |

## Backend structure

```
backend/
├── config/           # Django project settings, URLs, WSGI
│   └── settings/
│       ├── base.py
│       └── development.py
├── apps/             # Domain apps (accounts, workspaces, …)
│   └── core/         # Health check and shared utilities
├── requirements/
├── scripts/
└── manage.py
```

## API versioning

All endpoints are prefixed with `/api/v1/`.

Example: `GET /api/v1/health/`

Future versions will use `/api/v2/` without breaking v1 clients.

## Authentication

- **JWT** via `djangorestframework-simplejwt`
- Access token in `Authorization: Bearer <token>` header
- Refresh token flow (to be implemented in Phase 1)
- Public endpoints (e.g. health, register, login) use `AllowAny`

## CORS

Configured in `backend/config/settings/base.py` via `CORS_ALLOWED_ORIGINS`.

Default dev origins:
- `http://localhost:3000` — Next.js
- `http://localhost:8081` — Expo

## Local development

### Docker (recommended)

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

- API: http://localhost:8000
- Admin: http://localhost:8000/admin/
- Health: http://localhost:8000/api/v1/health/

### Without Docker (backend only)

Start Postgres and Redis locally, then:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements/dev.txt
export $(grep -v '^#' .env.example | xargs)  # adjust POSTGRES_HOST=localhost
python manage.py migrate
python manage.py runserver
```

## Environment variables

See `.env.example` in `backend/`, `frontend/`, and `mobile/`.

## Deployment (future)

| Service | Target |
|---------|--------|
| Frontend | Vercel |
| Backend | Railway / VPS |
| Database | Managed PostgreSQL |
| Cache | Redis (Upstash / Railway) |
