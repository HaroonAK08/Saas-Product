#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
BACKEND_DIR="$(pwd)"

echo "==> DevSprint backend (local)"

if [ ! -f .env ]; then
  echo "==> Creating .env from .env.example"
  cp .env.example .env
fi

# Ensure Docker hostnames are swapped for local development
if grep -q '^POSTGRES_HOST=db' .env 2>/dev/null; then
  echo "==> Switching .env to localhost (was configured for Docker)"
  sed -i 's/^POSTGRES_HOST=db/POSTGRES_HOST=localhost/' .env
  sed -i 's|^REDIS_URL=redis://redis:6379/0|REDIS_URL=redis://localhost:6379/0|' .env
fi

if [ ! -d .venv ]; then
  echo "==> Creating Python virtualenv"
  python3 -m venv .venv
fi

# shellcheck disable=SC1091
source .venv/bin/activate

echo "==> Installing Python dependencies"
pip install -q -r requirements/dev.txt

set -a
# shellcheck disable=SC1091
source .env
set +a

if ! command -v pg_isready >/dev/null 2>&1; then
  echo "ERROR: pg_isready not found. Install PostgreSQL client: sudo apt install postgresql-client"
  exit 1
fi

if ! pg_isready -h "${POSTGRES_HOST:-localhost}" -p "${POSTGRES_PORT:-5432}" -q 2>/dev/null; then
  echo ""
  echo "ERROR: PostgreSQL is not running on ${POSTGRES_HOST:-localhost}:${POSTGRES_PORT:-5432}"
  echo ""
  echo "Option A — Install Docker (recommended):"
  echo "  sudo apt install docker.io docker-compose-plugin"
  echo "  sudo usermod -aG docker \$USER   # then log out and back in"
  echo "  npm run dev:backend:docker"
  echo ""
  echo "Option B — Start local PostgreSQL:"
  echo "  sudo apt install postgresql postgresql-contrib"
  echo "  sudo systemctl start postgresql"
  echo "  sudo -u postgres psql -c \"ALTER USER devsprint WITH PASSWORD 'devsprint';\""
  echo "  sudo -u postgres createdb -O devsprint devsprint || true"
  echo ""
  exit 1
fi

if ! command -v redis-cli >/dev/null 2>&1; then
  echo "ERROR: redis-cli not found. Install Redis: sudo apt install redis-tools redis-server"
  exit 1
fi

if ! redis-cli -u "${REDIS_URL:-redis://localhost:6379/0}" ping >/dev/null 2>&1; then
  echo ""
  echo "ERROR: Redis is not running (${REDIS_URL:-redis://localhost:6379/0})"
  echo "  sudo apt install redis-server"
  echo "  sudo systemctl start redis-server"
  echo ""
  exit 1
fi

echo "==> Running migrations"
python manage.py migrate --noinput

echo "==> Starting Django on http://localhost:8000"
python manage.py runserver 0.0.0.0:8000
