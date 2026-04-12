# MiniSOC — Master Plan + Google Antigravity / Claude AI Prompt

---

## PART 1 — FULL BUILD PLAN

---

### 1. Project Vision

MiniSOC is a modern SOC/SIEM-inspired platform for small teams, schools, labs, or SMEs that need:

- Centralized security monitoring
- Real-time alerts
- Endpoint visibility
- Log collection and search
- Incident triage
- AI-assisted analysis
- Reporting
- User and role management
- A professional analyst dashboard

The product must be:

- Visually strong for demo/PFE
- Modular for future growth
- Secure by default
- Scalable enough for real logs
- Maintainable by a small team

---

### 2. Final Target Stack

#### Frontend
- React + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Radix Primitives
- React Router
- Zustand (UI/client state)
- TanStack Query (server state)
- React Hook Form + Zod
- Recharts
- react-window or TanStack Virtual
- Sonner (toasts)

#### Backend
- Python
- FastAPI
- Pydantic
- SQLAlchemy / SQLModel
- Alembic
- PostgreSQL
- Redis
- JWT auth with OAuth2 password flow
- RBAC / scopes

#### Security & Logs
- Wazuh (agents, agentless, syslog)
- OpenSearch + OpenSearch Dashboards
- OpenSearch ingest pipelines
- Optional: Fluent Bit for application log shipping

#### AI Layer
- FastAPI AI service abstraction
- Providers: Ollama, Groq, Gemini
- Model routing by task: summary, triage, enrichment, report drafting

---

### 3. Product Modules

#### Analyst-facing
| Module | Description |
|---|---|
| Dashboard | KPIs, charts, live feed, agent status |
| Alerts | Queue, filtering, detail panel, export |
| Incidents | Lifecycle, assignment, timeline |
| Cases / Investigations | Linked alerts, notes, playbooks |
| Threat Intel | MITRE ATT&CK, VirusTotal enrichment |
| AI Analyst Chat | Conversational triage assistant |
| Reports | Generated, approved, exported reports |
| Assets / Endpoints | Agent status, endpoint inventory |
| Network / Sources | Source IPs, log origins |
| Search / Timeline | Full-text search across events |

#### Admin-facing
| Module | Description |
|---|---|
| User Management | Create, edit, deactivate users |
| Role / Permission Management | RBAC editor |
| Agent / Module Management | Enable/disable platform modules |
| Log Source Management | Configure ingest sources |
| Integration Settings | Wazuh, OpenSearch, Groq, Gemini, Ollama |
| AI Provider Settings | Model routing, API keys |
| Rule / Severity Mapping | Custom detection rules |
| Notification Settings | Alert channels |
| Audit Logs | Full admin action trail |
| System Health | Backend, DB, indexer, agent status |

---

### 4. Design System Plan

#### Style Philosophy
A modern SOC terminal + enterprise dashboard hybrid:

- Dark mode first, high contrast
- Dense information layout with clean spacing
- Green/cyan accent for secure/system states
- Amber/red for risk and alert states
- Mono font for logs, IDs, hashes, IPs, timestamps
- Sans font for layout, labels, forms, and buttons

#### Typography
| Use | Font |
|---|---|
| Headings | Inter or Sora |
| Body UI | Inter |
| Technical content | IBM Plex Mono or JetBrains Mono |

#### Core Visual Rules
- Cards with clear hierarchy
- Compact filters, readable tables
- No giant rounded consumer-app styling
- Subtle glass/terminal feel, not overdone
- Strong empty, loading, and error states
- Severity colors centralized in `src/theme/severity.ts`

#### shadcn/ui + Radix Components to Use
```
Button, Card, Badge, Dialog, AlertDialog
DropdownMenu, Popover, Tooltip, Sheet
Tabs, Accordion, Separator, ScrollArea
Input, Textarea, Select, Checkbox, Switch
Form, Table, Command, Breadcrumb
Skeleton, Toast/Sonner, Sidebar
```

#### Extra UI Patterns
- Sticky top bar with alert badge
- Collapsible left sidebar
- Command palette (Cmd+K)
- Resizable panels for alert analysis
- Right-side drawer for alert detail
- Drill-down charts
- Virtualized alerts table
- Timeline cards for incidents
- Keyboard-friendly controls throughout

---

### 5. Frontend Complete Structure

```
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
│   │   ├── api/auth.ts
│   │   ├── hooks/useAuth.ts
│   │   ├── pages/LoginPage.tsx
│   │   ├── store/authStore.ts
│   │   ├── schemas/auth.schema.ts
│   │   └── components/LoginForm.tsx
│   ├── dashboard/
│   │   ├── api/dashboard.ts
│   │   ├── hooks/useDashboard.ts
│   │   ├── pages/DashboardPage.tsx
│   │   └── components/
│   │       ├── KPICards.tsx
│   │       ├── LiveFeed.tsx
│   │       └── AgentStatusGrid.tsx
│   ├── alerts/
│   │   ├── api/alerts.ts
│   │   ├── hooks/useAlerts.ts
│   │   ├── pages/AlertsPage.tsx
│   │   ├── components/
│   │   │   ├── AlertsToolbar.tsx
│   │   │   ├── AlertsTable.tsx
│   │   │   ├── AlertDetailPanel.tsx
│   │   │   ├── AlertFilters.tsx
│   │   │   └── AlertStatusMenu.tsx
│   │   ├── utils/alertExport.ts
│   │   ├── types/alert.types.ts
│   │   └── schemas/alert.schema.ts
│   ├── incidents/
│   │   ├── api/incidents.ts
│   │   ├── hooks/useIncidents.ts
│   │   ├── pages/IncidentsPage.tsx
│   │   └── components/
│   │       ├── IncidentBoard.tsx
│   │       ├── IncidentDetail.tsx
│   │       ├── IncidentTimeline.tsx
│   │       └── IncidentAssignMenu.tsx
│   ├── reports/
│   │   ├── api/reports.ts
│   │   ├── hooks/useReports.ts
│   │   ├── pages/ReportsPage.tsx
│   │   └── components/
│   │       ├── ReportsList.tsx
│   │       ├── ReportViewer.tsx       # react-markdown + rehype-sanitize only
│   │       └── ReportApproval.tsx
│   ├── ai-analyst/
│   │   ├── api/ai.ts
│   │   ├── hooks/useAIChat.ts
│   │   ├── pages/AIAnalystPage.tsx
│   │   └── components/
│   │       ├── ChatWindow.tsx
│   │       ├── ChatMessage.tsx
│   │       └── ChatInput.tsx
│   ├── threat-intel/
│   ├── endpoints/
│   ├── network/
│   ├── admin/
│   │   ├── api/admin.ts
│   │   ├── pages/AdminPage.tsx
│   │   └── components/
│   │       ├── UsersTable.tsx
│   │       ├── RolesEditor.tsx
│   │       ├── ModuleToggles.tsx
│   │       ├── IntegrationsPanel.tsx
│   │       └── AuditLogTable.tsx
│   └── audit/
│
├── services/
│   ├── api/
│   │   ├── client.ts              # Axios instance + interceptors
│   │   ├── interceptors.ts
│   │   ├── auth.ts
│   │   ├── alerts.ts
│   │   ├── incidents.ts
│   │   ├── reports.ts
│   │   ├── ai.ts
│   │   ├── users.ts
│   │   └── integrations.ts
│   ├── realtime/
│   │   ├── sse.ts                 # Server-Sent Events client
│   │   └── websocket.ts
│   └── export/
│       ├── csv.ts                 # Safe CSV export with formula injection prevention
│       └── pdf.ts
│
├── store/
│   ├── uiStore.ts                 # Sidebar, modals, panels
│   ├── preferencesStore.ts        # Theme, density, filters
│   └── sessionStore.ts            # NOT auth state — that lives in AuthProvider
│
├── hooks/
│   ├── useDebounce.ts
│   ├── useRealtimeAlerts.ts       # SSE/WebSocket hook
│   ├── usePagination.ts
│   └── useKeyboardShortcuts.ts
│
├── lib/
│   ├── auth.ts                    # Token helpers
│   ├── date.ts
│   ├── csv.ts                     # escapeCsvCell() helper
│   ├── markdown.ts                # Safe renderer config
│   ├── permissions.ts             # hasPermission() / hasRole()
│   └── cn.ts                      # clsx + twMerge
│
├── theme/
│   ├── colors.ts
│   ├── severity.ts                # Single source of truth for severity colors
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

### 6. Backend Complete Structure

```
backend/
├── app/
│   ├── main.py
│   ├── core/
│   │   ├── config.py              # Pydantic Settings with env validation
│   │   ├── security.py            # JWT, hashing, token logic
│   │   ├── logging.py             # Structured JSON logging
│   │   ├── database.py            # SQLAlchemy engine/session
│   │   ├── rate_limit.py          # SlowAPI or similar
│   │   └── exceptions.py          # Custom HTTP exceptions
│   │
│   ├── api/
│   │   ├── deps/
│   │   │   ├── auth.py            # get_current_user dependency
│   │   │   ├── roles.py           # require_role() / require_scope()
│   │   │   └── pagination.py      # PaginationParams
│   │   ├── routes/
│   │   │   ├── auth.py            # /login, /refresh, /logout, /me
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
│   │
│   ├── models/
│   │   ├── user.py
│   │   ├── role.py
│   │   ├── alert.py
│   │   ├── incident.py
│   │   ├── report.py
│   │   ├── endpoint.py
│   │   ├── integration.py
│   │   └── audit_log.py
│   │
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── alerts.py
│   │   ├── incidents.py
│   │   ├── reports.py
│   │   ├── ai.py
│   │   └── common.py
│   │
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── user_service.py
│   │   ├── alert_service.py
│   │   ├── incident_service.py
│   │   ├── report_service.py
│   │   ├── ai_service.py          # Routes to Ollama/Groq/Gemini
│   │   ├── wazuh_service.py
│   │   ├── opensearch_service.py
│   │   ├── ingestion_service.py
│   │   ├── notification_service.py
│   │   └── audit_service.py
│   │
│   ├── repositories/
│   │   ├── users.py
│   │   ├── alerts.py
│   │   ├── incidents.py
│   │   ├── reports.py
│   │   └── audit_logs.py
│   │
│   ├── tasks/
│   │   ├── ai_tasks.py
│   │   ├── enrichment_tasks.py
│   │   └── cleanup_tasks.py
│   │
│   ├── integrations/
│   │   ├── wazuh/
│   │   │   ├── client.py
│   │   │   └── models.py
│   │   ├── opensearch/
│   │   │   ├── client.py
│   │   │   └── queries.py
│   │   ├── ollama/
│   │   ├── groq/
│   │   └── gemini/
│   │
│   └── utils/
│       ├── time.py
│       ├── ids.py
│       ├── parsers.py
│       └── validators.py
│
├── migrations/                    # Alembic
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
├── .env.example
└── Dockerfile
```

---

### 7. Infrastructure and SIEM Structure

```
infra/
├── docker/
│   ├── frontend/
│   │   └── Dockerfile
│   ├── backend/
│   │   └── Dockerfile
│   ├── postgres/
│   │   └── init.sql
│   ├── redis/
│   ├── wazuh/
│   ├── opensearch/
│   └── nginx/
│       └── nginx.conf
│
├── wazuh/
│   ├── manager/
│   │   ├── ossec.conf
│   │   ├── local_rules.xml
│   │   ├── local_decoder.xml
│   │   └── integrations/
│   │       └── custom-api-integration.py
│   ├── agents/
│   │   ├── windows/
│   │   ├── linux/
│   │   └── macos/
│   ├── agentless/
│   │   └── agentless-ossec.conf
│   └── syslog/
│       └── device-sources.md
│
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
│
├── monitoring/
│   ├── healthchecks/
│   └── alert-rules/
│
├── docker-compose.yml
├── docker-compose.demo.yml
└── docker-compose.prod.yml
```

---

### 8. Log and Security Event Collection Plan

#### Sources to Collect
| Source | Method |
|---|---|
| Linux servers | Wazuh agent |
| Windows machines | Wazuh agent |
| macOS endpoints | Wazuh agent |
| Firewalls / routers / switches | Syslog → Wazuh |
| Network devices (no agent) | Wazuh agentless SSH |
| Web application | Structured JSON logs → Fluent Bit → OpenSearch |
| Backend API | Structured JSON logs |
| PostgreSQL | Audit triggers / pgaudit |
| Container logs | Docker log driver → Fluent Bit |
| Custom security events | Direct API push to backend |

#### Collection Architecture

```
[Endpoints / Servers / Workstations]
        │
        ├── Wazuh Agent (Linux / Windows / macOS)
        ├── Syslog Forwarders (firewall, router, switch)
        └── Agentless SSH Monitoring
                │
                ▼
          [Wazuh Manager]
          ─────────────────────────────────────
          Rule matching / Decoding / Alerting
          File Integrity Monitoring
          Vulnerability Detection
          Configuration Assessment
                │
                ▼
     [Wazuh Indexer / OpenSearch]
     ─────────────────────────────────────
     Ingest pipelines / Enrichment
     Index templates / Mappings
     Full-text search + aggregations
     Retention policies
                │
                ├── Wazuh Dashboard (native view)
                └── FastAPI Backend (query layer)
                        │
                        ├── /api/alerts
                        ├── /api/incidents
                        ├── /api/reports
                        ├── /api/ai/*
                        └── /api/admin/*
                                │
                                ▼
                         [React Frontend]
```

---

### 9. OpenSearch Index Plan

| Index Pattern | Content |
|---|---|
| `wazuh-alerts-*` | Wazuh security alerts |
| `security-events-*` | Normalized cross-source events |
| `app-logs-*` | Backend application logs |
| `auth-events-*` | Login, logout, token refresh events |
| `system-health-*` | Agent, service, infra health |
| `endpoint-events-*` | FIM, process, network on endpoints |
| `threat-intel-*` | Enrichment from VirusTotal, MITRE |

#### Ingest Pipelines to Create
- `alerts-pipeline`: normalize severity, add timestamp, add source type
- `enrichment-pipeline`: GeoIP lookup, threat intel tagging
- `app-logs-pipeline`: parse structured JSON, add service name

---

### 10. Core API Design

#### Auth
```
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
GET    /api/auth/me
```

#### Alerts
```
GET    /api/alerts                  # paginated, filtered
GET    /api/alerts/{id}
PATCH  /api/alerts/{id}/status
POST   /api/alerts/export           # safe CSV
```

#### Incidents
```
GET    /api/incidents
POST   /api/incidents
GET    /api/incidents/{id}
PATCH  /api/incidents/{id}
POST   /api/incidents/{id}/assign
POST   /api/incidents/{id}/close
POST   /api/incidents/{id}/notes
```

#### Reports
```
GET    /api/reports
POST   /api/reports/generate
GET    /api/reports/{id}
POST   /api/reports/{id}/approve
GET    /api/reports/{id}/export
```

#### AI
```
POST   /api/ai/chat
POST   /api/ai/summarize-alert
POST   /api/ai/triage-incident
POST   /api/ai/generate-report
```

#### Admin
```
GET    /api/admin/users
POST   /api/admin/users
PATCH  /api/admin/users/{id}
DELETE /api/admin/users/{id}
GET    /api/admin/roles
POST   /api/admin/roles
PATCH  /api/admin/integrations
PATCH  /api/admin/modules
GET    /api/admin/audit-logs
```

#### System
```
GET    /api/health
GET    /api/system/status
GET    /api/integrations/status
```

---

### 11. RBAC Plan

#### Roles
| Role | Description |
|---|---|
| `admin` | Full platform access + configuration |
| `analyst` | Triage, incidents, AI, reports |
| `viewer` | Read-only dashboard, alerts, reports |

#### Permissions Matrix
| Permission | admin | analyst | viewer |
|---|---|---|---|
| Manage users | ✅ | ❌ | ❌ |
| Manage roles | ✅ | ❌ | ❌ |
| Configure integrations | ✅ | ❌ | ❌ |
| View audit logs | ✅ | ❌ | ❌ |
| View alerts | ✅ | ✅ | ✅ |
| Triage/status alerts | ✅ | ✅ | ❌ |
| Create incidents | ✅ | ✅ | ❌ |
| Assign incidents | ✅ | ✅ | ❌ |
| Close incidents | ✅ | ✅ | ❌ |
| Generate reports | ✅ | ✅ | ❌ |
| Approve reports | ✅ | ❌ | ❌ |
| Use AI assistant | ✅ | ✅ | ❌ |
| View reports | ✅ | ✅ | ✅ |
| View dashboard | ✅ | ✅ | ✅ |
| Manage AI providers | ✅ | ❌ | ❌ |

---

### 12. Database Model Plan

#### PostgreSQL Tables
```
users               id, email, hashed_password, full_name, is_active, created_at
roles               id, name, description
user_roles          user_id, role_id
permissions         id, name, resource, action
role_permissions    role_id, permission_id
incidents           id, title, severity, status, assignee_id, created_at, closed_at
incident_events     id, incident_id, actor_id, event_type, data, timestamp
incident_notes      id, incident_id, author_id, content, created_at
reports             id, title, incident_id, content_md, status, created_by, created_at
report_approvals    id, report_id, approver_id, approved_at, notes
quick_actions       id, label, command, enabled, created_by
integrations        id, provider, config_json, enabled, updated_at
ai_providers        id, name, api_key_ref, model, enabled, priority
audit_logs          id, actor_id, action, resource, resource_id, data, timestamp
notifications       id, user_id, type, message, read, created_at
```

#### OpenSearch Documents
- `security-alerts`: id, severity, rule, src_ip, dst_ip, host, timestamp, status, raw_log
- `app-logs`: service, level, message, trace_id, user_id, timestamp
- `auth-events`: actor, action, ip, user_agent, success, timestamp

---

### 13. Security Hardening Plan

| Area | Requirement |
|---|---|
| Auth store init | Default to `isAuthenticated: false`, no seeded admin |
| Auth flow | Real `/login` + `/me` endpoints, no fake tokens |
| Route guards | `AuthGuard` + `RoleGuard` on all protected routes |
| Backend auth | `get_current_user` dependency on every protected endpoint |
| Admin routes | `require_role("admin")` on all admin endpoints |
| AI report rendering | `react-markdown` + `rehype-sanitize` only, never `dangerouslySetInnerHTML` |
| CSV export | `escapeCsvCell()` helper on all string fields, prefix `=`, `+`, `-`, `@` |
| Secrets | Required env vars, fail on startup if missing, no runtime defaults |
| CORS | Restrict to frontend origin, never `*` in production |
| Rate limiting | Auth endpoints rate-limited via SlowAPI or Redis |
| Password storage | bcrypt via passlib |
| Token strategy | Short-lived access token + secure refresh token rotation |
| OpenSearch | Security plugin enabled in production compose |
| Wazuh | Default credentials changed before any deployment |
| Docker | Separate demo/prod compose profiles |

---

### 14. Performance Plan

| Area | Strategy |
|---|---|
| Alert table | react-window or TanStack Virtual, always |
| Dashboard metrics | `useMemo` for all derived sets/counts |
| Server state | TanStack Query: caching, background refresh, stale-while-revalidate |
| Live alerts | SSE or WebSocket in production, env-gated simulation in demo only |
| Alert search | Server-side filtering + pagination, no client-side full array scan |
| Chart data | Aggregated from backend or OpenSearch, not from full alert sets |
| Report rendering | Async, lazy-rendered, not blocking main layout |
| Image/asset loading | Lazy loading, no unused icons imported globally |

---

### 15. Testing Plan

#### Frontend Testing

| Type | Tool | Priority | What to test |
|---|---|---|---|
| Unit | Vitest | Critical | Pure functions: filters, csv escaping, permissions, severity utils |
| Component | Testing Library | High | ThreatBadge, AlertsTable, AuthGuard, ReportViewer, StatCard |
| Store | Vitest | High | auth store init, markAllRead sync, sessionStore |
| E2E | Playwright | High | Login → Alert → Incident → Report → Logout flow |
| Accessibility | axe-core | Medium | All interactive pages |
| API Mock | MSW | High | All TanStack Query hooks with real response shapes |

#### Backend Testing

| Type | Tool | Priority | What to test |
|---|---|---|---|
| Unit | pytest | Critical | auth logic, permission checks, CSV helper, token validation |
| API | FastAPI TestClient + httpx | Critical | Every route: auth enforcement, RBAC, schema contracts |
| Integration | pytest | High | DB, OpenSearch, Wazuh service adapters |
| Security | Bandit, Semgrep | Critical | Code-level vulnerability scan |

#### Security Scanning
```
npm audit              # JS dependency vulns
pip-audit              # Python dependency vulns
bandit                 # Python static security analysis
semgrep                # Multi-language SAST
trivy                  # Container and filesystem scan
gitleaks               # Secret scanning in git history
```

#### Critical Test Cases

1. Unauthenticated user cannot access `/alerts`, `/incidents`, `/admin`
2. Viewer role cannot reach admin routes in frontend or backend
3. AI report page renders malicious `<script>` tags as plain text
4. CSV export with `=cmd|...` in rule field is safely prefixed
5. `/api/admin/modules` returns 403 for analyst role
6. Token expiry redirects to login without white-screen crash
7. 10,000 alert rows render without layout freeze (virtualization test)
8. `markAllRead` updates all alert statuses to acknowledged, not just count

---

### 16. DevOps and CI/CD Plan

#### Environments
| Environment | Purpose |
|---|---|
| `demo` | Safe local demo with seeded data, mocked AI |
| `dev` | Active development, real backend, fake secrets ok |
| `staging` | Pre-production validation, real config |
| `prod` | Production, hardened, real secrets, monitoring on |

#### GitHub Actions Pipeline
```yaml
jobs:
  lint-and-type-check:    # ESLint, tsc --noEmit, Ruff
  unit-tests:             # Vitest, pytest
  security-scan:          # npm audit, pip-audit, bandit, semgrep, gitleaks
  build:                  # Docker build for frontend + backend
  e2e-tests:              # Playwright on built app
  deploy:                 # Push to target environment
```

#### Monitoring
- `/api/health` — backend liveness
- `/api/system/status` — DB + Redis + OpenSearch + Wazuh connectivity
- Sentry or equivalent for frontend error capture
- Structured JSON backend logs with trace IDs
- Audit log for all admin/auth actions

---

### 17. Documentation Plan

#### Required Docs
```
README.md                   # Real project overview, not AI Studio template
docs/
├── setup/
│   ├── local-demo.md       # How to run demo mode
│   ├── dev-setup.md        # Full dev environment setup
│   └── production.md       # Production deployment guide
├── architecture/
│   ├── overview.md         # Architecture diagram + explanation
│   ├── backend.md          # FastAPI structure and conventions
│   ├── frontend.md         # Feature folder structure guide
│   └── siem.md             # Wazuh + OpenSearch integration
├── api/
│   └── endpoints.md        # API contract summary
├── security/
│   ├── rbac.md             # Roles, permissions, how to configure
│   └── secrets.md          # Environment variables reference
└── testing/
    └── guide.md            # How to run tests, what to write
```

---

### 18. Execution Roadmap

#### Phase 1 — Foundation (Weeks 1–2)
- [ ] Initialize frontend with Vite + shadcn/ui + Radix
- [ ] Configure theme tokens and severity constants
- [ ] Set up route structure with AuthGuard + RoleGuard
- [ ] Build shell: Sidebar, Topbar, Command Palette
- [ ] Initialize FastAPI backend with auth, /me, user model
- [ ] Connect PostgreSQL via SQLAlchemy
- [ ] Remove fake frontend auth store seed
- [ ] Write README and env.example

#### Phase 2 — Core Features (Weeks 3–5)
- [ ] Alerts page: TanStack Query + virtualized table + detail drawer
- [ ] Incidents: create, assign, timeline, close
- [ ] Dashboard: real KPIs from backend
- [ ] Admin: users, modules, integrations (real API-backed)
- [ ] Auth: real login/logout/refresh/me flow
- [ ] Role guards on admin routes front + backend
- [ ] Replace dangerouslySetInnerHTML in reports with react-markdown

#### Phase 3 — SIEM Integration (Weeks 6–8)
- [ ] Deploy Wazuh manager + agents (local lab)
- [ ] Configure OpenSearch index templates + ingest pipelines
- [ ] Connect opensearch_service.py to FastAPI alerts route
- [ ] Expose alert search, filtering, and pagination
- [ ] Configure syslog or agentless sources (lab devices)
- [ ] Show real indexed alerts in the frontend

#### Phase 4 — AI Layer (Weeks 9–10)
- [ ] Build AI service abstraction (Ollama/Groq/Gemini routing)
- [ ] Implement AI chat endpoint + frontend chat UI
- [ ] Implement alert summarize endpoint
- [ ] Implement report generation endpoint
- [ ] Render reports safely in ReportViewer

#### Phase 5 — Hardening and Production Prep (Weeks 11–12)
- [ ] Full security scan (bandit, semgrep, npm audit, gitleaks)
- [ ] Rate limiting on auth endpoints
- [ ] CORS restricted to frontend origin
- [ ] Remove all default secrets
- [ ] Add CI/CD pipeline
- [ ] Load test alert table with 10k rows
- [ ] Accessibility pass with axe
- [ ] Full documentation review

---

## PART 2 — OPTIMIZED ANTIGRAVITY / CLAUDE AI PROMPT

---

```
Act as an elite team of:
- Senior Full-Stack Engineer
- Solution Architect
- Security Engineer
- QA Lead
- DevOps Engineer
- Technical Writer

Your mission is to build MiniSOC — a professional SOC/SIEM-inspired platform
for security teams, labs, and small organizations.

---

PRODUCT VISION

MiniSOC is a web-based security operations platform that provides:
- Real-time alert monitoring and triage
- Incident lifecycle management
- AI-assisted analyst chat and report generation
- Log collection from endpoints, firewalls, and servers
- A professional analyst dashboard
- Admin, user, and role management

---

REQUIRED TECH STACK

Frontend:
- React + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui (open component system built on Radix Primitives)
- Radix Primitives (for accessible, unstyled UI foundations)
- React Router (route-based navigation + auth/role guards)
- Zustand (UI and client state only)
- TanStack Query (all server/API state)
- React Hook Form + Zod (all forms and validation)
- Recharts (charts and data visualization)
- react-window or TanStack Virtual (virtualized alert tables)
- Sonner (toast notifications)
- react-markdown + rehype-sanitize (AI report rendering — NEVER dangerouslySetInnerHTML)

Backend:
- Python + FastAPI
- Pydantic (schemas and validation)
- SQLAlchemy / SQLModel (ORM)
- Alembic (migrations)
- PostgreSQL (application data)
- Redis (cache, background jobs, rate limiting)
- JWT + OAuth2 password flow (auth)
- RBAC with roles: admin, analyst, viewer

Security & Logs:
- Wazuh (endpoint monitoring, agents, agentless, rule-based alerting)
- OpenSearch (log indexing, search, aggregations)
- OpenSearch ingest pipelines (normalization + enrichment)
- Optional: Fluent Bit (application log shipping)

AI Layer:
- FastAPI AI service abstraction
- Providers: Ollama (local), Groq, Gemini
- Routing by task: summary, triage, enrichment, report drafting

---

DESIGN REQUIREMENTS

- Dark mode first, high contrast, dense SOC terminal style
- shadcn/ui components as the base design system
- Radix Primitives for all accessible interactive patterns
- IBM Plex Mono or JetBrains Mono for technical content (IPs, hashes, timestamps)
- Inter for UI text, labels, headings
- Severity colors centralized in a single theme/severity.ts file
- Strong empty, loading, and error states on every page
- Keyboard-accessible interactions throughout
- Virtualized alerts table for large datasets
- Right-side drawer for alert detail
- Command palette (Cmd+K) for navigation

---

SECURITY REQUIREMENTS (NON-NEGOTIABLE)

- Auth store must initialize as logged-out — no seeded admin
- /login + /me endpoints required for real session validation
- AuthGuard and RoleGuard on all protected frontend routes
- Every backend endpoint protected by get_current_user dependency
- Admin routes require require_role("admin") on both frontend and backend
- AI report output rendered with react-markdown + rehype-sanitize only
- CSV export uses escapeCsvCell() on all string fields
- No default secrets in runtime code — fail on missing env vars
- CORS restricted to frontend origin in all non-local environments
- Rate limiting on all auth endpoints
- Passwords hashed with bcrypt (passlib)

---

REQUIRED MODULES

Analyst: Dashboard, Alerts, Incidents, AI Analyst Chat, Reports, Endpoints, Network, Search
Admin: Users, Roles, Modules, Log Sources, Integrations, AI Providers, Audit Logs, System Health

---

BUILD OUTPUTS REQUIRED

1. Complete frontend folder structure (feature-based)
2. Complete FastAPI backend folder structure (layered)
3. Complete infrastructure + SIEM folder structure
4. Full Wazuh + OpenSearch + log collection architecture
5. Core API endpoint design
6. RBAC permission matrix
7. PostgreSQL and OpenSearch data model
8. Ingest pipeline design
9. Testing strategy (unit, component, API, E2E, security)
10. CI/CD pipeline outline
11. Phase-by-phase execution roadmap
12. Security hardening checklist
13. Documentation structure

---

IMPORTANT CONSTRAINTS

- Use FastAPI as the ONLY backend — no Express or Node backend
- Use shadcn/ui for all UI components — do not use MUI, Ant Design, or Chakra
- Use TanStack Query for all server state — do not use Redux for server data
- Use react-markdown + rehype-sanitize for ALL AI output rendering
- Use feature-based folder structure, not page-based
- OpenSearch handles log search — PostgreSQL handles application entities
- Wazuh handles security event collection — not a custom agent system
- Demo mode must be isolated from production logic via env flag

---

OUTPUT STYLE

- Extremely structured and professional
- Implementation-ready, not just advisory
- Code snippets where they clarify patterns
- No generic filler content
- Written for a team ready to build immediately
```

---

## PART 3 — QUICK REFERENCE CARD

### Stack at a Glance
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
| Virtualization | react-window |
| Toasts | Sonner |
| AI rendering | react-markdown + rehype-sanitize |
| Backend | FastAPI |
| Database | PostgreSQL |
| Cache | Redis |
| Auth | JWT + OAuth2 |
| Security monitoring | Wazuh |
| Log indexing | OpenSearch |
| AI providers | Ollama, Groq, Gemini |

### Critical Rules
1. Never seed frontend auth as logged-in
2. Never use `dangerouslySetInnerHTML` for AI output
3. Never put secrets in runtime code
4. Never allow `*` CORS in production
5. Every backend route must verify the token
6. Severity colors in one file only
7. CSV export must escape formula injection
8. Alerts table must be virtualized
9. One backend only: FastAPI
10. Server state belongs in TanStack Query, not Zustand
