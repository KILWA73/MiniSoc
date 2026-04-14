# MiniSOC Next Hardening Plan

This document outlines the priority next actions required to elevate MiniSOC from a Release Candidate (RC) to full Production Readiness. 

---

## P0: Critical

### 1. Introduce `npm audit` to GitHub Actions
**Issue**: Frontend and Desktop dependencies are not proactively gated against known vulnerabilities during continuous integration.
**Why it matters**: Zero-day library attacks in Electron apps present serious supply-chain risks. Overlooking frontend vulnerabilities degrades the security maturity.
**Affected Area**: `.github/workflows/main.yml`, `package.json`
**Suggested Fix**: Update `main.yml` to run `npm audit --audit-level=high` before executing tests or builds. Fix any lingering dependency flaws.
**Difficulty**: Low
**Dependency/Order**: 1

### 2. Procure & Integrate Code-Signing Certificate
**Issue**: Windows desktop builds set `signAndEditExecutable: false`. 
**Why it matters**: Modern SOC operator endpoints will block unsigned executables via AppLocker, SmartScreen, or generic EDR heuristics. This blocks enterprise adoption.
**Affected Area**: `package.json` build definition, CI Build Process.
**Suggested Fix**: Procure a Windows Authenticode (EV or standard) code signing certificate, install via environment variables in the CI builder, and enforce `signAndEditExecutable: true`.
**Difficulty**: High (Organizational blocking)
**Dependency/Order**: 2

---

## P1: High

### 3. Wazuh Live Alert Ingestion
**Issue**: Wazuh integrations are restricted purely to manager status metrics and telemetry reporting.
**Why it matters**: SIEM analysts require direct threat visibility. Relying strictly on OpenSearch limits utility for organizations directly hitting Wazuh's REST API.
**Affected Area**: `backend/app/services/wazuh_service.py`, `backend/app/services/alert_service.py`.
**Suggested Fix**: Extend `wazuh_service.py` to retrieve active alerts from Wazuh nodes, normalize them utilizing the existing framework, and merge them with OpenSearch outputs or act as a primary fallback.
**Difficulty**: Medium
**Dependency/Order**: 3

### 4. Continuous Playwright E2E Integration in CI
**Issue**: `npm run test:e2e` exists locally but is ignored in the cloud pipeline.
**Why it matters**: Core regressions affecting the dual-mode launch environment can slip by without full integration testing on PRs.
**Affected Area**: `.github/workflows/main.yml`.
**Suggested Fix**: Orchestrate an action that runs the backend natively or under docker, awaits the health check, and invokes the playwright test runner.
**Difficulty**: Medium
**Dependency/Order**: 4

---

## P2: Medium

### 5. Automated Desktop Updates
**Issue**: The bundled Electron application lacks mechanics to patch itself.
**Why it matters**: Users will fall behind on critical security and feature upgrades rapidly, creating a shattered version ecosystem.
**Affected Area**: `electron/main.cjs`.
**Suggested Fix**: Utilize `electron-updater`, integrate `autoUpdater.checkForUpdatesAndNotify()`, and establish release nodes on GitHub to handle automatic delta updates.
**Difficulty**: Medium
**Dependency/Order**: 5

### 6. Config Map Scaling for Active Websockets
**Issue**: Websocket implementations might not drop connections aggressively enough under extreme load, or may memory leak if backend queues overwhelm.
**Why it matters**: Can crash the service in Production Web modes with numerous users.
**Affected Area**: `backend/app/main.py`, `backend/app/core/events.py`.
**Suggested Fix**: Add backend logic to cull stale sub-protocols over a prolonged lack of broadcast pings, and enforce upper bounds on maximum concurrent connections.
**Difficulty**: Low
**Dependency/Order**: 6

---

## P3: Polish

### 7. Expand Role-Based Access Control Granularity
**Issue**: Simple "admin" vs "viewer" restrictions are hard-coded in most services.
**Why it matters**: Larger organizations have tiers of operators (L1 vs L2) needing diverse resolution limits.
**Affected Area**: `backend/app/api/routes`, `backend/app/models/role.py`.
**Suggested Fix**: Implement explicit scope flags (e.g. `alerts:write`, `system:config`) inside tokens, dynamically generated off database-extended roles.
**Difficulty**: Medium
**Dependency/Order**: 7

### 8. Enhanced Analytics Dashboards
**Issue**: Dashboard summaries are rudimentary or static.
**Why it matters**: Lacks operator "Wow" factor and deep trend visibility over time.
**Affected Area**: `src/features/dashboard/`, `backend/app/services/dashboard_service.py`.
**Suggested Fix**: Inject charting capability mapped dynamically across the last week of ingested Incident metadata and Mitre tactic correlations.
**Difficulty**: Medium
**Dependency/Order**: 8
