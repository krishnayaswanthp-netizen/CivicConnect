# CivicConnect Progress Log

This file tracks all major updates completed so far.

## Phase 1: Microservices Migration

- Split monolithic backend into dedicated services:
  - `services/report_service`
  - `services/issues_service`
  - `services/ai_service`
  - `services/notification_service`
- Updated gateway routing in `nginx/nginx.conf`:
  - `POST /api/report` -> `report-service`
  - `GET /api/issues` -> `issues-service`
- Updated orchestration in `docker-compose.yml` with service-to-service integration.
- Added architecture documentation in `MICROSERVICES_INTEGRATION.md`.

## Phase 2: Frontend Page Modularization

- Split single-page frontend into separate pages:
  - `frontend/landing.html`
  - `frontend/report.html`
  - `frontend/admin.html`
- Kept `frontend/index.html` as redirect entry to `landing.html`.
- Updated routing behavior in `frontend/js/modules/router.js` for cross-page navigation.

## Phase 3: Frontend Codebase Modularization

- Split JavaScript into modules under `frontend/js/modules/`:
  - `app-core.js`, `router.js`, `map.js`, `gps.js`, `search.js`, `wizard.js`,
    `tracker.js`, `forms.js`, `admin.js`, `data.js`, `bootstrap.js`
- Kept `frontend/js/app.js` as deprecated compatibility stub.
- Split CSS into modules:
  - `frontend/css/base.css`
  - `frontend/css/landing.css`
  - `frontend/css/report.css`
  - `frontend/css/admin.css`
- Converted `frontend/css/style.css` into a lightweight aggregator using `@import`.

## Phase 4: AI Labeling Reliability Fix

- Fixed non-labeling issue by strengthening `ai-service`:
  - Added deterministic fallback classifier when Hugging Face inference fails.
  - Improved request payload and response handling.
- Updated `report-service` fallback urgency handling to avoid unlabeled records.

## Phase 5: Security and Validation Hardening

- Added stricter report payload validation in `report-service`:
  - field length constraints
  - coordinate validation
  - image URL format checks
- Reduced PII exposure in `issues-service` response by limiting selected columns.
- Fixed frontend XSS injection surfaces in admin card rendering and map popups.
- Improved frontend submit error handling to show API validation errors clearly.
- Parameterized sensitive runtime values in `docker-compose.yml`.
- Added `.env.example` template for secure local configuration.

## Validation Completed

- `docker compose config` parse check passed.
- Python compile check passed (`python -m compileall services`).
- AI fallback label sanity checks passed.

## Next Recommended Checks

- Full runtime test with `docker compose up --build`.
- Manual E2E validation for:
  - case creation
  - urgency labeling
  - tracker lookup
  - admin dashboard/map rendering

## Phase 6: Frontend Maintainability Cleanup

- Removed all inline styles from:
  - `frontend/landing.html`
  - `frontend/report.html`
  - `frontend/admin.html`
- Introduced reusable UI classes for:
  - tracker modal components
  - report page header/progress/steps/map/review/wizard controls
  - admin header badges and map visibility states
- Kept IDs and structural hooks intact to avoid JS or backend integration regressions.
