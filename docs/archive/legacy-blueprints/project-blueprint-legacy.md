# MiniSOC Architecture Blueprint

## 1. Executive Summary

MiniSOC is a locally runnable, self-contained Security Operations Center (SOC) MVP designed for small teams, labs, or students. It provides a foundational security platform aimed at triaging alerts, managing incidents, and utilizing AI for contextual analysis. The project is currently implemented with a dual-runtime architecture: it can run as a modern web application or as a packaged, single-instance Electron desktop app. 

The current implementation effectively achieves an MVP maturity level. Core flows like login, RBAC authentication, real-time alert syncing, dashboard metrics, and AI chat integration are fully functional. The codebase is professional, relying on React with Vite and Tailwind on the frontend, and FastAPI with SQLAlchemy and SQLite/PostgreSQL on the backend. This document captures the system's true state, highlighting existing features, architectural patterns, and identified technical debt for future iterations.

## 2. Product Vision And Scope

**Intended Purpose**:
MiniSOC provides a central hub for security analysts to observe and react to system threats cleanly and effectively, without the complexity of an enterprise SIEM.

**MVP Goals:**
- Provide a robust authentication and RBAC layer.
- Ensure alerts and incidents have clear lifecycle management.
- Provide a responsive AI assistant for contextual security investigations.
- Prove cross-platform applicability via Web and Desktop modes.

**Key Workflows included:**
- Analyst: Log in, view dashboard KPIs, triage new alerts, escalate to incidents, use AI to summarize alerts or suggest remediations.
- Admin: Access all analyst tools, manage users and roles, read audit logs, manage backend modules and settings.

**Deferred / Out of Scope:**
- Network monitoring and packet analysis are visible as stubs but deferred.
- SOAR automated playbooks are deferred.
- Built-in multi-tenant or massive-scale clustering logic.

## 3. High-Level Architecture

The system follows a typical 3-tier structure, enhanced by real-time streams and an optional Desktop shell.

```mermaid
flowchart TD
    U["User"] -->|Browser| F["React/Vite Frontend"]
    U -->|App| E["Electron Desktop Shell"]
    E -->|Loads Local| F
    
    F -->|REST / WS| B["FastAPI Backend"]

    subplace Backend Ecosystem
        B -->|SQLAlchemy| DB[("Database\n(PostgreSQL / SQLite)")]
        B -->|Optional REST| S["OpenSearch / Wazuh\n(Currently Mocked/Optional)"]
        B -->|Async HTTP| AI["AI Providers\n(Gemini, Groq, Ollama)"]
    end
```

## 4. Runtime Modes

MiniSOC operates differently based on how it is launched.

### Web Development Mode
- **Starts First:** Developer manually starts the PostgreSQL database, then the FastAPI backend, then the Vite frontend.
- **Required Services:** PostgreSQL.
- **Experience:** Localhost in a browser (e.g., `http://localhost:5173`).
- **Optional Dependencies:** OpenSearch/Wazuh.

### Desktop Development Mode
- **Starts First:** User runs `npm run desktop:dev`. Electron spins up.
- **Under the hood:** The frontend is served by Vite, and the Electron main process spawns the backend Python process explicitly. 
- **Required Services:** SQLite (used by default inside the user app data directory).
- **Experience:** An application window. Hot-reload applies to frontend and backend simultaneously.

### Packaged Desktop Mode
- **Starts First:** User runs the compiled executable (`.exe`). 
- **Under the hood:** Electron (`main.cjs`) immediately spins up the bundled backend (`minisoc-backend.exe`), reserves a local port, uses an SQLite DB, and points the Electron `BrowserWindow` to the bundled Vite HTML file.
- **Experience:** Fully standalone, isolated local application.

## 5. Repository And Folder Structure

```text
MiniSOC/
├── backend/
│   ├── app/                # Main Python application
│   │   ├── api/routes/     # FastAPI routers (auth, alerts, ai, etc.)
│   │   ├── core/           # Security, config, exceptions, events, DB setup
│   │   ├── models/         # SQLAlchemy ORM definitions
│   │   ├── repositories/   # Abstracted DB query logic
│   │   ├── schemas/        # Pydantic validation schemas
│   │   └── services/       # Domain and business logic abstractions
│   ├── tests/              # Backend tests
│   └── alembic/            # DB Migrations
├── src/                    # Frontend React codebase
│   ├── components/         # Shared presentation elements
│   ├── pages/mvp/          # Main application views (Dashboard, AIAnalyst, etc.)
│   ├── features/           # Domain-specific components
│   ├── hooks/              # Custom React hooks (e.g., Realtime WS)
│   ├── routes/             # Client-side React Router definition
│   ├── services/           # Service proxies and API client definitions
│   ├── store/              # Zustand global state (e.g., UI preferences)
│   ├── theme/              # Centralized styling/tokens (colors, severities)
│   └── lib/                # Shared utilities
├── electron/
│   ├── main.cjs            # Electron startup and backend process orchestration
│   ├── preload.cjs         # ContextBridge security
│   └── splash.html         # Loading indicator for desktop
├── scripts/                # Packaging and helper utilities
└── docker-compose*.yml     # Environment blueprints
```

## 6. Frontend Architecture

- **Stack:** React 18, Vite, Tailwind CSS V4 Alpha.
- **Routing:** React Router DOM V7. Routes are protected via `AuthGuard` and `RoleGuard`.
- **State Management:**
  - *Server State:* `TanStack Query` (React Query) handles fetching, caching, and updating API responses.
  - *Client State:* `Zustand` used for UI/theme preferences (`uiStore.ts`, `sessionStore.ts`).
- **Data Flow:** UI Components (e.g., `AlertsPage`) call custom hooks, which wrap React Query, which in turn calls API wrappers in `src/services/api.ts`.
- **UI Structure:** Built around modular, shadcn/ui-inspired Tailwind components. The `MainLayout` handles the sidebar and top-nav, injecting requested pages into an Outlet. 
- **Realtime Management:** Handled centrally by `useRealtimeSync.ts`, connecting a global WebSocket and invalidating TanStack queries when messages arrive.

## 7. Backend Architecture

- **Entry Point:** FastAPI `app/main.py`.
- **Dependency Loading:** Request payload is funneled through Pydantic `schemas`, validated, and passed to router functions in `app/api/routes/`.
- **Auth Flow:** Routes enforce authentication using `Depends(get_current_user)`. 
- **Repositories & Services:** 
  - `routes` interact mostly with `services` to perform business logic.
  - `services` interact with `repositories` to write and retrieve from the database. 
- **Startup:** The `main.py` relies on `core.config.settings` which dynamically defaults to testing configurations unless environment variables are provided. 
- **Desktop Hooking:** `app/desktop_entry.py` serves as a wrapper to boot the Uvicorn server seamlessly in the background when running from Electron.

## 8. API Surface And Functional Modules

- **Auth Module (`/api/auth`)**: Core `/login` and `/me` routes issuing JWT tokens. Powers the frontend's persistent session.
- **Alerts Module (`/api/alerts`)**: Fetches paginated alerts, changes alert statuses, assigns alerts, and converts alerts into `Incidents`.
- **Incidents Module (`/api/incidents`)**: CRUD and state progression for Incidents. Supports linking notes and closures.
- **Dashboard Module (`/api/dashboard`)**: Aggregation endpoints providing data for the frontend KPI panels and Recharts.
- **AI Module (`/api/ai`)**: Proxies prompt streams to Groq, Gemini, or Ollama, passing local DB context (like the alert data) as invisible prompt parameters.
- **Admin Module (`/api/admin`)**: Exclusively managed endpoints for creating/modifying new users and accessing raw audit trails.
- **WebSockets (`/api/ws`)**: A simple, unified event stream alerting the client when data invalidation should occur.

## 9. Data Model And Database Design

The local structure is relationally enforced via SQLAlchemy. Depending on the runtime mode, it is either PostgreSQL (`docker-compose`) or SQLite (Electron Data Path).

```mermaid
erDiagram
    USERS {
        string id PK
        string email
        string full_name
        string role
        boolean is_active
    }
    ALERTS {
        string id PK
        string rule
        string severity
        string status
        string incident_id FK
        datetime timestamp
    }
    INCIDENTS {
        string id PK
        string title
        string severity
        string status
        string assignee_id FK
    }
    INCIDENT_NOTES {
        string id PK
        string incident_id FK
        string author_id FK
        string content
    }
    AUDIT_LOGS {
        string id PK
        string actor_id FK
        string action
        string resource
    }

    USERS ||--o{ ALERTS : "assigned to"
    USERS ||--o{ INCIDENTS : "assigned to"
    INCIDENTS ||--o{ ALERTS : "contains"
    INCIDENTS ||--o{ INCIDENT_NOTES : "has"
    USERS ||--o{ INCIDENT_NOTES : "wrote"
```

## 10. Desktop Architecture

The Electron side (`electron/main.cjs`) is responsible for entirely owning the lifecycle of the system.
- **App Launch:** Ensures single-instance application locking. 
- **Database Mapping:** Forces the database configuration to a local SQLite store in `%APPDATA%/minisoc-guard/minisoc-desktop.db`.
- **Backend Lifecycle:** Uses `node:child_process.spawn`. It explicitly queries available open ports, binds the backend to an open local port, and manages the STDOUT logging pipeline. If the Electron window closes, a hook explicitly kills the background python API hook.
- **Security:** `preload.cjs` limits node-integration.

## 11. Authentication And Security Design

- **Passwords**: Hashed with bcrypt before storage; checked via `passlib` on the backend.
- **State**: The API provides stateless JWTs to the client. The UI explicitly caches this token and appends it to subsequent internal requests.
- **Routes**: Backend endpoints declare dependency injection constraints. E.g., `Depends(require_role('admin'))` ensures that access control cannot be accidentally overridden.
- **Auditing**: Sensitive modifications (like user manipulation) add an AuditLog record indicating the actor.

## 12. AI Integration Design

- **Flow**: The client sends a user chat message or requests an "Analysis" of a target object.
- **Context Injection**: The backend pulls the full record (e.g., `Incident` id 123) and wraps it as a system prompt instruction to the selected provider.
- **Providers**: Supports interchangeable calls to Gemini, Groq, and Ollama.
- **Fallback**: Requires an API Key from the `.env` or falls back gracefully to telling the user that the module is unavailable.

## 13. OpenSearch / Wazuh / External Integration Design

- **Planned intent:** The application was built to ingest logs directly through OpenSearch pipelines.
- **Current status:** While `docker-compose.siem.yml` exists, the raw linkage between the backend and a fully loaded OpenSearch instance is currently modeled as partial/optional. 
- **Offline handling:** The DB handles its own fallback state to maintain usability. Alerts can be sourced natively from PostgreSQL if the SIEM service is offline or unconfigured.

## 14. Realtime And Event Flow

- **Backend emission:** Certain repository mutations manually trigger broad application events via `event_manager.broadcast()`.
- **Frontend consumption:** The frontend hook `useRealtimeSync` maintains an open WebSocket token-authenticated connection. 
- **Cache invalidation:** Rather than pushing exact delta updates, the server tells the client something changed. The client then explicitly runs `queryClient.invalidateQueries(...)` to re-fetch the reliable new state to prevent race conditions.

## 15. Main User Flows

**Triage Flow:**
1. Analyst logs in.
2. Analyst visits the Dashboard to see an overview of New vs Acknowledged alerts.
3. Analyst navigates to "Alerts".
4. Analyst clicks an alert to view its details.
5. Analyst clicks "Convert to Incident" setting the alert status to "escalated".
6. Analyst navigates to the resulting Incident, adds an investigation note.
7. Analyst resolves the Incident, automatically closing its context pipeline.

## 16. Design Decisions And Engineering Tradeoffs

- **SQLite vs PostgreSQL**: Using SQLite in desktop mode allows distribution without installing external dependencies, reducing overhead. However, it abandons standard PostgreSQL capabilities like pure async database connectors or triggers.
- **Electron rather than Tauri**: Chosen to maximize compatibility with the existing Javascript/React stack and provide reliable cross-platform subprocess orchestration out-of-the-box.
- **FastAPI / Python vs Node.js Backend**: While Node would have created an all-JS stack, Python allows far better access to upcoming AI parsing libraries, data-science integrations, and cyber-security integrations typically written in Python.

## 17. Build, Run, And Packaging Flow

- **Scripts:** 
  - `npm run desktop:build` explicitly calls `scripts/build-desktop-backend.mjs`. 
  - This utilizes PyInstaller to freeze the Python application into a standalone Windows `.exe` inside the `.desktop-build` directory, completely isolating the user from needing Python installed.
- **Compilation Tool**: `electron-builder` packages the JS renderer and the Pre-compiled Python Backend into an NSIS installer for end users.

## 18. Quality, Testing, And Verification

- **Backend:** `pytest` configured with tests tracking basic API operations and database handling.
- **Frontend:** Code relies on typescript strictness and `eslint` for validation. Vitest handles DOM-level component rendering test assurance.
- **CI/CD:** The system expects basic validations on PRs but lacks robust pipeline automated packaging definitions. 

## 19. Current Gaps, Risks, And Technical Debt

- **Weak OpenSearch integration**: Currently, OpenSearch heavily relies on fallback data sets instead of live active polling, making it partially mocked.
- **Data retention limits**: SQLite storage will degrade substantially if logs push into millions of rows on the desktop. The platform currently lacks a hard data-roll-off cron job.
- **Backend Thread Blocking**: High latency AI requests may partially block Uvicorn async loops depending on the httpx client strategy being utilized.
- **Security Key Hardcoding**: Default env vars can lead to generic predictable `SECRET_KEY` tokens leaking in local configurations.

## 20. Recommended Next Improvements

**Short-Term:**
- Integrate explicit OpenSearch ingestion loops locally.
- Implement comprehensive unit-testing for the AI route fallback behaviors.

**Medium-Term:**
- Add explicit pagination bounds on frontend data tables to prevent rendering crashes as logs scale.
- Add cron/background task queues for incident expiration or SLA reminders.

**Long-Term:**
- Add SOAR playbooks logic allowing the AI to actually trigger webhooks or block IPs.

## 21. Code Navigation Guide

If you are new to the codebase, start here:
- **`electron/main.cjs`**: Understand how the application creates its lifecycle and manages ports.
- **`backend/app/main.py`**: Look at the FastAPI server routers.
- **`backend/app/api/routes/*.py`**: This is where logic enters.
- **`src/App.tsx`**: The frontend initialization and query providers.
- **`src/routes/AppRouter.tsx`**: Defines the accessible layout mapping.
- **`src/pages/mvp/`**: All visible frontend analyst views exist here. 

## 22. Appendix
- The API is served strictly at `/api/*` to allow clean Vite proxying without regex matches during development.
- Environment variables prioritize the user's explicit shell mappings, default `.env` files locally, or internal application hardcoded defaults (in desktop mode).
