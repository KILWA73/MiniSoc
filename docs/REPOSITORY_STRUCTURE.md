# MiniSOC Repository Structure

## Final naming

- Product name: `MiniSOC`
- Repository/root folder name: `MiniSOC`
- Internal npm package name: `minisoc`

`MiniSOC` was kept as the final product name because it is already concise, professional, and aligned with the product's purpose: a compact SOC workspace that runs both as a web app and as a desktop application.

## Active top-level structure

- `src/`
  React renderer, live MVP pages, route guards, state stores, shared UI, and frontend tests.
- `backend/`
  FastAPI application, Alembic migrations, services, repositories, models, and backend tests.
- `electron/`
  Desktop runtime orchestration, splash screen, secure config handling, and preload bridge.
- `scripts/`
  Node helpers that build the packaged backend runtime and run backend/E2E workflows.
- `tests/e2e/`
  Playwright-based end-to-end coverage for the real MVP flows.
- `infra/docker/`
  Optional local infrastructure helpers for PostgreSQL and SIEM-related services.
- `docs/`
  Architecture, security, reports, and archived planning/reference material.
- `.github/`
  CI automation and repository workflow definitions.

## Documentation layout

- `docs/architecture/`
  Deep technical blueprints and implementation architecture material.
- `docs/security/`
  Desktop threat model and local security boundary documentation.
- `docs/reports/`
  Report-alignment and implementation status documents.
- `docs/design/`
  Brand or visual design support files.
- `docs/archive/`
  Older planning documents, source extracts, presentations, and legacy blueprints kept for traceability instead of mixing with active docs.

## What was moved

- Docker Compose helpers moved from the repository root to `infra/docker/`.
- Playwright specs moved from `e2e/` to `tests/e2e/`.
- Active docs were grouped into `docs/architecture/`, `docs/security/`, `docs/reports/`, and `docs/design/`.
- Historical plans, presentations, extracted source material, and stale blueprints were moved into `docs/archive/`.
- The retired `ThreatMatrix` page was moved from `src/pages/` to `src/legacy/`.

## What was deleted

The following dead or duplicate frontend files were removed because the live router already points directly at the MVP pages under `src/pages/mvp/`:

- `src/pages/AdminPage.tsx`
- `src/pages/AIAnalyst.tsx`
- `src/pages/AlertsList.tsx`
- `src/pages/Dashboard.tsx`
- `src/pages/IncidentsPage.tsx`
- `src/pages/UsersPage.tsx`

The unused frontend-only alert simulator was also removed:

- `src/hooks/useLiveAlerts.ts`
- `src/hooks/useLiveAlerts.test.ts`

## What was intentionally kept

- `src/legacy/` remains in the repository as a clearly marked holding area for retired mock-driven UI that may still be useful as design reference.
- Generated directories such as `dist/`, `release/`, and local virtual environments are treated as build/runtime artifacts and should remain ignored rather than organized as source.
- `backend/.venv` and similar local dependency directories are not part of the repository structure contract and may exist locally for development only.

## Developer navigation

If you are new to the codebase, start here:

1. `README.md` for supported modes and common commands
2. `electron/main.cjs` for desktop boot orchestration
3. `src/routes/AppRouter.tsx` for the live frontend surface
4. `backend/app/main.py` plus `backend/app/api/` for backend entry points
5. `docs/architecture/minisoc-complete-blueprint.md` for the full system blueprint

## Reorganization intent

This structure is meant to make the repository presentation-ready and handoff-friendly:

- active runtime code is easy to find
- documentation is separated from source
- optional infrastructure helpers are grouped together
- historical material is preserved without polluting the working root
- tests are easier to locate by scope
