# CivicConnect

CivicConnect is a citizen reporting platform with a microservices backend and a modular multi-page frontend.

## Current Architecture

- Frontend pages:
  - `frontend/landing.html`
  - `frontend/report.html`
  - `frontend/admin.html`
- Frontend modules:
  - JS modules in `frontend/js/modules/`
  - CSS modules in `frontend/css/`
- Backend services:
  - `report-service`
  - `issues-service`
  - `ai-service`
  - `notification-service`
- Infra:
  - `nginx` gateway
  - `postgres` database

## Public API (stable)

- `POST /api/report`
- `GET /api/issues`

## Run

1. Create env file from template:
   - PowerShell: `Copy-Item .env.example .env`
   - Bash: `cp .env.example .env`
2. Set `HF_TOKEN` in `.env` (recommended).
3. Start services:

```bash
docker compose up --build
```

Open `http://localhost:8080`.

## Docs

- Integration details: `MICROSERVICES_INTEGRATION.md`
- Progress log of all updates: `PROGRESS.md`
