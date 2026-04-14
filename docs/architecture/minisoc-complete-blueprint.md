# MiniSOC Complete Blueprint

**Project:** MiniSOC  
**Repository root:** `C:\MiniSOC`  
**Blueprint date:** 2026-04-11  
**Basis:** Direct inspection of the current codebase, including frontend, backend, Electron runtime, migrations, configuration, scripts, and tests.

---

## 1. Executive Summary

MiniSOC is a SOC-oriented MVP that combines a React/Vite frontend, a FastAPI backend, and an Electron desktop shell. It is designed to support core analyst workflows such as authentication, dashboard monitoring, alert triage, incident creation and management, AI-assisted analysis, user administration, and audit visibility.

The current implementation supports three practical runtime shapes:

- **Web development mode**, where React and FastAPI are run separately and PostgreSQL is the default application database.
- **Desktop development mode**, where Electron wraps the live Vite frontend and starts the backend from source, defaulting to SQLite.
- **Packaged desktop mode**, where Electron launches a bundled backend runtime built with PyInstaller and uses SQLite by default for self-bootstrapping.

The project is best described as a **functional MVP / local product prototype** rather than a production-hardened SOC platform. The core workflows are implemented and testable, but several areas remain intentionally lightweight or partially implemented, especially around enterprise security hardening, operational settings management, desktop secret storage, and external integration depth.

---

## 2. Product Vision And Scope

### Intended purpose

MiniSOC is intended to provide a compact security operations experience for:

- security analysts triaging alerts
- administrators managing users and local runtime settings
- local demos, prototypes, and report-aligned MVP validation

### MVP goals observed in code

The repository currently aims to cover:

- secure login and RBAC
- dashboard KPIs and alert source visibility
- alert workflow state and assignment
- incident lifecycle management
- contextual AI assistance for alerts and incidents
- admin visibility into runtime modules and audit logs
- local desktop execution without requiring the end user to manage Python manually

### Included in the current implementation

Implemented on the main application path:

- `Dashboard`
- `Alerts`
- `Incidents`
- `AI Analyst`
- `Users`
- `Admin`
- `Runtime status / degraded mode banner`
- `Audit log visibility`

### Deferred or out of scope in the current codebase

Not implemented as first-class production workflows:

- automated SOAR playbooks
- AI auto-remediation
- persistent AI report scheduling
- enterprise deployment/update management
- advanced threat intelligence workflows
- real network analytics workflows

Legacy pages still exist for some of these ideas under `src/legacy/`, but they are not part of the active router-driven MVP path.

---

## 3. High-Level Architecture

MiniSOC is split into three major technical planes:

- a **React renderer** in `src/`
- a **FastAPI application backend** in `backend/app/`
- an **Electron desktop orchestrator** in `electron/`

It also supports optional external integrations:

- **OpenSearch** as the primary alert ingestion source
- **Wazuh** as an optional companion integration
- **Groq**, **Gemini**, and **Ollama** for AI-assisted analysis

### Full system diagram

```mermaid
flowchart LR
    USER["User / Analyst"] --> WEB["Web Browser"]
    USER --> DESKTOP["Electron Desktop App"]

    WEB --> FRONTEND["React + Vite Frontend"]
    DESKTOP --> SPLASH["Startup Splash"]
    DESKTOP --> FRONTEND
    DESKTOP --> BACKEND_RUNTIME["Local FastAPI Backend Runtime"]

    FRONTEND --> API["FastAPI API + WebSocket"]
    BACKEND_RUNTIME --> API

    API --> PG["PostgreSQL (web mode)"]
    API --> SQLITE["SQLite (desktop default)"]
    API --> OPENSEARCH["OpenSearch (optional)"]
    API --> WAZUH["Wazuh (status/config only, limited runtime use)"]
    API --> AI["Groq / Gemini / Ollama / Mock fallback"]

    API --> EVENTBUS["In-memory EventManager"]
    EVENTBUS --> FRONTEND
```

### Architectural character

Implemented:

- layered backend structure: routes -> services -> repositories -> models
- query-driven frontend using TanStack Query
- Electron-owned desktop orchestration

Partial:

- shared contract typing across frontend and backend is manual, not generated
- desktop settings exist, but only a subset of runtime options are editable

Missing:

- distributed event bus
- production deployment topology
- centralized structured logging or observability pipeline

---

## 4. Runtime Modes

### 4.1 Web Development Mode

**What starts first**

- PostgreSQL is expected to be started first.
- FastAPI is then started manually from source.
- Vite is started separately for the frontend.

**Required services**

- Node.js/npm
- Python environment
- PostgreSQL

**Database**

- PostgreSQL via `pg8000`
- configured through `DATABASE_URL`

**User experience**

- developer-oriented
- frontend and backend are separate processes
- useful for active feature development

**Optional dependencies**

- OpenSearch
- Wazuh
- AI provider keys

**Relevant commands**

- `docker compose up -d postgres`
- `alembic upgrade head`
- `python -m app.seed`
- `uvicorn app.main:app --reload`
- `npm run dev`

### 4.2 Desktop Development Mode

**What starts first**

- `npm run desktop:dev` starts Vite and then Electron.
- Electron starts the backend from source via `backend/app/desktop_entry.py`.

**Required services**

- Node.js/npm
- Python environment for source backend execution

**Database**

- SQLite by default, injected by Electron via `DATABASE_URL`

**User experience**

- developer-oriented desktop wrapper around the live frontend
- useful for testing Electron behavior while still developing locally

**Optional dependencies**

- OpenSearch / Wazuh remain optional
- AI provider keys remain optional

**Notes**

- This mode still depends on a local Python environment.
- This is not the final end-user runtime contract.

### 4.3 Packaged Desktop Mode

**What starts first**

1. Electron main process starts.
2. Electron acquires a single-instance lock.
3. Electron shows `electron/splash.html`.
4. Electron ensures a persisted desktop config file exists.
5. Electron launches the packaged backend executable.
6. The backend runs migrations and seeding.
7. Electron polls `/health`.
8. The main window opens only after health succeeds.

**Required services**

- none beyond the packaged app itself for the default local experience

**Database**

- SQLite by default
- stored under Electron `userData`

**User experience**

- one-click desktop app
- no manual Python, uvicorn, or npm commands
- graceful degraded mode when optional SIEM services are unavailable

**Optional dependencies**

- OpenSearch
- Wazuh
- Groq / Gemini / Ollama providers

**Important implementation detail**

Packaged desktop mode no longer relies on shipping `backend\.venv`. Instead it launches the PyInstaller-built runtime at `backend/dist-desktop/minisoc-backend/minisoc-backend.exe`, which Electron Builder places into `resources/backend-runtime`.

---

## 5. Repository And Folder Structure

This repository contains both active runtime code and some legacy or transitional artifacts.

| Path | Responsibility |
|---|---|
| `src/` | Active React frontend |
| `backend/app/` | Active FastAPI backend |
| `backend/alembic/` | Database migrations |
| `backend/tests/` | Backend API and service regression tests |
| `electron/` | Electron main process, preload, splash, desktop config bootstrap |
| `scripts/` | Build-time automation, including desktop backend bundling |
| `release/` | Electron Builder output artifacts |
| `dist/` | Built frontend assets |
| `docs/` | Documentation artifacts |
| `README.md` | Product and developer documentation |

### Frontend folders

| Path | Purpose |
|---|---|
| `src/components/` | Shared UI and layout components |
| `src/features/` | Feature-level components, currently especially alert UI pieces |
| `src/hooks/` | React hooks for auth bootstrap, realtime sync, and a legacy live-alert simulator |
| `src/lib/` | Runtime helpers such as web vs desktop API selection |
| `src/pages/` | Router targets; active MVP pages live under `src/pages/mvp/` |
| `src/routes/` | Route definitions and auth/role guards |
| `src/services/` | Axios API client |
| `src/store/` | Zustand stores |
| `src/types/` | Frontend API and Electron typing |
| `src/data/` | Legacy mock-data layer still used by some non-MVP pages and local store defaults |

### Backend folders

| Path | Purpose |
|---|---|
| `backend/app/api/routes/` | FastAPI route handlers |
| `backend/app/api/deps/` | Request dependencies such as RBAC checks |
| `backend/app/core/` | Config, DB session, runtime helpers, security, event manager |
| `backend/app/models/` | SQLAlchemy ORM models |
| `backend/app/repositories/` | Data access helpers |
| `backend/app/schemas/` | Pydantic request/response contracts |
| `backend/app/services/` | Business logic layer |
| `backend/app/desktop_entry.py` | Desktop backend bootstrap entrypoint |
| `backend/app/seed.py` | Manual seed runner |

### Electron files

| Path | Purpose |
|---|---|
| `electron/main.cjs` | Desktop orchestration and backend process management |
| `electron/preload.cjs` | Safe renderer bridge for desktop state |
| `electron/desktop-config.cjs` | First-run config generation and sanitization |
| `electron/splash.html` | Startup loading UI |

---

## 6. Frontend Architecture

### Stack

The frontend uses:

- React 18
- Vite
- TypeScript
- TanStack Query
- Zustand
- React Router
- Recharts
- React Markdown with `rehype-sanitize`
- `react-window` + `react-virtualized-auto-sizer`

### Entry point and application shell

The entry sequence is:

- `src/main.tsx` renders `App`
- `src/App.tsx` creates a `QueryClientProvider`
- `AppShell` runs `useAuthBootstrap()` and `useRealtimeSync()`
- `AppShell` renders `AppRouter` and the toast container

### Routing model

Routing is defined in `src/routes/AppRouter.tsx`.

Implemented behavior:

- `HashRouter` is used in desktop mode
- `BrowserRouter` is used in web mode
- lazy-loaded MVP pages reduce initial route cost
- `AuthGuard` enforces authentication
- `RoleGuard` restricts `/users` and `/admin` to admins

Active routes:

- `/login`
- `/dashboard`
- `/alerts`
- `/incidents`
- `/ai`
- `/users`
- `/admin`

### Layout system

The active shell is built from:

- `src/components/layout/MainLayout.tsx`
- `src/components/layout/Sidebar.tsx`
- `src/components/layout/TopBar.tsx`
- `src/components/layout/RuntimeBanner.tsx`
- `src/components/layout/CommandPalette.tsx`

`MainLayout` composes the navigation chrome, runtime banner, routed content, and a stylized footer.

### State management

The current frontend state strategy is split:

#### TanStack Query

Used as the primary source of truth for server-backed data:

- auth bootstrap (`/auth/me`)
- dashboard metrics
- alerts
- incidents
- runtime status
- admin modules
- users
- audit logs

#### Zustand

Used for local or session-scoped state:

- `useAuthStore.ts`
  - token
  - current user
  - hydration state
  - persisted in **sessionStorage**
- `useSOCStore.ts`
  - toast queue
  - local AI agent config
  - quick actions
  - legacy alert simulation support

Important nuance:

- `useAuthStore` is clearly part of the active app.
- `useSOCStore` is partly active and partly legacy. It still powers toasts and AI prompt/session configuration, but also contains a legacy live-alert simulation path that is no longer the main data source.

### Data fetching strategy

The frontend uses a single Axios client in `src/services/api.ts`.

Implemented behaviors:

- attaches bearer token from `useAuthStore`
- logs out on HTTP `401`
- derives base URL from `window.minisocDesktop.apiBaseUrl` when running under Electron
- otherwise uses `VITE_API_BASE_URL`

### Authentication handling

Login flow:

- `src/pages/LoginPage.tsx`
- sends `application/x-www-form-urlencoded` credentials to `POST /api/auth/login`
- stores `{token, user}` in `useAuthStore`
- navigates to `/dashboard`

Session bootstrap:

- `src/hooks/useAuthBootstrap.ts`
- if a token exists after hydration, it calls `GET /api/auth/me`
- updates `user` from backend response
- logs out if the token is no longer valid

### Realtime handling

`src/hooks/useRealtimeSync.ts` opens a WebSocket connection when a token is present.

Behavior:

- builds the socket URL from the same runtime API base
- sends `"ping"` every 20 seconds
- invalidates React Query caches on:
  - `alert.*`
  - `incident.*`

This is cache-invalidation-based realtime, not push-rendered realtime.

### Active MVP page architecture

#### Dashboard

File: `src/pages/mvp/DashboardPage.tsx`

Uses:

- `/dashboard/summary`
- `/dashboard/timeline`
- `/dashboard/top-sources`
- `/alerts?status=new` for highlights

Rendering:

- KPI cards
- stacked bar timeline
- top-source list
- severity breakdown
- newest alerts

#### Alerts

Files:

- `src/pages/mvp/AlertsPage.tsx`
- `src/features/alerts/components/AlertsTable.tsx`
- `src/features/alerts/components/AlertDetailPanel.tsx`

Behavior:

- polls `/alerts/` every 10 seconds
- filters client-side by severity, status, and search
- uses mutations for:
  - status update
  - assign to current user
  - convert to incident
- deep-links into AI and incidents

#### Incidents

File: `src/pages/mvp/IncidentsPage.tsx`

Behavior:

- loads `/incidents/`
- groups records into `open`, `in_progress`, `closed`
- supports:
  - status update
  - close
  - note creation
  - AI analysis entry

Important limitation:

- it is a kanban-style board visually, but there is no drag-and-drop.

#### AI Analyst

File: `src/pages/mvp/AIAnalystPage.tsx`

Behavior:

- can run in general mode or contextual mode
- contextual mode reads `contextType` and `contextId` from the URL
- loads context from `/api/ai/context/{type}/{id}`
- dispatches to:
  - `/api/ai/chat`
  - `/api/ai/analyze-alert`
  - `/api/ai/analyze-incident`

Rendering:

- message thread
- quick-action buttons from `useSOCStore`
- sanitized markdown for AI output
- context panel with summary and events

#### Users

File: `src/pages/mvp/UsersPage.tsx`

Behavior:

- admin-only
- lists users from `/api/admin/users`
- supports create and update
- exposes role, status, and password reset fields

#### Admin

File: `src/pages/mvp/AdminPage.tsx`

Behavior:

- loads `/api/admin/modules`
- loads `/api/admin/audit-logs`
- renders `DesktopRuntimePanel`
- displays local AI session settings from `useSOCStore`

Important nuance:

- the AI settings shown in the admin page are **frontend session settings**, not the same thing as the persisted desktop runtime configuration panel.

### Frontend module diagram

```mermaid
flowchart TD
    APP["src/App.tsx"] --> ROUTER["src/routes/AppRouter.tsx"]
    APP --> AUTHBOOT["useAuthBootstrap"]
    APP --> REALTIME["useRealtimeSync"]

    ROUTER --> LOGIN["LoginPage"]
    ROUTER --> LAYOUT["MainLayout"]

    LAYOUT --> SIDEBAR["Sidebar"]
    LAYOUT --> TOPBAR["TopBar"]
    LAYOUT --> BANNER["RuntimeBanner"]
    LAYOUT --> DASH["DashboardPage"]
    LAYOUT --> ALERTS["AlertsPage"]
    LAYOUT --> INCIDENTS["IncidentsPage"]
    LAYOUT --> AI["AIAnalystPage"]
    LAYOUT --> USERS["UsersPage"]
    LAYOUT --> ADMIN["AdminPage"]

    ALERTS --> TABLE["AlertsTable"]
    ALERTS --> DETAIL["AlertDetailPanel"]
    ADMIN --> DESKTOPPANEL["DesktopRuntimePanel"]
```

### Frontend observations

Implemented:

- API-driven MVP pages
- desktop-aware routing and API resolution
- authenticated route protection
- realtime cache invalidation

Partial:

- some store/UI code still reflects older `MiniGuard` naming and mock-data assumptions
- admin AI settings are not fully unified with backend runtime settings

Legacy:

- old mock-driven pages still exist under `src/legacy/`
- `useLiveAlerts.ts` and some associated tests remain, but are not part of the main data path

---

## 7. Backend Architecture

### Entry point

The main FastAPI application is defined in `backend/app/main.py`.

It is responsible for:

- creating the FastAPI app
- attaching rate limiting
- attaching CORS middleware
- exposing `/health`
- exposing `/api/ws/stream`
- registering all routers

### Core layers

#### Config

File: `backend/app/core/config.py`

Responsibilities:

- loads environment variables through `pydantic-settings`
- defines database, JWT, SIEM, and admin defaults
- validates secrets in non-desktop env-driven startup

#### Database

File: `backend/app/core/database.py`

Responsibilities:

- creates SQLAlchemy engine
- enables `check_same_thread=False` for SQLite
- provides `SessionLocal`
- exposes `get_db()` dependency

#### Security

File: `backend/app/core/security.py`

Responsibilities:

- bcrypt hashing and verification
- JWT creation with `sub`, `role`, and `exp`

#### Events

File: `backend/app/core/events.py`

Responsibilities:

- holds connected WebSocket clients in memory
- broadcasts JSON payloads

### Route organization

Routes are grouped by business module in `backend/app/api/routes/`:

- `auth.py`
- `dashboard.py`
- `alerts.py`
- `incidents.py`
- `ai.py`
- `admin.py`
- `runtime.py`

### Dependency injection patterns

Used patterns include:

- `Depends(get_db)` for SQLAlchemy sessions
- `Depends(read_current_user)` for auth
- `Depends(require_role([...]))` for RBAC

### Business logic separation

The backend uses an explicit though lightweight layering model:

- **routes**: HTTP contract and dependency wiring
- **services**: business operations, validation, orchestration
- **repositories**: DB access primitives
- **models**: ORM persistence
- **schemas**: input/output typing

This separation is real and actively used, especially in alerts, incidents, admin, and AI logic.

### Authentication and request lifecycle

The typical authenticated request path is:

```mermaid
flowchart LR
    CLIENT["Frontend Request"] --> ROUTE["FastAPI Route"]
    ROUTE --> AUTH["read_current_user"]
    AUTH --> JWT["Decode JWT"]
    AUTH --> USER["Load user from DB"]
    ROUTE --> SERVICE["Service Layer"]
    SERVICE --> REPO["Repository Layer"]
    REPO --> DB["PostgreSQL / SQLite"]
    SERVICE --> RESPONSE["Pydantic Response"]
```

### Error handling

Observed behavior:

- service-level `HTTPException` is used for domain failures
- auth uses `401`, `403`, `404`, and `409` appropriately in several places
- there is no centralized custom exception middleware beyond rate limiting

### Logging

Logging is limited and tactical:

- `opensearch_service.py` logs connectivity and fetch issues
- `ai_service.py` logs provider failures
- packaged desktop backend stdout/stderr is redirected to the Electron `userData` directory (for example `%APPDATA%\MiniSOC\backend.log` on packaged Windows builds)

There is no structured application logging framework yet.

### Startup lifecycle

There are two main startup paths:

- `backend/app/main.py` for source web runs
- `backend/app/desktop_entry.py` for desktop runs

`desktop_entry.py` does this before serving:

1. load Alembic config
2. run `upgrade head`
3. seed default roles and admin user
4. start uvicorn against the imported FastAPI app object

### Health checks

`GET /health` returns:

- service status
- current mode (`web` or `desktop`)
- DB engine label (`postgresql`, `sqlite`, `other`)

Important detail:

- optional service degradation is **not** represented in `/health`
- degraded mode lives under `/api/runtime/status`

---

## 8. API Surface And Functional Modules

### 8.1 Auth

**Files**

- `backend/app/api/routes/auth.py`
- `backend/app/services/auth_service.py`

**Purpose**

- login
- token validation
- current-user lookup

**Main endpoints**

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/login` | returns bearer token and user summary |
| `GET /api/auth/me` | returns current authenticated user |

**Business rules**

- login is rate-limited to `5/minute`
- inactive users are rejected
- token is validated server-side on each request

**Related frontend**

- `src/pages/LoginPage.tsx`
- `src/hooks/useAuthBootstrap.ts`
- `src/store/useAuthStore.ts`

### 8.2 Dashboard

**Files**

- `backend/app/api/routes/dashboard.py`
- `backend/app/services/dashboard_service.py`

**Purpose**

- provide summary KPI data for the dashboard

**Main endpoints**

| Endpoint | Purpose |
|---|---|
| `GET /api/dashboard/summary` | KPI summary |
| `GET /api/dashboard/timeline` | daily severity counts |
| `GET /api/dashboard/top-sources` | top source IPs |

**Business rules**

- derived from alert and incident services
- uses the cached alert sync path from `alert_service.py`

**Related frontend**

- `src/pages/mvp/DashboardPage.tsx`

### 8.3 Alerts

**Files**

- `backend/app/api/routes/alerts.py`
- `backend/app/services/alert_service.py`
- `backend/app/repositories/alerts.py`

**Purpose**

- alert list, detail, local workflow state, assignment, incident conversion

**Main endpoints**

| Endpoint | Purpose |
|---|---|
| `GET /api/alerts/` | list alerts with optional filters |
| `GET /api/alerts/{id}` | fetch one alert |
| `PATCH /api/alerts/{id}/status` | update status |
| `PATCH /api/alerts/{id}/assign` | assign alert |
| `POST /api/alerts/{id}/convert-to-incident` | create incident from alert |

**Business rules**

- reads are authenticated
- mutations require `admin` or `analyst`
- alerts are synced from OpenSearch into local DB projections
- assignment auto-promotes `new` alerts to `investigating`
- incident conversion links the alert to the new incident and records audit logs

**Related frontend**

- `src/pages/mvp/AlertsPage.tsx`
- `src/features/alerts/components/*`

### 8.4 Incidents

**Files**

- `backend/app/api/routes/incidents.py`
- `backend/app/services/incident_service.py`
- `backend/app/repositories/incidents.py`

**Purpose**

- incident CRUD-like workflow, notes, and closure

**Main endpoints**

| Endpoint | Purpose |
|---|---|
| `GET /api/incidents/` | list incidents |
| `GET /api/incidents/{id}` | fetch one incident |
| `POST /api/incidents/` | create incident |
| `PATCH /api/incidents/{id}` | update incident |
| `POST /api/incidents/{id}/notes` | append note |
| `POST /api/incidents/{id}/close` | close incident |

**Business rules**

- reads require auth
- writes require `admin` or `analyst`
- assignee IDs are validated
- source alert ID is validated on create
- note creation and close actions generate audit entries

**Related frontend**

- `src/pages/mvp/IncidentsPage.tsx`

### 8.5 AI

**Files**

- `backend/app/api/routes/ai.py`
- `backend/app/services/ai_service.py`
- `backend/app/repositories/conversations.py`

**Purpose**

- general chat
- alert analysis
- incident analysis
- lightweight AI context loading

**Main endpoints**

| Endpoint | Purpose |
|---|---|
| `POST /api/ai/chat` | general chat |
| `POST /api/ai/analyze-alert` | context-aware alert analysis |
| `POST /api/ai/analyze-incident` | context-aware incident analysis |
| `GET /api/ai/context/{type}/{id}` | fetch context metadata for the UI |

**Business rules**

- all AI requests are authenticated
- each AI exchange persists an `AIConversation`
- each AI action writes an audit log
- provider failure falls back to a generic error string rather than crashing

**Related frontend**

- `src/pages/mvp/AIAnalystPage.tsx`

### 8.6 Admin

**Files**

- `backend/app/api/routes/admin.py`
- `backend/app/services/admin_service.py`

**Purpose**

- admin-only operational control surfaces

**Main endpoints**

| Endpoint | Purpose |
|---|---|
| `GET /api/admin/modules` | runtime module status |
| `GET /api/admin/users` | list users |
| `POST /api/admin/users` | create user |
| `PATCH /api/admin/users/{id}` | update user |
| `GET /api/admin/audit-logs` | list audit events |
| `GET /api/admin/desktop-config` | fetch desktop runtime config view |
| `PUT /api/admin/desktop-config` | update desktop runtime settings |

**Business rules**

- all endpoints require `admin`
- user create/update writes audit entries
- desktop config endpoints behave differently in web and desktop mode

**Related frontend**

- `src/pages/mvp/AdminPage.tsx`
- `src/pages/mvp/UsersPage.tsx`
- `src/components/admin/DesktopRuntimePanel.tsx`

### 8.7 Runtime

**Files**

- `backend/app/api/routes/runtime.py`
- `backend/app/services/runtime_service.py`

**Purpose**

- surface runtime mode and degraded-state info to the UI

**Main endpoint**

| Endpoint | Purpose |
|---|---|
| `GET /api/runtime/status` | mode, DB, alert source, service statuses |

**Business rules**

- authenticated only
- indicates whether fallback alerts are active

### 8.8 WebSocket / Realtime

**Files**

- `backend/app/main.py`
- `backend/app/core/events.py`

**Endpoint**

| Endpoint | Purpose |
|---|---|
| `GET /api/ws/stream` | authenticated WebSocket for event broadcast |

**Business rules**

- token must be present in query string
- token is decoded server-side
- inactive users are rejected

---

## 9. Data Model And Database Design

### Database usage by mode

| Mode | Database |
|---|---|
| Web development | PostgreSQL |
| Desktop development | SQLite by default |
| Packaged desktop | SQLite by default |

### Why both PostgreSQL and SQLite exist

Observed rationale in code:

- PostgreSQL is the expected web/app database for source development
- SQLite simplifies self-bootstrapping and distribution in desktop mode
- SQLAlchemy and Alembic keep the application code largely shared across both

### Major entities

Implemented SQLAlchemy models:

- `Role`
- `User`
- `Alert`
- `Incident`
- `IncidentNote`
- `AIConversation`
- `AuditLog`

### Data design interpretation

#### Roles and users

- `roles` stores the RBAC vocabulary
- `users` stores operator identities and hashed passwords

#### Alerts

`alerts` acts as a **mutable local alert projection**:

- source alert identity is preserved as `alerts.id`
- raw OpenSearch alert fields are normalized into local columns
- local workflow state is persisted:
  - `status`
  - `assignee_id`
  - `incident_id`

This is one of the most important design decisions in the system.

#### Incidents

`incidents` is a first-class workflow table:

- manual or alert-derived incidents
- lifecycle state
- assignee
- source alert pointer
- close timestamp

#### Notes

`incident_notes` stores analyst notes attached to incidents.

#### AI conversations

`ai_conversations` stores one persisted record per AI exchange.

#### Audit logs

`audit_logs` stores system and user actions with flexible JSON `details`.

### Migration strategy

Alembic is configured in:

- `backend/alembic.ini`
- `backend/alembic/env.py`

Current migration state:

- a single baseline migration exists: `backend/alembic/versions/20260409_0001_report_aligned_mvp.py`

This migration creates the full current schema.

### ER-style diagram

```mermaid
erDiagram
    ROLE ||--o{ USER : "assigned to"
    USER ||--o{ ALERT : "assignee_id"
    USER ||--o{ INCIDENT : "assignee_id"
    USER ||--o{ INCIDENT_NOTE : "author_id"
    USER ||--o{ AI_CONVERSATION : "user_id"
    USER ||--o{ AUDIT_LOG : "user_id"

    ALERT ||--o| INCIDENT : "incident_id / source_alert_id"
    INCIDENT ||--o{ INCIDENT_NOTE : "has notes"

    ROLE {
        int id PK
        string name
        string description
    }
    USER {
        string id PK
        string email
        string hashed_password
        string full_name
        boolean is_active
        int role_id FK
    }
    ALERT {
        string id PK
        string rule
        string severity
        string status
        string assignee_id FK
        string incident_id FK
        datetime timestamp
    }
    INCIDENT {
        string id PK
        string title
        string severity
        string status
        string assignee_id FK
        string source_alert_id FK
        datetime closed_at
    }
    INCIDENT_NOTE {
        int id PK
        string incident_id FK
        string author_id FK
        text body
    }
    AI_CONVERSATION {
        int id PK
        string user_id FK
        string context_type
        string context_id
        string model
    }
    AUDIT_LOG {
        int id PK
        string user_id FK
        string action
        string entity_type
        string entity_id
        json details
    }
```

### Data model observations

Implemented:

- the schema is coherent for the MVP
- workflow state lives locally and survives OpenSearch refresh

Partial:

- no dedicated reference tables for severities/statuses
- no indexes beyond basic primary/index columns
- MITRE tags are stored as JSON string text in `alerts.mitre_tags`

---

## 10. Desktop Architecture

The desktop system is centered around `electron/main.cjs`.

### Main process responsibilities

`electron/main.cjs` is responsible for:

- acquiring a single-instance lock
- reserving a backend port
- ensuring desktop config exists
- launching the backend child process
- writing backend logs in packaged mode
- waiting for health before showing the main window
- creating the splash screen and main BrowserWindow
- shutting down the backend on exit

### Preload layer

`electron/preload.cjs` exposes a minimal desktop bridge:

- `isDesktop`
- `apiBaseUrl`

This is intentionally small and avoids exposing Node APIs directly to the renderer.

### Renderer loading

In packaged mode:

- `main.cjs` resolves the renderer to `app.getAppPath()/dist/index.html`

In development:

- Electron loads the Vite dev server URL provided by `ELECTRON_RENDERER_URL`

### Backend start strategy

#### Development desktop

Electron starts:

- a Python interpreter
- `backend/app/desktop_entry.py`

#### Packaged desktop

Electron starts:

- `resources/backend-runtime/minisoc-backend.exe`

### Health-check flow

`waitForBackend()` in `electron/main.cjs`:

- polls `http://127.0.0.1:{port}/health`
- waits up to 60 seconds
- blocks main window creation until successful

### Port handling

`reserveBackendPort()`:

- starts from `8000`
- probes up to 20 candidate ports
- avoids common collisions in multi-instance or occupied-port scenarios

### Log location

Packaged backend stdout/stderr is redirected to:

- `%APPDATA%\MiniSOC\backend.log`

### Desktop config location

Generated by `electron/desktop-config.cjs`:

- `%APPDATA%\MiniSOC\desktop-config.json`

### Database location

Default desktop SQLite DB:

- `%APPDATA%\MiniSOC\minisoc-desktop.db`

### Single-instance behavior

Electron uses:

- `app.requestSingleInstanceLock()`

If a second instance is launched:

- the existing window is restored/focused instead of starting another backend

### BrowserWindow hardening

The main window uses:

- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true`
- `preload: path.join(__dirname, 'preload.cjs')`

External links are opened via:

- `shell.openExternal(url)`

### Windows distribution flow

#### Build-time flow

1. `scripts/build-desktop-backend.mjs` creates/uses `backend/.desktop-build`
2. installs build dependencies
3. runs PyInstaller using `backend/minisoc_backend.spec`
4. outputs `backend/dist-desktop/minisoc-backend`
5. Electron Builder packages the renderer and Electron code
6. Electron Builder copies `backend/dist-desktop/minisoc-backend` to `extraResources/backend-runtime`

#### Runtime flow

1. user launches `MiniSOC.exe`
2. Electron starts bundled backend runtime
3. backend migrates and seeds automatically
4. renderer loads after health succeeds

### Desktop observations

Implemented:

- one-click desktop launch
- packaged backend runtime
- health-gated UI startup
- splash screen
- single-instance guard

Partial:

- there is no dedicated settings-first wizard screen; settings are currently surfaced through the Admin UI once logged in

Risk:

- desktop config stores secrets and demo password in JSON on disk without encryption

---

## 11. Authentication And Security Design

### Login flow

Frontend:

- `src/pages/LoginPage.tsx` posts credentials to `/api/auth/login`

Backend:

- `auth_service.authenticate_user()` checks email, password hash, and `is_active`
- `build_login_response()` returns a bearer token and user payload

### Password hashing

File: `backend/app/core/security.py`

Implemented:

- bcrypt hashing
- explicit rejection of passwords longer than 72 bytes

### JWT strategy

Implemented:

- JWT bearer tokens
- signed with `SECRET_KEY`
- include `sub`, `role`, and `exp`

Important nuance:

- the role is included in the token, but route authorization does not trust the token alone; `read_current_user()` reloads the user from the database and reads the current role there.

### RBAC roles

Implemented roles:

- `admin`
- `analyst`
- `viewer`

Used in:

- backend schemas
- seed defaults
- frontend role guards
- backend `require_role()` dependency

### Route protection

Patterns:

- any authenticated route depends on `read_current_user`
- mutations or admin operations depend on `require_role([...])`

### Admin-only paths

Protected backend paths:

- `/api/admin/*`

Protected frontend routes:

- `/users`
- `/admin`

### Rate limiting

Implemented:

- login route limited to `5/minute` via `slowapi`

### Secret and config handling

Web/source mode:

- `Settings` rejects placeholder secret values
- requires non-placeholder `SECRET_KEY`
- requires non-placeholder admin password

Desktop mode:

- Electron generates a secret key on first run in `desktop-config.json`
- seeded demo credentials are also stored there

### Sanitized AI output

Implemented:

- AI markdown is sanitized with `rehype-sanitize` before rendering

### Desktop security considerations

Important weak points:

- desktop config encrypts secret key, seeded admin password, and optional API keys at rest when Electron `safeStorage` is available
- the embedded backend still receives secrets through environment variables at process start

### Other security observations

Strengths:

- auth is not hardcoded
- inactive accounts are enforced
- RBAC is database-backed
- packaged renderer uses safe BrowserWindow defaults

Weaknesses:

- no refresh-token or rotation model
- bearer token lives in `sessionStorage`
- no CSP or explicit frontend security headers are visible in this repo
- no encrypted secret store for desktop mode

---

## 12. AI Integration Design

### Where AI is used

AI is used in:

- general chat mode
- alert analysis
- incident analysis

Backend files:

- `backend/app/api/routes/ai.py`
- `backend/app/services/ai_service.py`

Frontend file:

- `src/pages/mvp/AIAnalystPage.tsx`

### Context loading

The frontend requests lightweight context metadata from:

- `GET /api/ai/context/alert/{id}`
- `GET /api/ai/context/incident/{id}`

This context is assembled from:

- `alert_service.get_alert()`
- `incident_service.get_incident()`

### Alert analysis

Implemented backend flow:

1. load alert
2. build a textual context summary
3. prepend analyst prompt through `_build_context_prompt()`
4. call provider
5. persist `AIConversation`
6. write audit log

### Incident analysis

Implemented backend flow:

1. load incident
2. summarize severity, status, title, description, note count
3. call provider
4. persist `AIConversation`
5. write audit log

### Provider strategy

`AIService` supports:

- `groq`
- `gemini`
- `ollama`
- mock fallback when provider is unavailable or not configured

### Frontend consumption

The frontend:

- chooses endpoint based on `contextType`
- appends local user message first
- appends AI response after mutation success
- sanitizes returned markdown

### Important implementation gaps

#### Implemented

- persistent conversation records
- provider selection
- contextual prompts

#### Partial

- AI configuration is split:
  - backend runtime has `DEFAULT_AI_MODEL`
  - desktop config stores provider settings
  - frontend `useSOCStore` has its own session-local `agentConfig`

These are related, but not fully unified.

#### Notable bug/limitation in current code

`DesktopRuntimePanel` allows editing `ollama_base_url`, but `AIService._generate_ollama()` is hard-coded to `http://localhost:11434/api/generate` and does not consume that setting. This means the UI exposes a runtime option that is not actually honored by the current backend implementation.

---

## 13. OpenSearch / Wazuh / External Integration Design

### Optional vs required

OpenSearch and Wazuh are optional in the current codebase.

Implemented expectation:

- MiniSOC should remain usable when they are offline

### OpenSearch integration approach

File: `backend/app/services/opensearch_service.py`

Observed behavior:

- creates an OpenSearch client with SSL-related settings
- does **not** ping on initialization
- checks connectivity lazily with TTL caching
- fetches alerts from index pattern `wazuh-alerts-*`
- normalizes external `_source` payloads into local alert dictionaries

### Local projection strategy

File: `backend/app/services/alert_service.py`

Observed design:

- fetched external alerts are upserted into the local `alerts` table
- local workflow state lives in the DB projection
- read paths merge current fetched alerts with persisted-only records

This lets assignment/status/incident links survive refreshes.

### Fallback alerts

If OpenSearch is unavailable:

- `OpenSearchService.fetch_alerts()` returns `_get_mock_alerts()`
- `describe_status()` returns `degraded`
- runtime banner can surface degraded mode to the operator

### Wazuh integration reality

The code currently treats Wazuh more as a configured runtime module than as a fully integrated data source.

Implemented:

- `WAZUH_MANAGER_URL` setting exists
- runtime status includes a Wazuh module entry
- desktop settings UI can edit the URL

Not implemented in the inspected code:

- active Wazuh manager API calls
- Wazuh data ingestion pipeline separate from OpenSearch

### What still works without SIEM services

Still functional in degraded mode:

- login
- dashboard
- alerts list
- alert workflow
- incident workflow
- AI requests
- admin views
- audit logs

What degrades:

- alert data comes from fallback/mock alerts instead of live OpenSearch

---

## 14. Realtime And Event Flow

### Backend side

Realtime support is implemented through:

- `backend/app/core/events.py`
- `/api/ws/stream` in `backend/app/main.py`

Routes broadcast events after mutations:

- alert status update
- alert assignment
- alert-to-incident conversion
- incident creation
- incident update
- incident note add
- incident close

### Frontend side

Realtime consumer:

- `src/hooks/useRealtimeSync.ts`

Behavior:

- connects once a token exists
- sends ping frames periodically
- invalidates React Query keys when event type starts with:
  - `alert`
  - `incident`

### Event pattern

This is **invalidation-based realtime**, not data-stream replacement:

- backend pushes small event markers
- frontend re-fetches canonical data via HTTP

### Limitations

- in-memory connection registry only
- no reconnect/backoff strategy in the frontend
- no event persistence
- no multi-process/multi-node event transport
- no authorization scoping beyond initial websocket auth

---

## 15. Main User Flows

### 15.1 Login

1. User opens `src/pages/LoginPage.tsx`.
2. Credentials are posted to `POST /api/auth/login`.
3. `auth_service.authenticate_user()` validates email, bcrypt hash, and active status.
4. Backend returns a JWT and user payload.
5. Frontend stores token and user in `useAuthStore`.
6. App navigates to `/dashboard`.
7. `useAuthBootstrap()` later confirms the session with `/api/auth/me`.

### 15.2 Load dashboard

1. `DashboardPage.tsx` mounts.
2. React Query calls `/dashboard/summary`, `/dashboard/timeline`, `/dashboard/top-sources`.
3. Backend dashboard service calls alert and incident services.
4. `alert_service.list_alerts()` ensures the alert projection is synced or reused from cache.
5. Page renders KPIs, charts, sources, and highlight alerts.

### 15.3 Triage alert

1. `AlertsPage.tsx` loads `/api/alerts/`.
2. Operator selects an alert row.
3. `AlertDetailPanel.tsx` displays rule, network fields, MITRE tags, and actions.
4. Status mutation calls `/api/alerts/{id}/status`.
5. Backend updates local alert state, writes an audit log, and broadcasts `alert.updated`.
6. Frontend invalidates alert/dashboard queries via WebSocket message.

### 15.4 Assign alert

1. Operator clicks "Assign To Me" in `AlertDetailPanel`.
2. Frontend sends `/api/alerts/{id}/assign` with current user ID.
3. Backend validates assignee exists.
4. Alert assignee is persisted.
5. If alert was `new`, it is promoted to `investigating`.

### 15.5 Convert alert to incident

1. Operator clicks "Promote to Incident".
2. Frontend calls `/api/alerts/{id}/convert-to-incident`.
3. Backend creates an incident from the alert.
4. Alert gets linked to the new incident and moved to `investigating`.
5. Audit entry is written.
6. Backend broadcasts both alert and incident events.
7. Frontend navigates to `/incidents?incidentId={id}`.

### 15.6 Manage incident

1. `IncidentsPage.tsx` loads `/api/incidents/`.
2. User selects an incident from one of the three columns.
3. Page allows:
   - status update to `in_progress`
   - close
   - add analyst note
4. Each action hits the relevant incident endpoint.
5. Backend persists change, writes audit log, and broadcasts `incident.updated`.

### 15.7 Request AI analysis

1. Operator opens `/ai?contextType=alert&contextId=...` or `/ai?contextType=incident&contextId=...`.
2. AI page loads context metadata.
3. User submits a prompt or clicks a quick action.
4. Frontend chooses the matching backend AI endpoint.
5. Backend composes a contextual prompt, calls the provider, persists conversation, and writes audit.
6. Frontend renders the sanitized markdown response.

### 15.8 Admin manages users

1. Admin opens `UsersPage.tsx`.
2. Page fetches `/api/admin/users`.
3. Admin creates or edits a user.
4. Backend validates role and input.
5. Password is hashed with bcrypt.
6. Audit log is written.

### 15.9 Admin reads audit logs

1. Admin opens `AdminPage.tsx`.
2. Page fetches `/api/admin/audit-logs`.
3. Audit rows render action, entity, actor, details, and timestamp.

### 15.10 Desktop startup flow

1. User launches packaged `MiniSOC.exe`.
2. Electron main process starts.
3. Splash screen is shown.
4. Desktop config file is generated or sanitized.
5. Bundled backend runtime is launched.
6. Backend runs Alembic migrations.
7. Backend seeds roles and default admin user.
8. Electron waits for `/health`.
9. Main window loads the packaged renderer and closes the splash screen.

---

## 16. Design Decisions And Engineering Tradeoffs

### React + Vite

**Why it makes sense**

- fast local development
- strong TypeScript ergonomics
- straightforward Electron integration

**Tradeoff**

- types are duplicated manually across frontend and backend

### FastAPI

**Why it makes sense**

- fast API iteration
- native Pydantic integration
- clean dependency injection patterns
- easy WebSocket support

**Tradeoff**

- current service boundaries are good, but the app still lacks deeper infrastructure patterns such as structured logging, config versioning, or background workers

### Electron

**Why it makes sense**

- allows the same React UI to power both browser and desktop experiences
- can orchestrate local backend startup and health checks

**Tradeoff**

- packaging a Python backend adds build complexity
- desktop security and secret storage require extra care

### PostgreSQL in web mode

**Why it makes sense**

- realistic relational backend for multi-entity workflow state
- better match for future server deployment scenarios

### SQLite in desktop mode

**Why it makes sense**

- zero-setup local bootstrapping
- ideal for one-click packaged app behavior

**Tradeoff**

- not suitable for multi-user or concurrent enterprise deployment

### Optional OpenSearch / Wazuh

**Why it makes sense**

- app remains demoable and usable offline
- external dependencies do not block core workflow validation

**Tradeoff**

- the system is not a fully live SIEM when these services are absent
- Wazuh integration is currently shallow

### Service / repository boundaries

**Why it makes sense**

- keeps route handlers slim
- isolates business logic from DB access
- makes future extension easier

**Tradeoff**

- some modules remain simple enough that the split is lightweight rather than deeply abstracted

---

## 17. Build, Run, And Packaging Flow

### Local frontend build flow

- `npm run build`
- runs TypeScript compile + Vite build
- outputs to `dist/`

### Local backend run flow

- source-based Python environment
- `uvicorn app.main:app --reload`

### Desktop development flow

- `npm run desktop:dev`
- starts Vite
- waits for the dev server
- launches Electron
- Electron starts backend from source

### Desktop backend bundling flow

- `npm run desktop:backend:build`
- runs `scripts/build-desktop-backend.mjs`
- creates/uses build venv under `backend/.desktop-build`
- runs PyInstaller using `backend/minisoc_backend.spec`

### Desktop production packaging flow

- `npm run desktop:build`
  - build frontend
  - bundle backend runtime
  - create unpacked desktop app
- `npm run desktop:dist`
  - same steps
  - then produce NSIS installer

### Final packaged app behavior

Expected packaged behavior from the current code:

- start Electron
- start bundled backend runtime
- health-check backend
- open renderer after health succeeds
- use desktop config and local SQLite by default

### Important scripts summary

| Script | Role |
|---|---|
| `npm run dev` | Vite web dev server |
| `npm run build` | frontend production build |
| `npm run lint` | ESLint for frontend and Electron code |
| `npm run desktop:dev` | desktop dev mode |
| `npm run desktop:start` | Electron launcher after Vite is available |
| `npm run desktop:backend:build` | build PyInstaller backend runtime |
| `npm run desktop:build` | build unpacked desktop app |
| `npm run desktop:dist` | build installer/distributable |

---

## 18. Quality, Testing, And Verification

### What tests exist

#### Frontend tests

Framework:

- Vitest + Testing Library

Observed tests:

- `src/components/ui/ThreatBadge.test.tsx`
- `src/hooks/useLiveAlerts.test.ts`
- `src/store/useSOCStore.test.ts`

Important observation:

- frontend tests currently cover mainly shared UI and legacy/local store behavior, not the full MVP page workflows.

#### Backend tests

Framework:

- Python `unittest`
- `httpx` ASGI transport
- in-memory SQLite

Observed files:

- `backend/tests/test_auth_api.py`
- `backend/tests/test_workflow_api.py`
- `backend/tests/test_validation.py`
- `backend/tests/test_opensearch_service.py`
- `backend/tests/test_support.py`

Covered areas include:

- login and `/me`
- inactive-user rejection
- viewer admin-blocking
- dashboard / alert sync behavior
- alert-to-incident flow
- note / close flow
- admin user CRUD
- runtime status
- desktop config behavior in web mode
- OpenSearch fallback
- placeholder-secret validation

### Lint and build validation

Available validation:

- `npm run lint`
- `npm run build`
- `npx vitest run`
- `backend\.venv\Scripts\python.exe -m unittest discover -s tests`
- `npm run desktop:build`
- `npm run desktop:dist`

### Current quality level

Strengths:

- core backend flows have meaningful API-level tests
- desktop build pipeline is executable
- auth, incidents, alert conversion, and fallback logic are regression tested

Weaknesses:

- no automated end-to-end browser tests
- no automated Electron startup tests
- no CI pipeline in the inspected code proving all modes continuously
- frontend MVP pages have limited dedicated test coverage

---

## 19. Current Gaps, Risks, And Technical Debt

### Security and secrets

- Desktop config protects secret key, demo admin password, and optional API keys at rest through Electron secure storage when available.
- Session token is stored in `sessionStorage`.
- No refresh-token strategy is implemented.

### AI/runtime configuration mismatch

- `ollama_base_url` is editable in the UI but ignored by `AIService._generate_ollama()`.
- Frontend AI session config and backend runtime AI config are only partially aligned.

### External integration depth

- Wazuh appears as a runtime module/status concept, but not as a deeply implemented data integration.

### Legacy code still present

- Legacy mock-data pages remain under `src/legacy/`.
- `useSOCStore` still contains non-primary alert simulation state.
- `useLiveAlerts.ts` is still present and tested, but not part of the active product path.

### Realtime limitations

- event bus is in-memory only
- no reconnect/backoff logic in the frontend
- no multi-worker or multi-instance coordination

### Logging and observability

- logging is basic and not structured
- no central telemetry or diagnostics abstraction

### Desktop UX gaps

- first-run setup exists, but it is still an operator-oriented setup flow rather than a richer onboarding wizard
- desktop config changes require restart, which is communicated but not automated

### Packaging/deployment gaps

- packaged app still uses default Electron icon
- no signing/configuration strategy beyond current builder defaults is documented in code

### Data model limitations

- status/severity values are string-based, not normalized tables
- MITRE tags are stored as raw JSON text inside alerts

---

## 20. Recommended Next Improvements

### Short-term

#### Architecture

- unify frontend and backend API contracts from a shared schema or code generation path
- remove or clearly isolate legacy pages and stores from the active MVP path

#### Backend

- honor `OLLAMA_BASE_URL` in `AIService`
- add structured logging and clearer startup diagnostics

#### Frontend

- add dedicated tests for MVP pages and mutation flows
- simplify the split between `useSOCStore` and React Query responsibilities

#### Desktop

- encrypt desktop secrets using an OS-backed secure store or at least separate secrets from general config
- expand the existing first-run desktop setup flow with more onboarding and guidance

#### Security

- harden token/session handling and consider refresh tokens or shorter-lived access tokens

#### Testing

- automate a packaged desktop smoke test

### Medium-term

#### Architecture

- introduce a clearer settings domain instead of splitting runtime config across frontend-local and backend-local state

#### Backend

- deepen Wazuh integration beyond module status
- add repository/service tests for incident and audit edge cases

#### Frontend

- add explicit access-denied screens instead of redirect-only behavior
- add richer loading/error states around the runtime banner and settings

#### Desktop

- add restart orchestration after settings save
- add packaged diagnostics export

### Long-term

#### Architecture

- extract shared domain contracts and possibly shared enums into a common package
- support remote deployment topology if MiniSOC evolves past local MVP use

#### Backend

- move from in-memory realtime to a broker-backed event system if scaling is required

#### Frontend

- replace remaining legacy mock-driven modules with fully API-driven modules or remove them entirely

#### Security

- desktop credential vault integration
- stronger audit/event lineage
- production-grade provider secret management

#### Documentation

- add module-level diagrams and ADRs for key runtime choices

---

## 21. Code Navigation Guide

### Where to start reading first

Recommended onboarding order:

1. `README.md`
2. `package.json`
3. `electron/main.cjs`
4. `backend/app/main.py`
5. `src/App.tsx`
6. `src/routes/AppRouter.tsx`
7. `backend/app/services/alert_service.py`
8. `backend/app/services/incident_service.py`

### How to trace login flow

Start here:

- `src/pages/LoginPage.tsx`
- `src/store/useAuthStore.ts`
- `src/hooks/useAuthBootstrap.ts`
- `backend/app/api/routes/auth.py`
- `backend/app/services/auth_service.py`
- `backend/app/core/security.py`

### How to trace alert flow

Start here:

- `src/pages/mvp/AlertsPage.tsx`
- `src/features/alerts/components/AlertDetailPanel.tsx`
- `backend/app/api/routes/alerts.py`
- `backend/app/services/alert_service.py`
- `backend/app/repositories/alerts.py`
- `backend/app/services/opensearch_service.py`

### How to trace incident flow

Start here:

- `src/pages/mvp/IncidentsPage.tsx`
- `backend/app/api/routes/incidents.py`
- `backend/app/services/incident_service.py`
- `backend/app/repositories/incidents.py`

### How to trace desktop startup flow

Start here:

- `package.json`
- `scripts/build-desktop-backend.mjs`
- `backend/minisoc_backend.spec`
- `electron/main.cjs`
- `electron/desktop-config.cjs`
- `backend/app/desktop_entry.py`
- `backend/app/core/runtime.py`

### How to trace AI flow

Start here:

- `src/pages/mvp/AIAnalystPage.tsx`
- `src/store/useSOCStore.ts`
- `backend/app/api/routes/ai.py`
- `backend/app/services/ai_service.py`
- `backend/app/repositories/conversations.py`

### How to trace degraded mode

Start here:

- `backend/app/services/opensearch_service.py`
- `backend/app/services/runtime_service.py`
- `backend/app/api/routes/runtime.py`
- `src/components/layout/RuntimeBanner.tsx`

---

## 22. Appendix

### 22.1 Environment variable overview

Important observed variables:

| Variable | Used by | Meaning |
|---|---|---|
| `DATABASE_URL` | backend, Electron env injection | application database |
| `SECRET_KEY` | backend auth | JWT signing key |
| `FRONTEND_URL` | backend CORS | primary frontend origin |
| `FRONTEND_URLS` | backend CORS | additional origins |
| `DEMO_ADMIN_EMAIL` | seed service | default admin email |
| `DEMO_ADMIN_NAME` | seed service | default admin name |
| `DEMO_ADMIN_ROLE` | seed service | default admin role |
| `DEMO_ADMIN_PASSWORD` | seed service | default admin password |
| `DEFAULT_AI_MODEL` | backend/runtime | default AI provider label |
| `GROQ_API_KEY` | AI service | Groq provider access |
| `GEMINI_API_KEY` | AI service | Gemini provider access |
| `OLLAMA_BASE_URL` | desktop env injection / config UI | intended Ollama endpoint, not fully honored in code |
| `OPEN_SEARCH_HOST` | OpenSearch service | OpenSearch host |
| `OPEN_SEARCH_PORT` | OpenSearch service | OpenSearch port |
| `OPEN_SEARCH_USE_SSL` | OpenSearch service | TLS toggle |
| `OPEN_SEARCH_VERIFY_CERTS` | OpenSearch service | cert verification toggle |
| `OPEN_SEARCH_SSL_ASSERT_HOSTNAME` | OpenSearch service | hostname assertion |
| `OPEN_SEARCH_TIMEOUT_SECONDS` | OpenSearch service | timeout |
| `WAZUH_MANAGER_URL` | runtime/admin | optional Wazuh URL |
| `MINISOC_DESKTOP` | Electron/backend | desktop runtime flag |
| `MINISOC_BACKEND_PORT` | Electron/backend | local backend port |
| `MINISOC_DESKTOP_CONFIG_PATH` | Electron/backend | path to desktop config |
| `MINISOC_BACKEND_LOG_PATH` | Electron/backend | path to backend log |
| `VITE_API_BASE_URL` | frontend | browser-mode API base |

### 22.2 Important scripts summary

| Script / File | Purpose |
|---|---|
| `npm run dev` | start frontend dev server |
| `npm run build` | build frontend |
| `npm run desktop:dev` | run desktop development mode |
| `npm run desktop:backend:build` | bundle backend runtime |
| `npm run desktop:build` | build unpacked desktop app |
| `npm run desktop:dist` | build NSIS installer |
| `backend/app/seed.py` | manual seeding entrypoint |
| `backend/app/desktop_entry.py` | desktop backend bootstrap |

### 22.3 Key files list

If a new engineer can only read ten files first, these are the most informative:

1. `package.json`
2. `electron/main.cjs`
3. `electron/desktop-config.cjs`
4. `backend/app/main.py`
5. `backend/app/desktop_entry.py`
6. `backend/app/services/alert_service.py`
7. `backend/app/services/incident_service.py`
8. `backend/app/services/ai_service.py`
9. `src/routes/AppRouter.tsx`
10. `src/pages/mvp/AlertsPage.tsx`

### 22.4 Glossary

| Term | Meaning in this project |
|---|---|
| Alert projection | locally persisted alert state derived from external SIEM data |
| Degraded mode | app is running without live OpenSearch alerts and using fallback data |
| Desktop runtime | FastAPI backend launched by Electron for local packaged use |
| MVP pages | active pages under `src/pages/mvp/` used by the router |
| Runtime banner | UI banner that warns when fallback alerts are active |

### 22.5 Assumptions and inferred behavior

The following points are inferred from the code rather than explicitly documented by it:

- Desktop mode is intended as the primary end-user local experience.
- Web mode is primarily for development rather than end-user hosting.
- Legacy pages under `src/legacy/` are transitional and not meant to define current product behavior.

### 22.6 Unresolved ambiguities

- There is no explicit ADR or formal architecture note describing whether legacy `MiniGuard` naming will be fully removed.
- The long-term intended source of truth for AI provider settings is not yet unified between frontend session state and backend runtime state.
- Wazuh's future role is not fully clear from the current runtime implementation; right now it behaves more like a configured module placeholder than a deep ingestion subsystem.

---

## Closing Assessment

MiniSOC is a coherent local SOC MVP with a credible dual-mode runtime story: source-based web development and packaged desktop execution. The architecture is readable and extendable, especially on the backend, and the recent desktop runtime work materially improves product behavior. The most important next engineering step is not more feature sprawl, but **consolidation and hardening**: unify settings, remove legacy mock paths from the active mental model, and strengthen desktop secret handling and automated end-to-end verification.

