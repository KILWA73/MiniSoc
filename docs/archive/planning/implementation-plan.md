Here’s a clean **Markdown plan** you can paste into **Google Antigravity** or  **Claude AI** .

```markdown
# MiniSOC — Full Execution Plan for Google Antigravity / Claude AI

## Role

Act as an elite:

- Senior Software Engineer
- Solution Architect
- QA Engineer
- Security Auditor
- Performance Engineer
- Technical Lead
- Refactoring Expert
- DevOps Reviewer
- Technical Writer

Your mission is to transform MiniSOC from a strong **PFE/demo-ready frontend shell** into a more **complete, secure, maintainable, testable, and production-oriented platform**.

---

## Project Context

MiniSOC is a SOC/SIEM-inspired platform designed for:

- alert monitoring
- incident triage
- AI-assisted security analysis
- report generation
- analyst dashboards
- admin/config management
- live alert handling
- future integration with SIEM tools such as Wazuh/OpenSearch

### Current Observed Reality

The project already has strong foundations:

- React + TypeScript frontend
- Zustand state management
- route-based navigation
- alert detail panel extraction
- severity color centralization
- virtualization for dense alert tables
- improved live alert hook cleanup
- attractive and coherent "classified terminal" UI

However, the system still has serious gaps preventing production readiness:

- frontend auth is bypassed by default
- admin route is not fully role-protected
- unsafe HTML rendering in AI reports
- backend auth/RBAC is not fully enforced
- demo credentials and default secrets exist
- backend architecture is duplicated between Express and FastAPI
- heavy reliance on mock/in-memory data
- package/dependency reproducibility is incomplete
- docs do not match the actual system
- tests are too limited

---

## Main Goal

Produce a **complete professional execution plan** and use it to:

1. deeply analyze the project,
2. identify blockers and weaknesses,
3. propose and apply concrete fixes,
4. refactor weak architecture,
5. improve security,
6. improve performance,
7. improve maintainability,
8. improve testability,
9. improve deployment readiness,
10. define a realistic roadmap from demo/PFE to internal MVP to production-grade foundation.

---

## Core Instructions

Do **not** give a shallow summary.

Do **not** repeat the audit without transformation.

Do **not** give generic advice.

You must convert the current audit into a true **engineering action plan**, including:

- architecture decisions
- refactor strategy
- file-by-file improvement plan
- security hardening tasks
- testing strategy
- implementation roadmap
- priority backlog
- code patterns/snippets where useful
- clear final recommendations

Stay grounded in the project context and prior findings.

When information is missing, make **careful, explicit assumptions**.

---

## Primary Findings to Use as Source of Truth

### Critical Problems

- Frontend auth store starts in authenticated admin mode
- Admin route is not fully protected by role restrictions
- AI reports page uses unsafe `dangerouslySetInnerHTML`
- Backend protected endpoints are not consistently enforcing authentication/authorization
- Demo credentials and default secrets exist in runtime code
- Two backend directions exist at once: Express and FastAPI
- Mock data is still acting as a major source of truth

### Major Problems

- Frontend and backend contracts are not fully stabilized
- Package manifest/dependency state is incomplete or inconsistent
- CORS/security config is too open for real deployment
- CSV export still needs full spreadsheet-safe sanitization
- Some pages still behave like demo shells rather than real product surfaces

### Positive Foundations

- React Router integration is now present
- Alert detail panel was extracted properly
- Alert table virtualization exists
- Severity theme constants are centralized
- Live alert hook cleanup is better
- Frontend structure is modular and visually cohesive

---

## What You Must Produce

## 1. Executive Upgrade Summary

Write a sharp, high-level summary that explains:

- what MiniSOC is today
- what it already does well
- what blocks production readiness
- what must happen next
- whether the current version is:
  - PFE-ready
  - MVP-ready
  - production-ready

---

## 2. Project Understanding

Reconstruct the project clearly:

- product purpose
- target users
- core modules
- business flows
- technical stack
- frontend/backend boundaries
- current maturity level
- major assumptions
- missing architecture decisions

---

## 3. Architecture Decision Plan

Define the target architecture.

### Required decisions

#### Backend choice
Choose **one** backend as the official direction.

Preferred recommendation:
- **FastAPI** as the single backend

Explain:
- why FastAPI is the better fit
- what should be removed or deprecated
- how to migrate away from the duplicate backend path

#### Data architecture
Define a clean split such as:

- **OpenSearch** for logs, alerts, search-heavy event data
- **PostgreSQL** for users, incidents, settings, quick actions, audit logs
- no runtime in-memory state for anything critical
- no SQLite unless strictly demo-only and isolated

#### Frontend architecture
Propose a more stable domain structure, for example:

```txt
src/
  app/
  routes/
  features/
    alerts/
    incidents/
    reports/
    auth/
    admin/
    dashboard/
  components/
  services/
  store/
  hooks/
  theme/
  types/
  utils/
  lib/
  tests/
```

Explain why this structure is better.

---

## 4. File-by-File Refactor Plan

Create a practical refactor plan.

For each important file or module, specify:

* current responsibility
* problem(s)
* why it needs change
* exact refactor action
* whether to keep, split, replace, or remove it

### Must include at least:

* `src/store/useAuthStore.ts`
* `src/routes/AppRouter.tsx`
* `src/routes/AuthGuard.tsx`
* `src/pages/AIReportsPage.tsx`
* `src/hooks/useLiveAlerts.ts`
* `src/store/useSOCStore.ts`
* `src/features/alerts/components/AlertsTable.tsx`
* any backend auth layer files
* backend API entrypoint(s)
* environment/config files
* README / setup docs

---

## 5. Security Hardening Plan

Produce a full hardening plan.

### Must address:

* frontend auth initialization
* route guarding
* backend token verification
* RBAC enforcement
* admin endpoint protection
* AI/Markdown/XSS safety
* secret management
* environment validation
* CORS restrictions
* CSV formula injection prevention
* demo credentials removal
* safe defaults for local/demo/prod separation

For each item provide:

* risk
* impact
* exact fix
* implementation note
* verification method

---

## 6. Performance and Scalability Plan

Create a real optimization plan.

### Must address:

* virtualization preservation
* dashboard derived computations
* server-state management separation
* real-time stream strategy
* pagination / filtering / search strategy
* incident/report rendering efficiency
* memory growth control
* alert ingestion scaling
* large-table UI behavior

Preferred direction:

* keep `react-window`
* add **TanStack Query** for server state
* use **SSE or WebSocket** for real live alerts
* keep Zustand focused on client/UI state only

---

## 7. Testing Strategy

Create a full professional testing plan.

For each category include:

* objective
* what to test
* example cases
* expected result
* recommended tool(s)
* priority
* risk level

### Required categories

* unit testing
* component testing
* store/state testing
* API testing
* auth/RBAC testing
* integration testing
* end-to-end testing
* security testing
* accessibility testing
* performance/load testing
* error-handling testing
* regression testing

### Preferred tools

Frontend:

* Vitest
* Testing Library
* Playwright
* MSW
* axe

Backend:

* pytest
* httpx / TestClient
* schema validation
* security scanning tools

Security/quality:

* Semgrep
* Bandit
* pip-audit
* npm audit
* Trivy
* secret scanning

---

## 8. Priority Backlog

Turn all improvements into a clean execution backlog.

Use these buckets:

### 🔴 Must Fix Before Internal MVP / Real Use

Examples:

* remove seeded admin auth
* enforce backend auth
* protect admin routes
* replace unsafe report rendering
* remove default secrets
* choose one backend
* make dependencies reproducible

### 🟠 High-Value Improvements

Examples:

* replace mock server-state with API calls
* add `/me` auth/session validation
* standardize API contracts
* improve error/loading states
* fix CSV export sanitization
* add CI and scans

### 🟡 Polish Improvements

Examples:

* semantic buttons and keyboard support
* loading skeletons
* richer empty states
* better dashboard selectors
* more a11y labels

### 🔵 Future Upgrades

Examples:

* MFA / SSO
* audit trail
* analyst assignment workflow
* playbook automation
* multi-tenant support
* SIEM connector health pages

For every task include:

* title
* goal
* affected files/modules
* priority
* effort estimate
* acceptance criteria

---

## 9. Implementation Guidance

Where a direct fix is obvious, provide implementation-ready patterns.

### Include examples for:

* secure auth store initialization
* admin-only route enforcement
* replacing `dangerouslySetInnerHTML`
* secure markdown rendering
* backend auth dependency/middleware
* role check middleware
* safe CSV export helper
* TanStack Query integration pattern
* `/login` + `/me` auth flow
* environment validation strategy
* demo mode isolation strategy

Do not be vague.
Provide code snippets or pseudocode where it helps.

---

## 10. Documentation Upgrade Plan

Create a documentation recovery plan.

### Must include:

* new README structure
* setup guide
* environment variable guide
* local demo mode guide
* production mode warnings
* architecture overview
* API contract summary
* auth/RBAC explanation
* testing guide
* deployment notes
* known limitations

---

## 11. Delivery Roadmap

Create a realistic phased roadmap.

### Phase 1 — Immediate Hardening

Focus on:

* auth fixes
* report rendering safety
* backend decision
* docs alignment
* dependency alignment

### Phase 2 — MVP Integration

Focus on:

* real backend wiring
* auth/session flow
* persistence for incidents/admin/settings
* API contract stabilization

### Phase 3 — Stabilization

Focus on:

* tests
* CI/CD
* security scanning
* observability
* real error handling

### Phase 4 — Advanced Evolution

Focus on:

* real SIEM integration
* richer incident workflows
* audit logs
* performance scaling
* advanced enterprise security

For each phase include:

* objectives
* tasks
* expected outcome
* blockers/risk

---

## 12. Final Verdict Format

End with a blunt professional conclusion:

* what the project is already strong at
* what still blocks trust
* what is required for internal MVP
* what is required for production
* final readiness rating

Use this style:

* ✅ Ready for PFE / Demo
* ⚠️ Needs focused hardening for MVP
* 🚫 Not ready for production yet

---

## Output Requirements

The output must be:

* structured
* practical
* professional
* specific
* implementation-oriented
* grounded in the known project state
* useful for real execution

Use clear Markdown headings and subheadings.

Do not produce fluff.

Do not repeat the same point without adding value.

Do not act like a generic consultant.

Act like a real senior engineer preparing a serious project modernization plan.

---

## Extra Instruction for Google Antigravity

When generating solutions for Antigravity:

* prefer implementation planning
* propose concrete file structure and component structure
* suggest code-level refactors
* focus on architecture evolution and patch-ready outputs
* generate actionable engineering tasks, not only analysis

---

## Extra Instruction for Claude AI

When generating solutions for Claude:

* think deeply before writing
* preserve structure and reasoning quality
* produce a highly polished technical audit + transformation plan
* expand weak areas into concrete engineering recommendations
* make the result suitable for inclusion in technical documentation or a PFE report

---

## Final Task

Now analyze MiniSOC deeply using all the context above and produce a **complete professional Markdown execution plan** that upgrades the project from a strong demo shell into a more secure, complete, maintainable, testable, and production-oriented system.

```

If you want, I can also make this into:
- a **shorter Antigravity-optimized version**
- a **Claude Opus deep-analysis version**
- or a **real `.md` file format with cleaner sections ready to save**
```
