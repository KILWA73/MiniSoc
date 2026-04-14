# 1. Executive Summary

MiniSOC is a desktop-first SOC MVP with a React frontend (`src/`), FastAPI backend (`backend/app/`), and Electron shell (`electron/`) that boots an embedded backend in desktop mode.  
This review was based on actual implementation files (routes, services, models, scripts, tests, packaging, and CI), not README-only claims.

Overall maturity: **strong MVP / near-production for controlled single-workstation deployments**, but not enterprise production-ready.

Strongest parts:
- End-to-end vertical slice is real: auth, alerts, incidents, AI context, admin users, runtime status.
- Desktop runtime orchestration is substantial: secure-storage gate, setup flow, embedded backend startup, backend health gating.
- Security posture is better than typical MVPs: rate limiting on login, JWT expiry checks, DB-backed session revocation, WS one-time tickets, URL safety checks for integrations.

Weakest parts:
- Significant runtime coupling and dual source-of-truth complexity between Electron config and backend integration config.
- Heavy polling / duplicate fetch patterns in frontend and limited optimistic consistency.
- Test depth is good for core flows but still misses critical real-world failures (migration regressions, integration edge cases, desktop lifecycle race conditions, authorization matrix breadth).

# 2. Project Purpose

- **Observed purpose:** local/self-hosted SOC workspace for small teams/labs with dashboards, triage, incident workflow, AI-assisted analysis, and admin/runtime control.
- **Target user (observed):** operators/analysts/admins in single-org context (no multi-tenant architecture found).
- **Main workflows implemented:**
  - login/logout + session bootstrap
  - alert queue triage/assignment/status conversion to incidents
  - incident workflow with notes and close actions
  - contextual AI chat for alert/incident/general prompts
  - admin operations for users, runtime status, desktop config, integration controls, audit logs
- **Runtime modes implemented:**
  - web dev mode (`npm run dev` + backend uvicorn)
  - desktop dev mode (`npm run desktop:dev`)
  - packaged desktop mode (`npm run desktop:build` / `desktop:dist`)

# 3. Repository Structure

Active areas:
- `src/`: React app, pages, routes, UI, hooks, client-side tests.
- `backend/app/`: FastAPI API, business services, repositories, models, schemas.
- `backend/alembic/`: DB migrations.
- `electron/`: main/preload/config security/runtime bridge.
- `scripts/`: orchestration scripts for backend dev/test/e2e/desktop backend build.
- `tests/e2e/`: Playwright web-flow E2E.
- `docs/`: extensive architecture/security/audit docs.
- `.github/workflows/main.yml`: CI pipeline.

Support/build artifacts present (not primary source code):
- `dist/`: built frontend bundle.
- `backend/dist-desktop/`, `backend/build-desktop/`, `backend/.desktop-build/`: desktop backend build outputs/tooling.
- `node_modules/`, `backend/.venv/`: dependencies/env.

No separate `infra/` root observed in this repo snapshot; optional infra references exist in docs (`infra/docker/...`) but were not present as code directories in this audit.

# 4. Frontend Architecture

- **Entry and shell**
  - `src/main.tsx` bootstraps `App`.
  - `src/App.tsx` wires React Query, auth bootstrap, realtime sync, and toast container.
- **Routing**
  - `src/routes/AppRouter.tsx` uses `HashRouter` in desktop and `BrowserRouter` in web.
  - Route gating stack: `DesktopSetupGuard` -> `AuthGuard` -> `RoleGuard`.
  - Pages: `/dashboard`, `/alerts`, `/incidents`, `/ai`, `/users`, `/admin`, `/login`, `/setup`.
- **Layout**
  - `src/components/layout/MainLayout.tsx` composes sidebar/topbar/runtime banner + routed content.
  - `Sidebar` and `TopBar` each poll unread alerts separately (duplication).
- **State/data**
  - Remote state: React Query (`api` axios client in `src/services/api.ts`).
  - Local session state: Zustand `useAuthStore` (sessionStorage persistence).
  - Local SOC UI state: Zustand `useSOCStore` (quick actions, agent config, toasts).
- **Realtime**
  - `useRealtimeSync` requests `/auth/ws-ticket`, then WS to `/api/ws/stream` with subprotocol ticket.
  - Invalidates alerts/incidents/dashboard queries on WS payload events.
- **Page relationships**
  - Alerts page launches AI context and can convert to incident.
  - Incidents page links back to AI context.
  - Admin page unifies runtime panel + integrations + audit.
- **Where to start reading frontend**
  - `src/routes/AppRouter.tsx`
  - `src/services/api.ts`
  - `src/pages/mvp/AlertsPage.tsx`
  - `src/pages/mvp/IncidentsPage.tsx`
  - `src/pages/mvp/AdminPage.tsx`

# 5. Backend Architecture

- **Entry points**
  - API: `backend/app/main.py`
  - Desktop entry: `backend/app/desktop_entry.py` (runs migrations + seed + uvicorn)
- **Route organization**
  - `api/routes/auth.py`, `alerts.py`, `incidents.py`, `dashboard.py`, `ai.py`, `admin.py`, `runtime.py`
- **Service layer**
  - Core workflows in `services/*`: auth, alert, incident, dashboard, ai, runtime, integration control, admin, seed.
- **Data layer**
  - SQLAlchemy models in `models/*`
  - repository modules in `repositories/*`
  - migrations in `alembic/versions/*`
- **Auth/RBAC**
  - OAuth2 password login + bearer token.
  - JWT includes `jti`; backend checks active session in `auth_sessions`.
  - Role dependency gate `require_role(...)` on protected routes.
- **Runtime/config endpoints**
  - `/api/runtime/status`
  - `/api/admin/desktop-config` (read mostly; write blocked in desktop mode from backend side)
  - `/api/admin/integrations/*` for integration config/test/toggle.
- **Where to start reading backend**
  - `backend/app/main.py`
  - `backend/app/api/routes/auth.py`
  - `backend/app/services/auth_service.py`
  - `backend/app/services/alert_service.py`
  - `backend/app/services/integration_control_service.py`

# 6. Desktop / Electron Architecture

- **Desktop mode exists:** yes (`electron/main.cjs`, `preload.cjs`, `desktop-config.cjs`).
- **Startup behavior**
  - Single-instance lock.
  - Creates splash window.
  - Ensures/loads desktop config from `userData/desktop-config.json`.
  - Starts backend process (packaged `.exe` or dev Python entry).
  - Waits on `/health` before showing UI.
- **Backend communication**
  - Renderer gets API base URL from preload bridge (`window.minisocDesktop.apiBaseUrl`).
  - IPC handlers expose setup status, get/save config, restart backend.
- **Config flow**
  - Electron owns secure desktop config and writes encrypted secret fields when `safeStorage` available.
  - Backend receives effective config through environment variables at process launch.
- **Security model (observed)**
  - `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`.
  - external URL allowlist in main process.
  - secure storage fail-closed unless `MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE=1`.
- **Packaging flow**
  - `scripts/build-desktop-backend.mjs` uses PyInstaller -> `backend/dist-desktop/minisoc-backend`.
  - `electron-builder` includes renderer dist + electron files + backend runtime resource.

# 7. Feature Completeness

| Feature | Status | Evidence | Gaps | Risk |
|---|---|---|---|---|
| Login/authentication | Mostly implemented | `auth.py`, `auth_service.py`, `LoginPage.tsx`, tests | No refresh token rotation; session in sessionStorage; limited brute-force defense depth | Medium |
| RBAC / authorization | Mostly implemented | `require_role`, guarded routes/pages | Role checks are endpoint-level and page-level but no centralized permission matrix docs | Medium |
| Dashboard | Fully implemented (MVP scope) | `DashboardPage.tsx`, `dashboard_service.py` | Depends on alert sync quality; polling-heavy | Low-Med |
| Alerts | Fully implemented (MVP scope) | `AlertsPage.tsx`, `alerts.py`, `alert_service.py` | OpenSearch fallback is static mock list; potential stale merge behavior | Medium |
| Incidents | Mostly implemented | `IncidentsPage.tsx`, `incidents.py`, `incident_service.py` | Limited workflow states; no SLA/escalation engine | Medium |
| AI functionality | Mostly implemented | `AIAnalystPage.tsx`, `ai.py`, `ai_service.py` | Provider fallback may hide degraded real integration; no cost/latency/rate controls | Medium |
| Admin/users | Mostly implemented | `UsersPage.tsx`, `admin.py`, `admin_service.py` | No MFA, password policy hardening beyond length, no invite/reset workflow | Medium-High |
| Audit trail | Mostly implemented | `audit_logs` model/repo + admin UI | Integrity/tamper-proofing absent; no retention policy controls | Medium-High |
| Runtime/config management | Mostly implemented | runtime + integration routes, desktop runtime panel | Web vs desktop ownership split is complex | High |
| Desktop mode | Mostly implemented | electron main/preload/desktop config/setup | Race/lifecycle edge cases and secure-storage environment constraints | Medium-High |
| Packaging/build flow | Mostly implemented | npm scripts + pyinstaller + electron-builder + CI job | Code signing/auto-update absent | Medium |
| OpenSearch integration | Partially implemented | `opensearch_service.py`, integration tests | Falls back to synthetic alerts; limited ingestion/query semantics | Medium |
| Wazuh integration | Partially implemented (telemetry only) | `wazuh_service.py`, runtime panels | Not full event ingestion pipeline | Medium |
| Degraded/fallback behavior | Mostly implemented | runtime banner + fallback in services | Fallback realism and operator signaling can be clearer | Medium |
| Tests/validation | Mostly implemented for MVP | frontend vitest + backend unittest + Playwright + CI | Coverage depth uneven; no explicit coverage gates | Medium |

# 8. Data / Config / Integration Flow

- **Configuration sources**
  - Web mode: env variables (`Settings` in `backend/app/core/config.py`).
  - Desktop mode: Electron config is source of truth -> injected env for backend.
- **Secrets/settings handling**
  - Backend startup validates `SECRET_KEY` and `DEMO_ADMIN_PASSWORD` quality.
  - Electron encrypts secrets with `safeStorage` (`desktop-config.cjs`), with debug-only insecure fallback.
  - Integration service stores DB-side encrypted secret blobs via Fernet derived from `SECRET_KEY`.
- **Integrations wiring**
  - Integration catalog in `integration_control_service.py` (`opensearch`, `wazuh`, `ai_default`, `ollama`, `groq`, `gemini`).
  - Health/test endpoints update persisted integration status.
- **Optional integrations**
  - OpenSearch/Wazuh/AI providers optional; app remains functional with fallback/misconfigured states.
- **Degraded mode behavior**
  - `runtime_service.py` marks alerts source as `fallback` when OpenSearch unhealthy.
  - Frontend `RuntimeBanner` displays degraded state.
- **UI vs code configurability**
  - Desktop UI can configure many runtime fields via IPC.
  - Web mode relies on env and cannot mutate desktop config (returns 404/409 semantics).

# 9. Authentication / Authorization

- **Login flow**
  - `/api/auth/login` authenticates, issues JWT + `jti`, stores `auth_sessions` row.
  - Frontend stores token in Zustand session storage and bootstraps `/auth/me`.
- **Session/JWT behavior**
  - Expiry checked on client (`jwt.ts`) and server (`jti` session validation).
  - `/api/auth/logout` revokes current `jti`.
  - WS auth uses one-time ticket (`/auth/ws-ticket`) consumed once server-side.
- **Role protection**
  - Backend role guard: `require_role(["admin", ...])`.
  - Frontend route guard: `RoleGuard`.
- **Admin-only areas**
  - `/users`, `/admin`, and admin APIs.
- **Weaknesses**
  - No refresh token workflow.
  - No lockout/backoff policy beyond configurable rate limit.
  - Session token stored in browser session storage (acceptable for MVP, not strongest model).

# 10. Testing / Validation

- **Frontend tests**
  - Vitest/JSDOM tests for login, guards, realtime hook, store, page behavior.
- **Backend tests**
  - `unittest`-style API and service tests (auth, workflow, AI, OpenSearch, Wazuh, URL safety, seed, validation).
- **E2E**
  - Playwright scenario suite in `tests/e2e/mvp.spec.ts` with backend+frontend ephemeral startup scripts.
- **Electron tests**
  - Node test for pure config merge helpers (`electron/config-merge-pure.test.cjs`).
- **Coverage confidence**
  - Good confidence on happy-path MVP workflows.
  - Lower confidence on cross-process desktop failures, migration rollback/forward safety, and integration outage corner cases.
- **Major untested flows**
  - Concurrent admin updates / config race handling.
  - Backend restart failures mid-config-save in desktop mode.
  - Long-running session invalidation edge behavior across tabs/windows.

# 11. Build / Run / Packaging

- **Run (web/dev)**
  - `npm run dev` for frontend, `npm run dev:backend` for backend helper.
- **Run (desktop/dev)**
  - `npm run desktop:dev` starts Vite + Electron with backend auto-start.
- **Build**
  - `npm run build` builds frontend.
  - `npm run desktop:backend:build` creates backend executable.
  - `npm run desktop:build` / `desktop:dist` produce unpacked app/installer.
- **Strengths**
  - Clear script chain and CI checks for lint/type/test/build/security scans.
  - Desktop smoke script exists (`scripts/desktop-smoke.mjs`).
- **Fragility**
  - Python/venv path assumptions in scripts.
  - Multiple env defaults can hide misconfiguration during local runs.
  - Build toolchain complexity (Node + Python + PyInstaller + Electron Builder).

# 12. Main Problems / Technical Debt

Prioritized:
1. **Config ownership complexity** between Electron secure config, backend settings, and DB integration configs.
2. **Service duplication / repeated fetch patterns** in frontend (unread alerts queried in multiple components independently).
3. **Fallback behavior blending with production paths** (mock alerts can mask upstream issues if not clearly surfaced).
4. **Limited auth/session hardening depth** (no refresh tokens, no stronger device/session controls).
5. **Operational test gaps** around desktop lifecycle failure modes and integration chaos scenarios.

# 13. Improvement Opportunities

Quick wins:
- Centralize unread-alert query key and reuse via shared hook.
- Add explicit integration state badges/tooltips explaining fallback vs live.
- Add structured error surfaces for desktop backend restart failures.
- Phase 6 contract reference: `docs/operations/desktop-lifecycle-failure-contracts.md` defines deterministic startup-timeout, restart-failure, and secure-storage-unavailable semantics.
- Phase 7 reference: `docs/architecture/ui-consistency-phase7.md` defines shared layout density rules and page consistency rollout.
- Phase 8 reference: `docs/testing/phase8-test-contracts.md` defines migration smoke, concurrency, and degraded/fallback UX test contracts.
- Phase 9 reference: `docs/release/phase9-release-contracts.md` defines release signing/update strategy artifacts, checklist automation gates, and runbook validation contracts.
- Phase 9.1 reference: `release/checksums.sha256` and `release/evidence/signing-verification.json` are now checklist-validated release artifacts, and strict dry-run can be executed via `node scripts/release-checklist.mjs --mode=strict --allow-missing-signing`.

Medium improvements:
- Define a single runtime config contract and reduce duplicated config persistence layers.
- Add integration-specific retries/backoff telemetry and clearer health reason taxonomy.
- Expand RBAC tests with explicit matrix (role x endpoint x method).

Major upgrades:
- Introduce refresh-token/session management with revocation and device/session listing.
- Add code signing + update channel for desktop distribution.
- Introduce architecture boundary modules (domain service interfaces) to decouple route/service/repo sprawl.

# 14. Recommended Upgrade Roadmap

1. **Foundation**
   - Document canonical config source per mode.
   - Add runtime observability counters/log correlation IDs.
2. **Architecture cleanup**
   - Unify integration config read/write strategy (desktop vs web).
   - Reduce duplicated state-fetch patterns in frontend.
3. **UI/UX cleanup**
   - Improve degraded-mode UX with actionable remediation links.
   - Improve admin page discoverability and form validation feedback.
4. **Backend hardening**
   - Add refresh tokens and stricter session policy.
   - Expand URL safety and outbound request policy controls.
5. **Integration improvements**
   - Improve OpenSearch/Wazuh failure semantics and health diagnostics.
6. **Testing improvements**
   - Add desktop process lifecycle integration tests.
   - Add migration smoke tests against fresh and existing DB snapshots.
7. **Documentation improvements**
   - Keep architecture doc synchronized with code paths; mark legacy docs explicitly.

# 15. Code Navigation Guide

Open first:
- `package.json`
- `src/routes/AppRouter.tsx`
- `src/services/api.ts`
- `backend/app/main.py`
- `electron/main.cjs`

Trace login flow:
- `src/pages/LoginPage.tsx` -> `backend/app/api/routes/auth.py` -> `backend/app/services/auth_service.py` -> `backend/app/repositories/auth_sessions.py`

Trace alerts flow:
- `src/pages/mvp/AlertsPage.tsx` -> `backend/app/api/routes/alerts.py` -> `backend/app/services/alert_service.py` -> `backend/app/services/opensearch_service.py` + `backend/app/repositories/alerts.py`

Trace incidents flow:
- `src/pages/mvp/IncidentsPage.tsx` -> `backend/app/api/routes/incidents.py` -> `backend/app/services/incident_service.py` -> `backend/app/repositories/incidents.py`

Trace admin/runtime flow:
- `src/pages/mvp/AdminPage.tsx`
- `src/components/admin/DesktopRuntimePanel.tsx`
- `src/components/admin/IntegrationControlPlane.tsx`
- `backend/app/api/routes/admin.py`
- `backend/app/services/runtime_service.py`
- `backend/app/services/integration_control_service.py`

Trace desktop startup flow:
- `electron/main.cjs`
- `electron/desktop-config.cjs`
- `electron/preload.cjs`
- `backend/app/desktop_entry.py`

# 16. Final Verdict

Current maturity: **strong MVP (approaching near-production for controlled desktop deployments)**.

Classification:
- **MVP:** surpassed.
- **Strong MVP:** yes.
- **Near-production:** partly, for constrained environments.
- **Production-ready (broad enterprise):** no.

Must happen before major upgrades:
- Resolve config ownership complexity and integration state consistency.
- Improve auth/session model.
- Expand failure-mode testing for desktop and integrations.

Must happen before safe handoff/deployment at higher assurance:
- Define operational runbooks and incident response for degraded integrations.
- Add stronger release hardening (signing/update/security baselines).
- Add stronger automated regression and migration safety nets.

# 17. Appendix

Important file paths:
- `src/routes/AppRouter.tsx`
- `src/pages/mvp/AdminPage.tsx`
- `src/components/admin/DesktopRuntimePanel.tsx`
- `backend/app/main.py`
- `backend/app/services/integration_control_service.py`
- `backend/app/services/auth_service.py`
- `backend/app/services/opensearch_service.py`
- `backend/app/services/wazuh_service.py`
- `electron/main.cjs`
- `electron/desktop-config.cjs`
- `scripts/build-desktop-backend.mjs`
- `.github/workflows/main.yml`

Assumptions made:
- Dist/build artifact folders are generated outputs, not primary development targets.
- `infra/docker` is referenced in docs but not present in audited code snapshot.

Unresolved uncertainties:
- Exact production deployment topology beyond local desktop / local web dev.
- Whether certain docs under `docs/archive` are intentionally retained historical references or still inform active implementation.

Useful notes:
- Some documentation is extensive and high quality, but code truth occasionally diverges from broad claims; prioritize code-level verification for future upgrades.
