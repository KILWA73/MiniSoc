# MiniSOC Full Due-Diligence Audit Report

Audit date: 2026-04-12
Repository root inspected: `C:\MiniSOC`
Audit type: architecture, security, quality, runtime, packaging, documentation, and production-readiness review

## 1. Executive Summary

MiniSOC is a desktop-first SOC MVP with a React 18/Vite/TypeScript renderer, FastAPI backend, SQLAlchemy/Alembic persistence, PostgreSQL-oriented web mode, SQLite-oriented desktop mode, optional OpenSearch/Wazuh telemetry, contextual AI analysis, and an Electron desktop shell.

The repository is no longer a pure mock/demo shell. Core MVP flows are implemented in real code: login, RBAC, dashboard, alerts, incidents, contextual AI, admin users, audit logs, desktop setup, runtime status, WebSocket invalidation, and packaged Electron startup. Evidence includes active routes in `backend/app/api/routes/*.py`, SQLAlchemy models in `backend/app/models/*.py`, React MVP pages under `src/pages/mvp/`, and Electron orchestration in `electron/main.cjs`.

The project is not 100% complete or fully production-hardened. It is best classified as a strong local MVP and self-hosted desktop candidate with meaningful tests and working packaging. The highest-priority blockers are bearer-token leakage in the WebSocket query string and access logs, admin-configurable outbound service URLs without SSRF guardrails, long-lived session tokens without revocation or refresh, desktop secure-storage edge cases, optional SIEM integrations that remain shallow, and dev dependency advisories from the Vite/esbuild toolchain.

Overall verdict: usable for controlled demos, labs, and trusted workstation deployments after normal setup; not safe to call enterprise production-ready without the P0/P1 remediation items in `docs/audits/REMEDIATION_PLAN.md`.

## 2. Scope Of Analysis

### Inspected repository areas

| Area | Evidence reviewed |
| --- | --- |
| Project metadata | `package.json`, `package-lock.json`, `.env.example`, `.gitignore`, `README.md` |
| Frontend source | `src/App.tsx`, `src/main.tsx`, `src/routes/*.tsx`, `src/pages/*.tsx`, `src/pages/mvp/*.tsx`, `src/features/alerts/components/*.tsx`, `src/services/api.ts`, `src/store/*.ts`, `src/hooks/*.ts`, `src/lib/*.ts`, `src/data/mockData.ts`, frontend tests |
| Backend source | `backend/app/main.py`, `backend/app/core/*.py`, `backend/app/api/routes/*.py`, `backend/app/api/deps/*.py`, `backend/app/models/*.py`, `backend/app/repositories/*.py`, `backend/app/schemas/*.py`, `backend/app/services/*.py`, `backend/app/desktop_entry.py`, `backend/app/seed.py`, backend tests |
| Database | `backend/alembic.ini`, `backend/alembic/versions/20260409_0001_report_aligned_mvp.py`, SQLAlchemy models |
| Desktop runtime | `electron/main.cjs`, `electron/preload.cjs`, `electron/desktop-config.cjs`, `electron/config-merge-pure.cjs`, `electron/splash.html`, `backend/minisoc_backend.spec` |
| Build and packaging | `scripts/*.mjs`, `package.json` scripts and `build` config, `playwright.config.ts`, `vite.config.ts`, `pytest.ini` |
| DevOps | `.github/workflows/main.yml`, `infra/docker/postgres.compose.yml`, `infra/docker/siem.compose.yml` |
| Tests | `backend/tests/*.py`, `src/**/*.test.ts`, `src/**/*.test.tsx`, `tests/e2e/mvp.spec.ts`, `electron/config-merge-pure.test.cjs` |
| Documentation | `README.md`, `docs/REPOSITORY_STRUCTURE.md`, `docs/security/desktop-security.md`, `docs/architecture/minisoc-complete-blueprint.md`, `docs/reports/*`, `docs/archive/*` |
| Sensitive files | `.env` and `backend/.env` presence only; values were intentionally not copied or reported |

### Executed validation

| Command | Result | Notes |
| --- | --- | --- |
| `npm run typecheck` | Passed | TypeScript completed without errors |
| `npm run lint` | Passed | ESLint completed without errors |
| `npm run test` | Passed | 7 test files, 29 tests passed; Vite emitted deprecated `esbuild`/`oxc` option warnings |
| `npm run test:backend` | Passed | 22 unittest tests passed; observed expected local warnings for OpenSearch fallback, Wazuh auth failure test, and `python-jose` UTC deprecation |
| `npm run test:electron-config` | Passed | 2 Electron config merge tests passed |
| `npm run build` | Passed | Vite production build completed; largest chunks were `DashboardPage` at about 381 KB and main `index` at about 296 KB before gzip |
| `npm audit --audit-level=moderate` | Failed | 2 moderate advisories through `vite` and `esbuild`; forced fix would install a breaking Vite major |
| `bandit -r backend/app` | Passed | No issues identified; 2,486 backend source lines scanned, 1 skipped `#nosec` line |
| `pip-audit -r backend/requirements.txt` | Not run | `pip-audit` was not installed locally |
| `npm run test:e2e` | Passed | 5 Playwright tests passed: login/dashboard, alerts, incident workflow, AI chat, admin page |
| `npm run desktop:build` | Passed | Vite build, PyInstaller backend runtime, and `electron-builder --dir` completed; generated artifacts were removed after evidence was recorded |

### Execution limitations

- The audit did not run `npm run desktop:dist`; only the unpacked desktop build command `npm run desktop:build` was requested and executed.
- The audit did not launch the generated `release\win-unpacked\MiniSOC.exe` interactively after packaging, because generated artifacts were removed after validation.
- Live OpenSearch and Wazuh services were not exercised. Their behavior was assessed statically and through existing fallback/mock tests.
- AI providers were not called live. Existing tests stub or mock provider behavior.
- `pip-audit` was unavailable locally, so Python dependency vulnerability assessment is limited to Bandit static analysis plus manual package review.

## 3. Project Overview

MiniSOC is a compact SOC workbench for analysts and administrators. Its current implementation focuses on a report-aligned MVP:

- Authentication with seeded/admin bootstrap and `/api/auth/login` plus `/api/auth/me`.
- Role-based access using `admin`, `analyst`, and `viewer`.
- Dashboard metrics from backend aggregations.
- Alert list/detail workflow backed by OpenSearch plus a local SQL overlay.
- Incident board/detail workflow with notes and close/update actions.
- Contextual AI analysis for alert and incident contexts.
- Admin users, integration module health, desktop runtime settings, and audit-log visibility.
- Desktop mode where Electron starts a local FastAPI runtime and loads the built React app.

Target users are SOC analysts, security labs, demo environments, and small self-hosted teams. The project is not yet a managed multi-tenant SIEM, compliance-grade audit platform, or hardened enterprise desktop security product.

## 4. Architecture Review

```mermaid
flowchart TD
    Operator["Operator"] --> Renderer["React renderer"]
    Renderer --> API["FastAPI REST API"]
    Renderer --> WS["FastAPI WebSocket stream"]
    Electron["Electron main process"] --> Renderer
    Electron --> BackendRuntime["Local FastAPI runtime"]
    BackendRuntime --> API
    BackendRuntime --> DB[("PostgreSQL in web mode / SQLite in desktop mode")]
    BackendRuntime --> OpenSearch["Optional OpenSearch alerts"]
    BackendRuntime --> Wazuh["Optional Wazuh API telemetry"]
    BackendRuntime --> AIProviders["Optional Groq / Gemini / Ollama"]
```

### Strengths

| Strength | Evidence |
| --- | --- |
| Clear backend layering | Routes, schemas, repositories, services, and models are separated under `backend/app/` |
| Real auth/RBAC foundation | `backend/app/api/routes/auth.py`, `backend/app/api/deps/roles.py`, `backend/app/services/auth_service.py`, `backend/app/core/security.py` |
| Desktop orchestration is real | `electron/main.cjs` owns backend startup, port selection, health polling, splash window, backend shutdown, and packaged runtime path resolution |
| Desktop config has a secure-storage design | `electron/desktop-config.cjs` uses Electron `safeStorage` and stores encrypted values with `enc:` prefixes when available |
| Core MVP pages are API-driven | `src/pages/mvp/*.tsx` calls `src/services/api.ts` and uses TanStack Query |
| Realtime invalidation exists | `backend/app/core/events.py`, `backend/app/main.py`, `src/hooks/useRealtimeSync.ts` |
| Regression coverage is meaningful | Backend API tests, frontend page tests, Electron config tests, and Playwright E2E tests exist and passed |

### Weaknesses

| Weakness | Evidence |
| --- | --- |
| WebSocket auth leaks bearer tokens into URLs and access logs | `src/lib/runtime.ts:9-11`, `src/hooks/useRealtimeSync.ts:16`, `backend/app/main.py:45-61`; confirmed in Playwright server output |
| Token lifecycle is MVP-level | 7-day JWT default in `backend/app/core/config.py:17`; persisted in `sessionStorage` by `src/store/useAuthStore.ts:34-36`; no refresh/revocation |
| Optional integrations are shallow | `backend/app/services/wazuh_service.py` polls manager/agent telemetry only; OpenSearch reads alert documents but does not implement deep Wazuh ingestion |
| Admin-configured outbound URLs lack SSRF hardening | Ollama, Wazuh, and OpenSearch targets are configurable and requested by backend services |
| Desktop secure-storage failure path has fragile behavior | `electron/desktop-config.cjs:32-44` and `electron/desktop-config.cjs:297-309` allow secret discard during normalization |
| Legacy mock-era data remains in source | `src/data/mockData.ts`, `src/legacy/*`, and `src/store/useSOCStore.ts` retain historical MiniGuard/mock references |

## 5. Repository Structure Review

The repository is substantially cleaner than a prototype. Top-level folders are purpose-driven:

| Folder | Assessment |
| --- | --- |
| `src/` | Active React renderer, tests, stores, hooks, routes, MVP pages, and feature components |
| `backend/` | Active FastAPI app, migrations, packaged backend spec, requirements, tests |
| `electron/` | Active desktop orchestration, config, preload, splash |
| `scripts/` | Active build/test orchestration scripts |
| `tests/e2e/` | Active Playwright coverage |
| `infra/docker/` | Optional local infrastructure compose files |
| `docs/` | Active architecture/security/report docs and archived materials |
| `.github/` | CI workflow for Bandit, backend tests, frontend tests/build |

Root clutter is acceptable. Local dependency/build caches exist (`node_modules`, `backend/.venv`, `backend/.desktop-build`) but are ignored and treated as local artifacts. `.env` and `backend/.env` are present locally and are ignored; their values were not inspected or reported.

Remaining structure debt:

- `src/data/mockData.ts` still contains a large mock data layer and historical `MiniGuard` wording.
- `src/legacy/` is intentionally isolated, but it still carries retired mock-driven screens.
- `src/store/useSOCStore.ts` imports `MOCK_QUICK_ACTIONS` for fixed AI prompt presets and still has historical comments.
- The repo has generated documentation/archive files that are useful for traceability but large; future docs should clearly distinguish active source docs from historical material.

## 6. Feature Completeness Matrix

| Feature | Status | Evidence | Gap | Risk |
| --- | --- | --- | --- | --- |
| Authentication | Mostly implemented | `backend/app/api/routes/auth.py`, `backend/app/services/auth_service.py`, `src/pages/LoginPage.tsx`, backend auth tests | No refresh token or revocation; long default JWT lifetime | Medium |
| RBAC | Mostly implemented | `backend/app/api/deps/roles.py`, route dependencies on admin/analyst mutations | AI routes are authenticated but not role/cost restricted; no last-admin guard | Medium |
| Dashboard | Mostly implemented | `backend/app/services/dashboard_service.py`, `src/pages/mvp/DashboardPage.tsx`, tests | Aggregates in Python and depends on alert sync cache; not large-scale analytics | Low |
| Alerts | Mostly implemented | `backend/app/api/routes/alerts.py`, `backend/app/services/alert_service.py`, `src/pages/mvp/AlertsPage.tsx`, alert tests | OpenSearch field normalization is basic; external severity/status values can drift | Medium |
| Incidents | Mostly implemented | `backend/app/api/routes/incidents.py`, `backend/app/services/incident_service.py`, `src/pages/mvp/IncidentsPage.tsx` | Notes/title/body validation is weak; cannot clear assignee with `null` update | Low |
| AI Assistant | Partially implemented | `backend/app/api/routes/ai.py`, `backend/app/services/ai_service.py`, `src/pages/mvp/AIAnalystPage.tsx` | Provider fallback returns mock text; no prompt size guard; no provider allowlist beyond UI model choices | Medium |
| Admin/users | Mostly implemented | `backend/app/api/routes/admin.py`, `backend/app/services/admin_service.py`, `src/pages/mvp/UsersPage.tsx`, `src/pages/mvp/AdminPage.tsx` | No last-admin/self-lockout guard; update audit details are sparse | Medium |
| Audit logs | Basic implemented | `backend/app/models/audit_log.py`, `backend/app/repositories/audit_logs.py`, admin UI | Audit data may include note excerpts and lacks retention/redaction policy | Medium |
| Realtime | Partially implemented | `backend/app/core/events.py`, `backend/app/main.py`, `src/hooks/useRealtimeSync.ts` | In-memory only, token in query string, no reconnect/backoff strategy | High |
| Desktop mode | Mostly implemented | `electron/main.cjs`, `electron/preload.cjs`, `electron/desktop-config.cjs`, `src/pages/DesktopSetupPage.tsx` | Secure-storage unavailable path is fragile; packaged app launch not manually smoke-tested in this audit | Medium |
| Packaged build | Mostly implemented | `backend/minisoc_backend.spec`, `scripts/build-desktop-backend.mjs`, `package.json` build config | Unpacked build passes; installer/signing/auto-update not verified | Medium |
| Persistence | Mostly implemented | SQLAlchemy models, Alembic baseline migration, SQLite E2E, Postgres default | Few DB-level enum/check constraints; seed behavior differs by desktop/web | Low |
| OpenSearch | Partial optional integration | `backend/app/services/opensearch_service.py` | Basic alert query/normalization; no auth/TLS production profile enforcement in local desktop defaults | Medium |
| Wazuh | Partial optional telemetry | `backend/app/services/wazuh_service.py`, docs clarify telemetry only | Not a full Wazuh alert ingestion pipeline | Medium |
| Config/settings | Mostly implemented | `electron/desktop-config.cjs`, `backend/app/services/desktop_config_service.py`, `src/components/admin/DesktopRuntimePanel.tsx` | URL validation is syntactic only; no private-network restrictions; secrets still enter backend env | Medium |
| Bootstrap | Mostly implemented | `backend/app/desktop_entry.py`, `backend/app/services/seed_service.py`, desktop setup guard | Web mode still requires explicit migration/seed; desktop secure-storage failure edge case | Medium |
| Degraded mode | Implemented for SIEM fallback | `backend/app/services/runtime_service.py`, `src/components/layout/RuntimeBanner.tsx` | Fallback data can be mistaken for live data if banners are missed | Low |

## 7. Security Review

### High severity

| Issue | Affected files | Why it matters | Remediation |
| --- | --- | --- | --- |
| Bearer token is sent in WebSocket query string and logged | `src/lib/runtime.ts:9-11`, `src/hooks/useRealtimeSync.ts:16`, `backend/app/main.py:45-61` | Playwright server output showed Uvicorn logging full `/api/ws/stream?token=...` URLs. Anyone with access to logs can replay tokens until expiry. | Replace query-token WebSocket auth with a one-time socket ticket, subprotocol token with logging controls, or short-lived cookie-based socket auth. Disable access logging or redact query strings for WebSocket URLs. |

### Medium severity

| Issue | Affected files | Why it matters | Remediation |
| --- | --- | --- | --- |
| Seven-day JWTs stored in session storage with no revocation | `backend/app/core/config.py:17`, `src/store/useAuthStore.ts:34-36`, `src/services/api.ts` | XSS or local browser compromise exposes a bearer token valid for days. Logout only clears the frontend store and does not invalidate tokens server-side. | Use shorter access tokens, refresh rotation or server-side revocation, and consider in-memory storage or secure httpOnly cookies depending on deployment mode. |
| Admin-configurable outbound URLs can become SSRF primitives | `backend/app/services/ai_service.py:63-64`, `backend/app/services/wazuh_service.py:55-77`, `backend/app/services/opensearch_service.py:29`, `electron/desktop-config.cjs:362-407` | A malicious admin or compromised renderer/admin session can point Ollama/Wazuh/OpenSearch to internal services and make backend-origin requests. | Add URL allowlists, block private/link-local metadata ranges where not explicitly allowed, disable redirects, and separate local-only provider URLs from production URLs. |
| Desktop secure-storage unavailable path can discard persisted secrets | `electron/desktop-config.cjs:32-44`, `electron/desktop-config.cjs:223-245`, `electron/desktop-config.cjs:297-309` | `ensureDesktopConfig` serializes with `allowDiscardSecrets: true`; if `safeStorage` is unavailable and insecure fallback is not enabled, secrets can be written as empty values, causing unstable generated secrets across restarts. | Fail closed on missing `safeStorage` for required secrets, or write a clear setup-blocked state without discarding generated secret material. Add a unit test simulating `safeStorage.isEncryptionAvailable() === false`. |
| TLS verification defaults are weak for optional desktop telemetry | `backend/app/core/config.py:40`, `electron/desktop-config.cjs:90-106`, `backend/app/services/wazuh_service.py:38-39` | Wazuh verification defaults false and warnings are globally disabled when disabled. Desktop OpenSearch defaults also disable TLS/cert validation for local convenience. | Keep local/dev defaults explicit, but add production profile checks and UI warnings. Do not globally suppress urllib warnings outside local/test. |
| Electron opens external URLs without scheme allowlist | `electron/main.cjs:368-369` | `shell.openExternal(url)` can open arbitrary protocols if renderer content creates them. Markdown is sanitized, but defense-in-depth is still missing. | Only allow `https:` and a small list of expected external hosts, or prompt before opening unknown schemes. |
| AI and audit persistence may capture sensitive analyst text | `backend/app/services/ai_service.py`, `backend/app/services/incident_service.py:249` | Prompts, AI responses, and the first 120 chars of incident notes are stored without retention/redaction controls. | Add retention policy, field-level redaction, and a configuration switch for prompt/response persistence. |

### Low severity

| Issue | Affected files | Why it matters | Remediation |
| --- | --- | --- | --- |
| AI routes are available to viewers | `backend/app/api/routes/ai.py` | Authenticated viewers can create AI conversations and consume provider resources. | Restrict AI analysis to `admin`/`analyst` or apply separate rate limits/quotas. |
| Admin can deactivate/demote self or last admin | `backend/app/services/admin_service.py:83-122` | A single admin can lock the deployment out through normal UI/API usage. | Add last-active-admin and self-demotion/self-deactivation guards. |
| Input size validation is incomplete | `backend/app/schemas/ai.py:8-13`, `backend/app/schemas/incident.py:9-26` | Large prompts/notes/titles can cause provider cost spikes, DB bloat, or poor UX. | Add `StringConstraints` with min/max lengths for AI prompt/system prompt, incident title/description, and note body. |
| CORS includes `null` origin | `backend/app/core/config.py:20`, `backend/app/main.py:28-34` | Useful for desktop/file contexts, but risky if carried unchanged into web production. | Separate desktop and web CORS profiles. Do not allow `null` in web production. |
| Local `.env` files exist | `.env`, `backend/.env`, `.gitignore` | Local secrets may exist on disk. They are ignored, but should never be committed or copied into reports. | Continue ignoring; add secret scanning in CI if possible. |

### Positive security controls

- Placeholder startup secrets are rejected by `backend/app/core/config.py:45-58`.
- Password hashing uses bcrypt with a 72-byte guard in `backend/app/core/security.py`.
- Login rate limiting is configured through SlowAPI in `backend/app/main.py` and auth routes.
- Admin/user schema validation rejects malformed email and overlong password payloads in `backend/app/schemas/admin.py`.
- AI markdown rendering uses `react-markdown` plus `rehype-sanitize` in `src/pages/mvp/AIAnalystPage.tsx:187-188`.
- Electron uses `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true` in `electron/main.cjs`.
- Electron preload exposes a small IPC surface in `electron/preload.cjs`.
- Bandit found no backend static issues in the scanned source.

## 8. Vulnerability & Risk Findings

| Risk | Evidence | Impact | Priority |
| --- | --- | --- | --- |
| Dev dependency vulnerability | `npm audit --audit-level=moderate` reported `esbuild <=0.24.2` via `vite <=6.4.1` | Dev server can be abused if exposed; forced fix requires breaking Vite major | P0/P1 depending release posture |
| WebSocket access logs leak tokens | E2E output showed token-bearing URL accepted by Uvicorn | Token replay by log readers | P0 |
| Packaged build is unsigned | `package.json` build config has `signAndEditExecutable: false` | No publisher trust, SmartScreen friction, tamper resistance gap | P1 |
| No auto-update or update integrity flow | No update tooling in package metadata or Electron code | Desktop patch distribution remains manual | P2 |
| OpenSearch/Wazuh unavailable path is fallback-driven | `opensearch_service.py` returns built-in fallback alerts | Demo continuity is good, but production observability may be false-confidence prone | P1 |
| PyInstaller hidden import warnings | `npm run desktop:build` completed with hidden import warnings for optional DB/parser modules | Not immediately broken, but packaging should monitor warnings | P2 |
| Static shell usage in tooling | `scripts/run-e2e-frontend.mjs` uses static shell commands | Low risk because command strings are static, but the runtime emitted shell-related deprecation warnings | P3 |

## 9. Code Quality Review

### Backend

The backend has a maintainable layered structure:

- API routes: `backend/app/api/routes/*.py`
- Dependencies: `backend/app/api/deps/roles.py`
- Schemas: `backend/app/schemas/*.py`
- Services: `backend/app/services/*.py`
- Repositories: `backend/app/repositories/*.py`
- Models: `backend/app/models/*.py`

Correctness and quality are generally MVP-plus. The alert sync TTL in `backend/app/services/alert_service.py` addresses redundant dashboard syncs. Admin payload validation and password hashing errors are handled. Incident list serialization was optimized to avoid obvious N+1 note/user lookup patterns.

Backend debt:

- Some schemas still use unconstrained strings (`backend/app/schemas/ai.py`, `backend/app/schemas/incident.py`).
- `AlertResponse` and `IncidentResponse` use list defaults (`mitre: list[...] = []`, `notes: list[...] = []`), which Pydantic usually handles safely but should be converted to `Field(default_factory=list)` for clarity.
- Admin user update lacks last-admin and self-lockout protections.
- AI provider fallback can return mock analysis in normal flows, which is acceptable for a demo but dangerous if not labeled in production.

### Frontend

The frontend uses React Router, TanStack Query, Zustand, and an Axios API client. Active MVP routes are lazy loaded in `src/routes/AppRouter.tsx`, and the core pages use backend data instead of static page mocks.

Frontend strengths:

- `src/services/api.ts` attaches bearer auth and handles expired/401 tokens.
- `src/hooks/useAuthBootstrap.ts` validates `/auth/me` on boot.
- `src/hooks/useRealtimeSync.ts` invalidates queries based on WebSocket events.
- `src/pages/mvp/MvpPages.test.tsx` tests dashboard, alert mutation, incident notes, and contextual AI.

Frontend debt:

- `src/store/useSOCStore.ts` still imports fixed mock quick actions from `src/data/mockData.ts`.
- Historical `MiniGuard` references remain in comments/default prompts.
- Realtime lacks reconnect/backoff handling.
- Frontend tests mock APIs heavily and do not cover all role/permission combinations.

### Electron

Electron is well beyond a stub:

- Single-instance lock at `electron/main.cjs:23`.
- Splash window and health wait.
- Packaged backend runtime path at `electron/main.cjs:61-63`.
- Packaged runtime launch through `spawn` at `electron/main.cjs:301`.
- Secure BrowserWindow defaults.
- IPC for setup/config/restart.
- `safeStorage`-based config serialization.

Electron debt:

- External URL opening is not scheme-restricted.
- Secure-storage unavailable path needs fail-closed hardening.
- `before-quit` does not await backend shutdown, though it does call `stopBackend`.
- No packaged app smoke test or installer signing workflow is present in CI.

## 10. Database & Data Integrity Review

### Database modes

| Mode | Database | Evidence |
| --- | --- | --- |
| Web development | PostgreSQL default | `backend/app/core/config.py` default `DATABASE_URL` |
| Desktop packaged/local | SQLite default | `electron/main.cjs` builds `sqlite:///.../minisoc-desktop.db` and injects it into backend env |
| E2E tests | Temporary SQLite | `scripts/run-e2e-backend.mjs` |

### Data model

The Alembic baseline migration creates:

- `roles`
- `users`
- `incidents`
- `alerts`
- `incident_notes`
- `ai_conversations`
- `audit_logs`

Foreign keys are present for user roles, alert/incident links, incident notes, AI conversations, and audit users. The model is appropriate for an MVP.

### Integrity gaps

- Enum values are mostly enforced at Pydantic/service level, not through DB check constraints.
- OpenSearch payload normalization in `backend/app/services/opensearch_service.py` accepts source severity/status values with limited validation before persistence.
- Incident update cannot clear an assignee with explicit `null` because `backend/app/services/incident_service.py:223` only changes assignee when `assignee_id is not None`.
- Audit logs do not have retention, redaction, or immutability controls.
- Fallback alert data is persisted into the local alert overlay; this is useful for demos but must remain clearly labeled.

## 11. Runtime / Build / Packaging Review

### Web development runtime

The documented web flow remains valid:

1. Developer runs Postgres from local service or `infra/docker/postgres.compose.yml`.
2. Backend env provides `DATABASE_URL`, `SECRET_KEY`, `DEMO_ADMIN_PASSWORD`, optional SIEM/AI variables.
3. Developer runs Alembic and seed scripts.
4. Frontend runs with Vite and calls `VITE_API_BASE_URL`.

This is healthy for development, but it still requires the developer to supply valid secrets because placeholder values are rejected at startup.

### Desktop runtime

The desktop path is credible:

1. Electron starts first through `electron/main.cjs`.
2. It selects a local port and generates/loads desktop config.
3. In dev, it launches Python from `backend/.venv` or `python`.
4. In packaged mode, it launches `backend-runtime\minisoc-backend.exe`.
5. It injects env vars, including SQLite DB URL, secrets, AI, OpenSearch, and Wazuh settings.
6. It waits for `/health` before showing the main window.
7. It loads Vite dev server in desktop dev mode or built `dist/index.html` in packaged mode.

This meets the one-click product architecture target better than shipping a raw Python virtual environment. The packaged runtime is built with PyInstaller through `scripts/build-desktop-backend.mjs` and `backend/minisoc_backend.spec`.

### Packaging status

`npm run desktop:build` passed. It built:

- React production assets.
- PyInstaller backend runtime at `backend/dist-desktop/minisoc-backend/minisoc-backend.exe`.
- Electron unpacked Windows app under `release/win-unpacked`.

Generated artifacts were removed after validation so the audit deliverable remains documentation-only. Installer generation (`npm run desktop:dist`) was not executed in this audit. Code signing is disabled in `package.json`.

## 12. Testing Review

### Existing coverage

| Test type | Evidence | Result |
| --- | --- | --- |
| Backend API/service tests | `backend/tests/*.py` | 22 passed |
| Frontend component/page tests | `src/**/*.test.tsx`, `src/**/*.test.ts` | 29 passed across 7 files |
| Electron config tests | `electron/config-merge-pure.test.cjs` | 2 passed |
| E2E tests | `tests/e2e/mvp.spec.ts` | 5 passed |
| Static backend security scan | Bandit | Passed, no issues |
| Frontend type/lint/build | npm scripts | Passed |

### Coverage strengths

- Login and inactive-user behavior are tested.
- Viewer is blocked from admin and alert mutation paths.
- Dashboard aggregation cache behavior is tested.
- Alert-to-incident flow is tested.
- Incident note and close flow is tested.
- Admin user validation and CRUD are tested.
- Runtime status/degraded source is tested.
- Wazuh telemetry service behavior is tested with mocked requests.
- OpenSearch fallback behavior is tested.
- Playwright covers login, dashboard, alerts, incident workflow, AI stub, and admin page.

### Coverage gaps

- No packaged `MiniSOC.exe` launch smoke test in CI.
- No WebSocket auth/token redaction test.
- No SSRF guard tests for Ollama/Wazuh/OpenSearch URLs.
- No live OpenSearch/Wazuh integration test.
- No tests for last-admin/self-deactivation protections.
- No retention/redaction tests for audit or AI conversation persistence.
- No dependency vulnerability gate for npm audit or Python pip-audit.
- No code signing/installer verification test.

## 13. Documentation Accuracy Review

README and docs are substantially aligned with the current implementation:

- Desktop mode is described as Electron-started with bundled backend runtime, not raw `backend\.venv`.
- Wazuh is correctly narrowed to optional manager/agent telemetry, not full ingestion.
- Desktop secrets are described as `safeStorage` protected when available.
- The desktop security doc honestly states that secrets still pass to backend process env.
- The repository structure doc reflects active top-level organization.

Documentation gaps:

- `npm audit` vulnerability status is not currently surfaced as a release boundary.
- The WebSocket token-in-query risk is mentioned in `docs/security/desktop-security.md`, but the audit observed it leaking into access logs; this should be upgraded in docs/remediation priority.
- Installer/code-signing/auto-update limitations should be more prominent in README release sections.
- The secure-storage unavailable/discard edge case is not explicitly documented.
- Some source comments and mock data still use historical `MiniGuard` language.

## 14. Top Critical Problems

1. WebSocket bearer tokens are passed in the URL and logged by the backend access log during E2E runs.
2. Admin-configurable AI/SIEM URLs create backend-origin outbound requests without SSRF guardrails.
3. Session security is MVP-level: seven-day access tokens, sessionStorage persistence, no refresh or revocation.
4. Desktop secure-storage unavailable path can write empty secrets due to `allowDiscardSecrets` behavior.
5. Dependency audit currently fails because of moderate `vite`/`esbuild` advisories.
6. Packaged desktop app is not signed and installer generation was not validated in this audit.
7. Wazuh integration is telemetry-only and OpenSearch ingestion is basic; this is acceptable only if docs keep claims narrow.

## 15. Top High-Value Improvements

1. Replace WebSocket query-token auth and redact URL query strings from server logs.
2. Add production/development runtime profiles for CORS, TLS verification, logging, and fallback-data behavior.
3. Add URL allowlists/private-network protections around configurable outbound AI/SIEM targets.
4. Add refresh/revocation or shorter-lived tokens with a practical desktop/web split.
5. Harden desktop secure-storage failure handling and add tests for unavailable `safeStorage`.
6. Add last-admin/self-lockout protections in admin user updates.
7. Replace mock AI fallback with a clearly labeled degraded response path or UI warning.
8. Upgrade the Vite/esbuild toolchain safely rather than using `npm audit fix --force` blindly.
9. Add packaged-app smoke test and installer/signing workflow for Windows releases.
10. Add schema length limits for prompts, notes, incident titles, and descriptions.

## 16. Final Scores

Scores are conservative and evidence-driven.

| Category | Score | Rationale |
| --- | ---: | --- |
| Completeness | 78/100 | Core MVP flows are implemented and tested; SIEM depth, session lifecycle, packaging release hardening, and enterprise controls remain incomplete |
| Production readiness | 58/100 | Desktop build and web build pass, but token logging, signing, update flow, dependency advisories, and security profile gaps block production-grade claims |
| Security maturity | 62/100 | bcrypt, RBAC, secret validation, safeStorage, sanitization, Bandit pass, and audit logs are positives; WebSocket token leakage and URL/secret/session gaps are material |
| Test confidence | 72/100 | Good unit/API/E2E coverage for MVP flows; missing packaged launch, WebSocket, SSRF, dependency gate, and live integration coverage |
| Maintainability | 75/100 | Layered backend and organized repo; remaining mock-era residue and some validation/deployment debt |
| Documentation quality | 80/100 | README/security/structure docs are mostly accurate and honest; release boundary and observed token logging need stronger emphasis |

## 17. Final Verdict

MiniSOC is not 100% complete and should not be described as fully production-ready today.

It can be safely demoed in a controlled environment and used as a local MVP on trusted workstations after proper setup. It has real backend persistence, a real desktop runtime, real API-driven frontend pages, meaningful regression tests, and a passing unpacked desktop packaging flow.

It should not be deployed as-is for hostile, regulated, multi-user, or enterprise production environments. The first fixes should be WebSocket token handling/log redaction, outbound URL hardening, session lifecycle improvements, desktop secure-storage fail-closed behavior, dependency audit remediation, and release signing/installer validation.

Confidence level: medium-high. The audit inspected the real source tree and ran the requested validation commands. Confidence is not "high" for live SIEM/AI/packaged-app operation because external services and the packaged executable launch were not exercised interactively.

## 18. Appendix

### Important file paths

| Area | Key files |
| --- | --- |
| Backend entrypoint | `backend/app/main.py` |
| Backend config | `backend/app/core/config.py`, `backend/app/core/database.py`, `backend/app/core/runtime.py` |
| Auth/security | `backend/app/api/routes/auth.py`, `backend/app/api/deps/roles.py`, `backend/app/core/security.py`, `backend/app/services/auth_service.py` |
| Alerts | `backend/app/api/routes/alerts.py`, `backend/app/services/alert_service.py`, `backend/app/repositories/alerts.py`, `src/pages/mvp/AlertsPage.tsx`, `src/features/alerts/components/*` |
| Incidents | `backend/app/api/routes/incidents.py`, `backend/app/services/incident_service.py`, `src/pages/mvp/IncidentsPage.tsx` |
| AI | `backend/app/api/routes/ai.py`, `backend/app/services/ai_service.py`, `src/pages/mvp/AIAnalystPage.tsx` |
| Admin/audit | `backend/app/api/routes/admin.py`, `backend/app/services/admin_service.py`, `backend/app/models/audit_log.py`, `src/pages/mvp/AdminPage.tsx`, `src/pages/mvp/UsersPage.tsx` |
| Runtime status | `backend/app/api/routes/runtime.py`, `backend/app/services/runtime_service.py`, `src/components/layout/RuntimeBanner.tsx` |
| Desktop startup | `electron/main.cjs`, `electron/preload.cjs`, `electron/splash.html` |
| Desktop config | `electron/desktop-config.cjs`, `electron/config-merge-pure.cjs`, `src/pages/DesktopSetupPage.tsx`, `src/components/admin/DesktopRuntimePanel.tsx` |
| Persistence | `backend/app/models/*.py`, `backend/alembic/versions/20260409_0001_report_aligned_mvp.py` |
| Packaging | `backend/minisoc_backend.spec`, `scripts/build-desktop-backend.mjs`, `package.json` build config |
| E2E | `playwright.config.ts`, `tests/e2e/mvp.spec.ts`, `scripts/run-e2e-backend.mjs`, `scripts/run-e2e-frontend.mjs` |
| CI | `.github/workflows/main.yml` |

### Sensitive-file handling

`.env` and `backend/.env` were observed in the local workspace and are ignored by `.gitignore`. Their values were intentionally not copied, printed, or analyzed beyond presence/risk category.

### Generated artifacts

The following generated artifacts were created during validation and removed afterward:

- `dist/`
- `release/`
- `backend/dist-desktop/`
- `backend/build-desktop/`
- `test-results/`

### Unresolved uncertainties

- Whether `npm run desktop:dist` produces a working installer on a clean Windows host was not validated.
- Whether the packaged `MiniSOC.exe` launches cleanly after installer installation was not validated interactively.
- Live OpenSearch, Wazuh, Groq, Gemini, and Ollama connectivity were not validated against real services.
- Python dependency vulnerability status is incomplete because `pip-audit` was unavailable locally.
