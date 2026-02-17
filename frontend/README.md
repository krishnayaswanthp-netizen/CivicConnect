# CivicConnect - Future City Reporting

CivicConnect is a citizen-first reporting platform designed to empower urban communities to report issues, track progress, and verify solutions in real-time.

## Features

- **Report Issues**: Submit reports for road hazards, garbage dumps, streetlights, and more.
- **Location Tracking**: Automatically detect GPS location or select manually on a map.
- **Evidence Upload**: Attach images to your reports.
- **Admin Dashboard**: Visualize reported issues on a board view (Pending, In Progress, Resolved).
- **Responsive Design**: optimized for mobile and desktop, featuring a modern "Dark Cinematic Luxury" aesthetic.

## Tech Stack

- **Frontend**: Vanilla HTML, CSS, and JavaScript.
- **Backend**: FastAPI microservices.
- **Database**: PostgreSQL.
- **Gateway**: Nginx.
- **Maps**: Leaflet.js with OpenStreetMap.

## Setup & Running

Use Docker Compose from the project root:

```bash
# optional: copy env template and set HF token
# cp .env.example .env
docker compose up --build
```

Then open `http://localhost:8080`.

## Frontend Structure

- Pages:
  - `landing.html`
  - `report.html`
  - `admin.html`
- JavaScript modules:
  - `js/modules/`
- CSS modules:
  - `css/base.css`
  - `css/landing.css`
  - `css/report.css`
  - `css/admin.css`
  - `css/style.css` (aggregator)

## Architecture Notes

The UI contract remains unchanged:
- `POST /api/report`
- `GET /api/issues`

Gateway routes these endpoints to independent backend services. See `MICROSERVICES_INTEGRATION.md` for details.
See `../PROGRESS.md` for full implementation progress history.
