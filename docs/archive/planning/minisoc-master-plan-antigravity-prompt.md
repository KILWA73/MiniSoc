# MiniSOC — Unified Master Plan + Audit-Based Build Blueprint + Google Antigravity / Claude AI Prompt

## Overview

This document merges all prior planning, architecture, audit findings, stack choices, UI strategy, SIEM/log collection design, security hardening rules, testing strategy, roadmap, and prompt instructions into **one clean Markdown master plan**.

It is designed to be:

- ready to use for **PFE / jury presentation**
- usable as a **real implementation blueprint**
- compatible with **Google Antigravity** and **Claude AI**
- aligned with the latest project direction: **React + TypeScript + shadcn/ui + Radix + FastAPI + Wazuh + OpenSearch**

---

# PART 1 — PROJECT VISION AND FINAL PRODUCT DIRECTION

## 1. Project Vision

**MiniSOC** is a modern SOC/SIEM-inspired platform for small teams, schools, labs, or SMEs that need:

- centralized security monitoring
- real-time alerts
- endpoint visibility
- log collection and search
- incident triage
- AI-assisted analysis
- reporting
- user and role management
- a professional analyst dashboard

The platform must be:

- visually strong for demo/PFE
- modular for future growth
- secure by default
- scalable enough for real logs
- maintainable by a small team
- realistic enough to evolve from **demo shell** to **internal MVP**

## 2. Why This Project Wins for PFE

MiniSOC is the strongest PFE choice because it combines:

- **Cybersécurité & SOC**
- **SIEM & Analyse des Logs**
- **Sécurité des réseaux**
- **Cryptographie**
- **Technologies du Web**
- **Bases de données**
- **Gestion de projet**
- **Soft skills / soutenance**

### Strengths for jury defense

- visually impressive dashboard
- realistic real-world problem
- covers both defensive cybersecurity and full-stack engineering
- easy to explain with diagrams and demos
- scalable with bonus features like honeypots, AI reports, MITRE mapping, and endpoint monitoring

---

# PART 2 — FINAL TARGET STACK

## 3. Frontend Stack

- **React + TypeScript**
- **Vite**
- **Tailwind CSS**
- **shadcn/ui**
- **Radix Primitives**
- **React Router**
- **Zustand** for UI/client state only
- **TanStack Query** for all server/API state
- **React Hook Form + Zod** for forms and validation
- **Recharts** for dashboard data visualization
- **react-window** or **TanStack Virtual** for large alert tables
- **Sonner** for toast notifications
- **react-markdown + rehype-sanitize** for all AI/report rendering

## 4. Backend Stack

- **Python**
- **FastAPI** as the **only** backend
- **Pydantic** for schemas and validation
- **SQLAlchemy / SQLModel** for ORM and persistence
- **Alembic** for migrations
- **PostgreSQL** for application entities
- **Redis** for cache, jobs, and rate-limit support
- **JWT + OAuth2 password flow**
- **RBAC** with roles and permissions

## 5. Security, Logs, and SIEM Stack

- **Wazuh** for endpoint monitoring and security event collection
- **Wazuh agents** for servers/workstations
- **Wazuh agentless monitoring** where agents cannot be installed
- **Syslog** ingestion from routers, firewalls, switches, appliances
- **OpenSearch** for indexing, search, filtering, aggregations
- **OpenSearch Dashboards** or **Wazuh Dashboard** for exploration
- **OpenSearch ingest pipelines** for normalization/enrichment
- Optional **Fluent Bit** for application log shipping
- Optional **Grafana** for executive or ops observability views
- Optional **Suricata + EveBox** for IDS enrichment
- Optional **Arkime** for packet/pcap workflows

## 6. AI Layer

- **FastAPI AI service abstraction**
- Provider support:
  - **Ollama** for local/offline usage
  - **Groq** for fast hosted inference
  - **Gemini** for hosted assistant/report tasks
- Routing by task:
  - threat summary
  - incident triage
  - alert enrichment
  - report drafting
  - mitigation suggestions
  - analyst Q&A

---

# PART 3 — PRODUCT MODULES

## 7. Analyst-Facing Modules

- Dashboard
- Alerts
- Incidents
- Cases / Investigations
- Threat Intel
- AI Analyst Chat
- Reports
- Assets / Endpoints
- Network / Sources
- Search / Timeline

## 8. Admin-Facing Modules

- User Management
- Role / Permission Management
- Agent / Module Management
- Log Source Management
- Integration Settings
- AI Provider Settings
- Rule / Severity Mapping
- Notification Settings
- Audit Logs
- System Health

---

# PART 4 — DESIGN SYSTEM AND UI STRATEGY

## 9. Design Philosophy

A modern **SOC terminal + enterprise dashboard hybrid**:

- dark mode first
- high contrast
- dense information layout
- clean spacing and hierarchy
- green/cyan accent for secure/system states
- amber/red for risk and alert states
- mono font for technical values
- sans font for layout and forms

## 10. Typography

- **Headings:** Inter or Sora
- **Body UI:** Inter
- **Technical content:** IBM Plex Mono or JetBrains Mono

## 11. Core Visual Rules

- cards with strong visual hierarchy
- compact filters
- readable tables
- no oversized consumer-style rounded UI
- subtle terminal/glass feel without hurting readability
- strong empty, loading, and error states
- centralized severity colors in one theme file
- keyboard-accessible controls throughout

## 12. Required shadcn/ui + Radix Components

- Button
- Card
- Badge
- Dialog
- AlertDialog
- DropdownMenu
- Popover
- Tooltip
- Sheet
- Tabs
- Accordion
- Separator
- ScrollArea
- Input
- Textarea
- Select
- Checkbox
- Switch
- Form
- Table
- Command
- Breadcrumb
- Skeleton
- Toast / Sonner
- Sidebar

## 13. Required UI Patterns

- sticky top bar with alert badges
- collapsible sidebar
- command palette (Cmd+K)
- right-side alert detail drawer
- drill-down charts
- virtualized alerts table
- analyst-friendly incident timeline
- resizable analysis panels
- semantic buttons and accessible actions

## 14. Recommended React Component Choices

### Best component stack for this project

1. **shadcn/ui + Radix Primitives** for the full core UI system
2. **TanStack Query** for all server data management
3. **TanStack Table** or a headless table approach for the alerts grid
4. **react-window / TanStack Virtual** for large alert rendering
5. **React Hook Form + Zod** for secure and typed forms
6. **Recharts** for analytics cards and trends

### Do not use

- big locked UI kits that fight the custom SOC design
- heavy pre-styled data tables that limit control
- Redux for server state
- `dangerouslySetInnerHTML` for AI/report rendering

---

# PART 5 — COMPLETE FRONTEND STRUCTURE

## 15. Frontend Folder Structure

```txt
src/
├── app/
│   ├── providers/
│   │   ├── QueryProvider.tsx
│   │   ├── ThemeProvider.tsx
│   │   ├── AuthProvider.tsx
│   │   └── AppProviders.tsx
│   ├── router/
│   │   ├── index.tsx
│   │   ├── AuthGuard.tsx
│   │   ├── RoleGuard.tsx
│   │   └── routes.tsx
│   ├── layouts/
│   │   ├── MainLayout.tsx
│   │   ├── AuthLayout.tsx
│   │   ├── AdminLayout.tsx
│   │   └── AnalystLayout.tsx
│   └── config/
│       ├── env.ts
│       ├── navigation.ts
│       └── constants.ts
│
├── components/
│   ├── ui/                          # shadcn/ui generated + customized
│   ├── common/
│   │   ├── PageHeader.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorState.tsx
│   │   ├── LoadingState.tsx
│   │   ├── StatCard.tsx
│   │   ├── SeverityBadge.tsx
│   │   ├── MonoText.tsx
│   │   ├── SearchBar.tsx
│   │   └── ConfirmDialog.tsx
│   ├── charts/
│   │   ├── SeverityTrendChart.tsx
│   │   ├── TopSourcesChart.tsx
│   │   ├── IncidentsByStatusChart.tsx
│   │   └── TimelineChart.tsx
│   └── shell/
│       ├── Sidebar.tsx
│       ├── Topbar.tsx
│       ├── UserMenu.tsx
│       └── CommandPalette.tsx
│
├── features/
│   ├── auth/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── schemas/
│   │   └── components/
│   ├── dashboard/
│   ├── alerts/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── components/
│   │   │   ├── AlertsToolbar.tsx
│   │   │   ├── AlertsTable.tsx
│   │   │   ├── AlertDetailPanel.tsx
│   │   │   ├── AlertFilters.tsx
│   │   │   └── AlertStatusMenu.tsx
│   │   ├── utils/
│   │   ├── types/
│   │   └── schemas/
│   ├── incidents/
│   ├── reports/
│   ├── ai-analyst/
│   ├── threat-intel/
│   ├── endpoints/
│   ├── network/
│   ├── admin/
│   └── audit/
│
├── services/
│   ├── api/
│   │   ├── client.ts
│   │   ├── interceptors.ts
│   │   ├── auth.ts
│   │   ├── alerts.ts
│   │   ├── incidents.ts
│   │   ├── reports.ts
│   │   ├── ai.ts
│   │   ├── users.ts
│   │   └── integrations.ts
│   ├── realtime/
│   │   ├── sse.ts
│   │   └── websocket.ts
│   └── export/
│       ├── csv.ts
│       └── pdf.ts
│
├── store/
│   ├── uiStore.ts
│   ├── preferencesStore.ts
│   └── sessionStore.ts
│
├── hooks/
│   ├── useDebounce.ts
│   ├── useRealtimeAlerts.ts
│   ├── usePagination.ts
│   └── useKeyboardShortcuts.ts
│
├── lib/
│   ├── auth.ts
│   ├── date.ts
│   ├── csv.ts
│   ├── markdown.ts
│   ├── permissions.ts
│   └── cn.ts
│
├── theme/
│   ├── colors.ts
│   ├── severity.ts
│   └── tokens.ts
│
├── types/
│   ├── auth.ts
│   ├── alerts.ts
│   ├── incidents.ts
│   ├── reports.ts
│   ├── users.ts
│   └── api.ts
│
├── tests/
│   ├── unit/
│   ├── component/
│   ├── integration/
│   └── e2e/
│
├── main.tsx
└── App.tsx
```

---

# PART 6 — COMPLETE BACKEND STRUCTURE

## 16. Backend Folder Structure

```txt
backend/
├── app/
│   ├── main.py
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   ├── logging.py
│   │   ├── database.py
│   │   ├── rate_limit.py
│   │   └── exceptions.py
│   ├── api/
│   │   ├── deps/
│   │   │   ├── auth.py
│   │   │   ├── roles.py
│   │   │   └── pagination.py
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── alerts.py
│   │   │   ├── incidents.py
│   │   │   ├── reports.py
│   │   │   ├── ai.py
│   │   │   ├── endpoints.py
│   │   │   ├── integrations.py
│   │   │   ├── admin.py
│   │   │   ├── audit.py
│   │   │   └── health.py
│   │   └── router.py
│   ├── models/
│   │   ├── user.py
│   │   ├── role.py
│   │   ├── alert.py
│   │   ├── incident.py
│   │   ├── report.py
│   │   ├── endpoint.py
│   │   ├── integration.py
│   │   └── audit_log.py
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── alerts.py
│   │   ├── incidents.py
│   │   ├── reports.py
│   │   ├── ai.py
│   │   └── common.py
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── user_service.py
│   │   ├── alert_service.py
│   │   ├── incident_service.py
│   │   ├── report_service.py
│   │   ├── ai_service.py
│   │   ├── wazuh_service.py
│   │   ├── opensearch_service.py
│   │   ├── ingestion_service.py
│   │   ├── notification_service.py
│   │   └── audit_service.py
│   ├── repositories/
│   │   ├── users.py
│   │   ├── alerts.py
│   │   ├── incidents.py
│   │   ├── reports.py
│   │   └── audit_logs.py
│   ├── tasks/
│   │   ├── ai_tasks.py
│   │   ├── enrichment_tasks.py
│   │   └── cleanup_tasks.py
│   ├── integrations/
│   │   ├── wazuh/
│   │   ├── opensearch/
│   │   ├── ollama/
│   │   ├── groq/
│   │   └── gemini/
│   └── utils/
│       ├── time.py
│       ├── ids.py
│       ├── parsers.py
│       └── validators.py
├── migrations/
├── tests/
│   ├── unit/
│   ├── api/
│   ├── integration/
│   └── security/
├── scripts/
│   ├── seed_demo.py
│   ├── create_admin.py
│   └── index_templates.py
├── requirements.txt
└── Dockerfile
```

## 17. Backend Responsibilities

### FastAPI handles
- authentication
- RBAC
- session validation
- user management
- alert querying
- incident lifecycle
- report generation
- AI provider orchestration
- connection to Wazuh/OpenSearch
- exports
- audit logs
- notification hooks
- health/status endpoints

### Wazuh handles
- endpoint monitoring
- security rule matching
- file integrity monitoring
- log collection
- security alert generation
- agentless monitoring and syslog workflows

### OpenSearch handles
- indexed alerts
- log search
- filtering
- aggregation
- timeline queries
- analytics and dashboards

### PostgreSQL handles
- users
- roles
- permissions
- incidents
- reports metadata
- quick actions
- comments/notes
- approvals
- audit logs
- integration references

---

# PART 7 — INFRASTRUCTURE AND LOG COLLECTION

## 18. Infrastructure / SIEM Structure

```txt
infra/
├── docker/
│   ├── frontend/
│   ├── backend/
│   ├── postgres/
│   ├── redis/
│   ├── wazuh/
│   ├── opensearch/
│   └── nginx/
├── wazuh/
│   ├── manager/
│   │   ├── ossec.conf
│   │   ├── local_rules.xml
│   │   ├── local_decoder.xml
│   │   └── integrations/
│   ├── agents/
│   │   ├── windows/
│   │   ├── linux/
│   │   └── macos/
│   ├── agentless/
│   │   └── agentless-ossec.conf
│   └── syslog/
│       └── device-sources.md
├── opensearch/
│   ├── pipelines/
│   │   ├── alerts-pipeline.json
│   │   ├── app-logs-pipeline.json
│   │   └── enrichment-pipeline.json
│   ├── templates/
│   │   ├── alerts-template.json
│   │   ├── incidents-template.json
│   │   └── app-logs-template.json
│   └── dashboards/
│       ├── index-patterns.md
│       └── saved-objects/
├── nginx/
│   └── nginx.conf
├── monitoring/
│   ├── healthchecks/
│   └── alerts/
└── docker-compose.yml
```

## 19. Sources to Collect

- Linux server logs
- Windows event logs
- endpoint FIM events
- syslog from routers, firewalls, switches
- authentication logs
- backend API logs
- web application logs
- database audit logs
- container logs
- Wazuh alerts
- custom application security events

## 20. Collection Model

### Endpoint collection
Install Wazuh agents on:
- Linux servers
- Windows machines
- developer workstations
- virtual machines

Collect:
- system logs
- auth logs
- file integrity monitoring
- inventory
- malware/configuration data

### Agentless collection
Use agentless monitoring for:
- routers
- firewalls
- switches
- Linux/BSD systems where agents are not allowed

### Syslog sources
Forward logs from firewalls, routers, switches, and appliances.

### Application logs
Backend writes structured JSON logs for:
- auth events
- login failures
- token refresh issues
- admin actions
- AI requests
- incident changes
- report generation
- export actions

### Database audit
Track:
- user creation
- role changes
- incident edits
- report approvals
- settings changes

## 21. Event Flow Architecture

```txt
[Endpoints / Servers / Workstations]
        │
        ├── Wazuh Agent
        ├── Syslog Forwarders
        └── Agentless SSH Monitoring
                │
                ▼
          [Wazuh Server]
                │
      rule matching / decoding / alerting
                │
                ▼
         [Wazuh Indexer / OpenSearch]
                │
     ingest pipelines / enrichment / indexing
                │
                ├── Wazuh Dashboard
                └── FastAPI Backend
                        │
                        ├── alerts API
                        ├── incidents API
                        ├── reports API
                        ├── AI analysis API
                        └── admin API
                                │
                                ▼
                         [React Frontend]
```

---

# PART 8 — API, RBAC, AND DATA MODEL

## 22. Core API Plan

### Auth
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Alerts
- `GET /api/alerts`
- `GET /api/alerts/{id}`
- `PATCH /api/alerts/{id}/status`
- `POST /api/alerts/export`

### Incidents
- `GET /api/incidents`
- `POST /api/incidents`
- `GET /api/incidents/{id}`
- `PATCH /api/incidents/{id}`
- `POST /api/incidents/{id}/assign`
- `POST /api/incidents/{id}/close`

### Reports
- `GET /api/reports`
- `POST /api/reports/generate`
- `GET /api/reports/{id}`
- `POST /api/reports/{id}/approve`

### AI
- `POST /api/ai/chat`
- `POST /api/ai/summarize-alert`
- `POST /api/ai/triage-incident`
- `POST /api/ai/generate-report`

### Admin
- `GET /api/admin/users`
- `POST /api/admin/users`
- `GET /api/admin/roles`
- `PATCH /api/admin/integrations`
- `PATCH /api/admin/modules`
- `GET /api/admin/audit-logs`

### System
- `GET /api/health`
- `GET /api/system/status`
- `GET /api/integrations/status`

## 23. RBAC Plan

### Roles
- `admin`
- `analyst`
- `viewer`

### Permissions

#### admin
- manage users
- manage modules
- configure integrations
- change roles
- view audit logs
- modify AI settings

#### analyst
- view alerts
- triage incidents
- create reports
- use AI assistant
- assign/update incident state

#### viewer
- read dashboard
- read alerts
- read reports if allowed
- no configuration changes

## 24. Data Model Plan

### PostgreSQL tables
- `users`
- `roles`
- `user_roles`
- `permissions`
- `incidents`
- `incident_events`
- `incident_notes`
- `reports`
- `report_versions`
- `report_approvals`
- `quick_actions`
- `integrations`
- `ai_providers`
- `audit_logs`
- `notifications`

### OpenSearch documents
- `security-alerts`
- `app-logs`
- `auth-events`
- `system-health`
- `endpoint-events`
- `threat-intel`

---

# PART 9 — PAGE AND DASHBOARD STRUCTURE

## 25. Dashboard

- KPI cards
- severity trend chart
- top sources chart
- recent incidents
- live feed
- agent status
- system health
- AI insights summary

## 26. Alerts Page

- toolbar
- advanced filters
- virtualized table
- detail drawer
- status/actions menu
- export
- related events
- MITRE mapping

## 27. Incidents Page

- kanban or split layout
- assignee
- priority
- linked alerts
- timeline
- notes
- AI summary

## 28. Reports Page

- report list
- generated drafts
- safe markdown rendering only
- approval workflow
- export PDF

## 29. Admin Page

- users
- roles
- modules
- integrations
- AI settings
- audit logs
- system health

---

# PART 10 — AUDIT-BASED HARDENING RULES

## 30. Critical Rules from Audit

1. **Never seed frontend auth as logged-in**
2. **Never use `dangerouslySetInnerHTML` for AI/report content**
3. **Never keep secrets or demo credentials in runtime code**
4. **Never use `*` CORS in production**
5. **Every protected backend route must verify the token**
6. **Admin routes must require admin role in both frontend and backend**
7. **CSV export must prevent spreadsheet formula injection**
8. **Alerts table must stay virtualized**
9. **Server state belongs in TanStack Query, not Zustand**
10. **FastAPI is the only backend — no Express duplication**
11. **Demo mode must be isolated via explicit env flag**
12. **OpenSearch security plugin must be enabled in production**

## 31. Security Hardening Plan

| Area | Requirement |
|---|---|
| Auth store init | Default to `isAuthenticated: false`, no seeded admin |
| Auth flow | Real `/login` + `/me` endpoints, no fake tokens |
| Route guards | `AuthGuard` + `RoleGuard` on all protected routes |
| Backend auth | `get_current_user` dependency on every protected endpoint |
| Admin routes | `require_role("admin")` on all admin endpoints |
| AI report rendering | `react-markdown` + `rehype-sanitize` only |
| CSV export | `escapeCsvCell()` on all string fields, prefix `=`, `+`, `-`, `@` |
| Secrets | Required env vars, fail on startup if missing |
| CORS | Restrict to frontend origin, never `*` in production |
| Rate limiting | Limit all auth endpoints via SlowAPI or Redis |
| Password storage | bcrypt via passlib |
| Token strategy | Short-lived access token + secure refresh rotation |
| OpenSearch | Security plugin enabled in production |
| Wazuh | Default credentials changed before deployment |
| Docker | Separate demo and production compose profiles |

## 32. Performance Plan

| Area | Strategy |
|---|---|
| Alert table | `react-window` or TanStack Virtual always |
| Dashboard metrics | `useMemo` for derived sets/counts |
| Server state | TanStack Query for caching and background refresh |
| Live alerts | SSE or WebSocket in production, env-gated simulation in demo |
| Alert search | Server-side filtering + pagination |
| Chart data | Aggregated from backend/OpenSearch, not full arrays in UI |
| Report rendering | Async/lazy rendering, non-blocking |
| Assets/icons | Lazy loading and no heavy global imports |

---

# PART 11 — TESTING STRATEGY

## 33. Frontend Testing

| Type | Tool | Priority | What to test |
|---|---|---|---|
| Unit | Vitest | Critical | filters, CSV escaping, permissions, severity utils |
| Component | Testing Library | High | ThreatBadge, AlertsTable, AuthGuard, ReportViewer, StatCard |
| Store | Vitest | High | auth init, markAllRead sync, session state |
| E2E | Playwright | High | Login → Alert → Incident → Report → Logout |
| Accessibility | axe-core | Medium | all interactive pages |
| API Mock | MSW | High | TanStack Query hooks with real response shapes |

## 34. Backend Testing

| Type | Tool | Priority | What to test |
|---|---|---|---|
| Unit | pytest | Critical | auth logic, permissions, CSV helper, token validation |
| API | FastAPI TestClient + httpx | Critical | auth enforcement, RBAC, schema contracts |
| Integration | pytest | High | DB, OpenSearch, Wazuh adapters |
| Security | Bandit, Semgrep | Critical | code-level vulnerability scan |

## 35. Security Scanning Commands

```bash
npm audit
pip-audit
bandit
semgrep
trivy
gitleaks
```

## 36. Critical Test Cases

1. Unauthenticated user cannot access `/alerts`, `/incidents`, `/admin`
2. Viewer cannot access admin routes in frontend or backend
3. AI report page renders malicious `<script>` as text, not execution
4. CSV export with `=cmd|...` is safely escaped
5. `/api/admin/modules` returns 403 for analyst role
6. Token expiry redirects to login without crash
7. 10,000 alert rows render without freezing
8. `markAllRead` updates statuses, not just unread count

---

# PART 12 — DEVOPS, DOCUMENTATION, AND DELIVERY

## 37. Environments

- `demo`
- `dev`
- `staging`
- `prod`

## 38. CI/CD Plan

- lint
- typecheck
- unit tests
- API tests
- security scans
- Docker build
- deployment pipeline

## 39. Monitoring

- backend health endpoint
- database health
- Redis health
- OpenSearch health
- Wazuh status
- frontend error monitoring
- structured backend logs
- audit logs for admin/auth actions

## 40. Documentation Structure

- README
- setup guide
- environment variable guide
- architecture overview
- API contract summary
- auth/RBAC explanation
- testing guide
- deployment notes
- demo mode vs production mode
- known limitations
- roadmap and team split

---

# PART 13 — PHASED ROADMAP

## 41. Phase 1 — Frontend Foundation

- install and customize shadcn/ui
- integrate Radix-based shell patterns
- clean route structure
- feature-based frontend organization
- centralize severity theming
- build dashboard shell
- build alerts page with detail panel

## 42. Phase 2 — Real Backend Core

- create FastAPI app
- implement `/login` and `/me`
- add JWT auth and RBAC
- connect PostgreSQL
- create incidents/reports tables
- add audit logs
- remove fake frontend auth

## 43. Phase 3 — Wazuh + Logs Integration

- deploy Wazuh manager/indexer/dashboard
- connect agents
- configure agentless monitoring
- connect syslog sources
- define OpenSearch templates
- define ingest pipelines
- expose alert search via FastAPI

## 44. Phase 4 — AI + Reporting

- AI provider abstraction
- incident summary generation
- alert enrichment
- report generation
- safe markdown rendering
- approval workflow

## 45. Phase 5 — Hardening and Production Readiness

- security scanning
- load tests
- rate limiting
- strict CORS
- remove demo secrets
- add monitoring and alerting
- improve docs
- separate deployment profiles

---

# PART 14 — QUICK REFERENCE CARD

## 46. Stack at a Glance

| Layer | Choice |
|---|---|
| Frontend framework | React + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Component system | shadcn/ui + Radix |
| Routing | React Router |
| UI state | Zustand |
| Server state | TanStack Query |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Virtualization | react-window / TanStack Virtual |
| Toasts | Sonner |
| AI rendering | react-markdown + rehype-sanitize |
| Backend | FastAPI |
| Database | PostgreSQL |
| Cache | Redis |
| Auth | JWT + OAuth2 |
| Security monitoring | Wazuh |
| Log indexing | OpenSearch |
| AI providers | Ollama, Groq, Gemini |

## 47. Final Architecture Choice

- **Frontend:** React + TypeScript + Tailwind + shadcn/ui + Radix
- **Backend:** FastAPI only
- **Security monitoring:** Wazuh
- **Search/indexing:** OpenSearch
- **Application database:** PostgreSQL
- **Cache/jobs:** Redis
- **Real-time updates:** SSE or WebSocket
- **AI layer:** FastAPI abstraction over Ollama / Groq / Gemini

---

# PART 15 — FINAL PROMPT FOR GOOGLE ANTIGRAVITY / CLAUDE AI

## 48. Prompt

```md
Act as an elite senior full-stack engineer, solution architect, cybersecurity engineer, SOC platform designer, QA engineer, performance auditor, and technical writer.

Your task is to design and implement **MiniSOC** as a professional SOC/SIEM-inspired web platform using the full architecture below.

## Core product goal
Build a clean, modern, security-focused MiniSOC platform for PFE/demo and future MVP use.

The platform must support:
- centralized security monitoring
- alerts and incident triage
- AI-assisted analysis and reporting
- endpoint visibility
- log collection and search
- RBAC and admin controls
- Wazuh + OpenSearch integration

## Required frontend stack
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Radix Primitives
- React Router
- Zustand for UI/client state only
- TanStack Query for server state
- React Hook Form
- Zod
- Recharts
- react-window or TanStack Virtual
- Sonner
- react-markdown + rehype-sanitize for AI/report rendering only

## Required backend stack
- Python
- FastAPI only
- Pydantic
- SQLAlchemy or SQLModel
- Alembic
- PostgreSQL
- Redis
- JWT auth
- OAuth2 password flow
- RBAC with roles: admin, analyst, viewer

## Required security/logs stack
- Wazuh agents
- Wazuh agentless monitoring
- Syslog ingestion
- OpenSearch
- OpenSearch ingest pipelines
- Audit logging
- Secure markdown rendering
- Safe CSV export
- Strict route and role protection

## Non-negotiable architecture rules
- Use FastAPI as the ONLY backend
- Do not use Express or any second backend
- Use shadcn/ui + Radix for all core UI
- Use TanStack Query for all server state
- Use feature-based frontend structure
- OpenSearch handles log search; PostgreSQL handles application entities
- Wazuh handles security event collection
- Demo mode must be isolated from production logic by env flag
- Never seed frontend auth as logged-in
- Never use dangerouslySetInnerHTML for AI output
- Every protected backend route must verify the token
- Admin routes require admin role in frontend and backend

## Build outputs required
Generate:
1. complete frontend folder structure
2. complete FastAPI backend folder structure
3. infrastructure and SIEM folder structure
4. Wazuh + OpenSearch + log collection architecture
5. core API design
6. RBAC matrix
7. PostgreSQL and OpenSearch data models
8. ingest pipeline design
9. security hardening checklist
10. testing strategy
11. CI/CD outline
12. phase-by-phase roadmap
13. documentation structure

## Design requirements
- dark mode first
- dense SOC-terminal style
- strong hierarchy and readability
- accessible keyboard-first interactions
- right-side alert detail drawer
- virtualized alerts table
- command palette
- strong empty/loading/error states
- severity colors centralized in one theme file

## Output style
- extremely structured
- implementation-ready
- no generic filler
- code snippets where helpful
- written as if a team will build immediately from it

Now produce the complete implementation blueprint.
```

---

# PART 16 — FINAL BUILD VERDICT

## 49. Final Recommendation

MiniSOC should be built and evolved using this direction:

- **React + TypeScript + shadcn/ui + Radix** on the frontend
- **FastAPI** as the only backend
- **Wazuh + OpenSearch** as the SOC/SIEM core
- **PostgreSQL** for application data
- **Redis** for caching/jobs/rate limiting
- **TanStack Query** for server state
- **react-markdown + rehype-sanitize** for AI/report safety
- **strict auth/RBAC and audit logging** from the start

This is the cleanest, most professional, and most defendable version of the project.

