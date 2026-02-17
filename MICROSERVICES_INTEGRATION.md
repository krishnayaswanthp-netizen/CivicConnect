# CivicConnect Microservices Architecture

This project has been modularized into focused services while preserving frontend behavior and API paths.

## Public API Contract (unchanged)

- `POST /api/report` -> create a report
- `GET /api/issues` -> list reports

Frontend module scripts under `frontend/js/modules/` do not need endpoint changes.

## Services

- `report-service`:
  - Owns report intake and persistence.
  - Calls `ai-service` for urgency classification.
  - Triggers `notification-service` for critical alerts.
- `issues-service`:
  - Owns issue query/read operations.
- `ai-service`:
  - Encapsulates Hugging Face urgency inference.
- `notification-service`:
  - Handles critical alert notification flow (currently console-based).
- `nginx`:
  - API gateway + static frontend host.
- `db`:
  - PostgreSQL persistence.

## Integration Flow

1. Frontend sends `POST /api/report`.
2. Nginx routes to `report-service`.
3. `report-service` requests urgency from `ai-service` (`/internal/analyze`).
4. `report-service` writes issue row to Postgres.
5. `report-service` asynchronously sends `/internal/notify` to `notification-service`.
6. Frontend/admin fetches `GET /api/issues`.
7. Nginx routes to `issues-service`, which reads from Postgres.

## Environment Variables

- `HF_TOKEN`: token for Hugging Face API (recommended for best labels).
- `HF_API_URL`: model endpoint used by `ai-service`.
- `DATABASE_URL`: used by `report-service` and `issues-service`.
- `AI_SERVICE_URL`: used by `report-service`.
- `NOTIFICATION_SERVICE_URL`: used by `report-service`.

## Run

```bash
# optional: create .env from sample first
# cp .env.example .env
docker compose up --build
```

Then open: `http://localhost:8080`.
