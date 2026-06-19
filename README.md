# DevSprint

AI-powered multi-tenant team workspace. Monorepo with shared Django backend for web and mobile.

## Structure

```
Live/
├── backend/    # Django + DRF API
├── frontend/   # Next.js web app
├── mobile/     # Expo mobile app
├── docs/       # Architecture and API docs
└── docker-compose.yml
```

## Quick start

### 1. Environment files

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
cp mobile/.env.example mobile/.env
```

### 2. Start backend

**Without Docker** (local Python + Postgres + Redis):

```bash
npm run dev:backend
```

**With Docker** (if installed):

```bash
npm run dev:backend:docker
```

If Docker is not installed:

```bash
sudo apt install docker.io docker-compose-plugin
sudo usermod -aG docker $USER   # log out and back in
```

- **API:** http://localhost:8000
- **Health:** http://localhost:8000/api/v1/health/
- **Admin:** http://localhost:8000/admin/

### 3. Frontend

```bash
npm install
npm run dev:frontend
```

Open http://localhost:3000 — the home page checks `/api/v1/health/`.

### 4. Mobile

```bash
npm run dev:mobile
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev:backend` | Local: Python venv + Django (needs Postgres + Redis) |
| `npm run dev:backend:docker` | Docker: Postgres + Redis + Django |
| `npm run dev:frontend` | Next.js dev server |
| `npm run dev:mobile` | Expo dev server |
| `npm run docker:up` | Full stack via Docker Compose |
| `npm run docker:down` | Stop containers |

## Docs

- [Architecture](docs/architecture.md)
- [API template](docs/api/README.md)
# Saas-Product
