# MiniSOC Remediation Plan

Audit date: 2026-04-12  
Source report: `docs/audits/PROJECT_FULL_AUDIT_REPORT.md`

This plan prioritizes the fixes required to move MiniSOC from strong local MVP toward production-hardened desktop/web release readiness.

## P0 Critical

| Issue | Why it matters | Affected area | Recommended fix | Difficulty | Dependency/order notes |
| --- | --- | --- | --- | --- | --- |
| WebSocket bearer tokens are sent in query strings and logged | Playwright server output showed full JWTs in `/api/ws/stream?token=...` access logs. Log readers can replay tokens until expiry. | `src/lib/runtime.ts`, `src/hooks/useRealtimeSync.ts`, `backend/app/main.py` | Replace query-token auth with a one-time socket ticket endpoint or a WebSocket subprotocol/cookie strategy. Redact query strings from access logs or disable access logs for the socket route. | Medium | Do first because it is the clearest observed credential exposure. Add regression test that logs never contain bearer tokens. |
| Add SSRF guardrails for configurable outbound service URLs | Admin-configured Ollama, Wazuh, and OpenSearch endpoints make backend-origin requests. A compromised admin session or malicious config can probe internal services. | `backend/app/services/ai_service.py`, `backend/app/services/wazuh_service.py`, `backend/app/services/opensearch_service.py`, `electron/desktop-config.cjs`, `backend/app/schemas/runtime.py` | Add URL validation beyond scheme: block metadata/link-local ranges, optionally block private ranges in web production, disable redirects, and maintain an allowlist/profile override for trusted local desktop mode. | Medium | Implement before expanding settings/AI features. Add tests for `169.254.169.254`, localhost/internal host behavior per mode. |
| Fail closed when Electron secure storage is unavailable | `ensureDesktopConfig` can serialize with `allowDiscardSecrets: true`, which can persist empty secrets if `safeStorage` is unavailable and insecure fallback is not enabled. | `electron/desktop-config.cjs`, `src/pages/DesktopSetupPage.tsx`, `docs/security/desktop-security.md` | Make required secret persistence fail closed. Keep setup blocked unless `safeStorage` works or explicit debug flag is enabled. Do not write empty required secrets as normal config. | Medium | Add Electron config unit tests with mocked `safeStorage.isEncryptionAvailable() === false`. |
| Resolve npm audit moderate advisories | `npm audit --audit-level=moderate` fails on `vite`/`esbuild` dev-server advisory. | `package.json`, `package-lock.json`, Vite tooling | Plan and test a safe Vite/esbuild upgrade path. Do not blindly run `npm audit fix --force` without confirming React/Tailwind/Vitest/Electron compatibility. | Medium | Run full validation after upgrade: typecheck, lint, tests, build, E2E, desktop build. |

## P1 High

| Issue | Why it matters | Affected area | Recommended fix | Difficulty | Dependency/order notes |
| --- | --- | --- | --- | --- | --- |
| Token lifecycle is MVP-level | Seven-day bearer JWTs in `sessionStorage` have no server-side invalidation. | `backend/app/core/config.py`, `backend/app/core/security.py`, `backend/app/api/routes/auth.py`, `src/store/useAuthStore.ts`, `src/services/api.ts` | Shorten access-token lifetime, add refresh/revocation strategy, or implement mode-specific secure storage. At minimum add server-side logout/revocation for high-risk contexts. | Medium/High | Do after WebSocket token fix so both REST and socket auth share the new lifecycle model. |
| Restrict Electron external URL handling | `shell.openExternal(url)` opens arbitrary protocols from renderer-initiated windows. | `electron/main.cjs` | Parse URL and allow only `https:` and expected domains such as MITRE links. Deny or prompt for unknown protocols. | Low | Add a small unit/pure helper test if URL allowlist logic is extracted. |
| Add last-admin/self-lockout protection | An admin can deactivate or demote themselves or the last active admin, causing avoidable lockout. | `backend/app/services/admin_service.py`, `backend/app/repositories/users.py`, `src/pages/mvp/UsersPage.tsx` | Before applying role/status changes, check whether target user is current actor or last active admin. Return 409/422 with a clear message. | Low/Medium | Add backend tests for self-deactivation, self-demotion, and last-active-admin deactivation. |
| Add production runtime profile controls | Local defaults allow `null` CORS, fallback alerts, and weak TLS convenience settings. | `backend/app/core/config.py`, `backend/app/main.py`, `electron/desktop-config.cjs`, docs | Add explicit `ENVIRONMENT=production` behavior: reject `null` CORS in web mode, require TLS verification for external SIEM URLs unless overridden, and require explicit fallback-alert opt-in. | Medium | Do after SSRF work so URL/profile rules are coherent. |
| Harden AI endpoint access and costs | Any authenticated user can call AI endpoints; prompts are unbounded. | `backend/app/api/routes/ai.py`, `backend/app/schemas/ai.py`, `backend/app/services/ai_service.py` | Require `admin`/`analyst` for AI analysis or add AI-specific rate limits/quotas. Add prompt/system prompt length limits and model enum validation. | Low/Medium | Pair with UI error handling for viewers. |
| Improve audit and AI data privacy | Incident note excerpts and AI prompts/responses are persisted without retention/redaction controls. | `backend/app/services/incident_service.py`, `backend/app/services/ai_service.py`, `backend/app/models/ai_conversation.py`, `backend/app/models/audit_log.py` | Add redaction helpers, retention policy, and a config switch for storing full AI exchanges. Avoid storing note body fragments in audit details unless explicitly enabled. | Medium | Add tests for redaction and expected audit detail shapes. |
| Validate packaged executable launch | `npm run desktop:build` passed, but the packaged `MiniSOC.exe` was not launched interactively in this audit. | `electron/main.cjs`, `release/win-unpacked`, packaging scripts | Add a smoke script or manual QA checklist that launches the unpacked executable, waits for health/login/setup screen, and checks backend log creation. | Medium | Run after P0 secure-storage fix to test first-run behavior accurately. |

## P2 Medium

| Issue | Why it matters | Affected area | Recommended fix | Difficulty | Dependency/order notes |
| --- | --- | --- | --- | --- | --- |
| Wazuh integration remains telemetry-only | Product claims must remain narrow; users may expect full Wazuh event ingestion. | `backend/app/services/wazuh_service.py`, README, admin UI | Keep docs/UI explicit that Wazuh is manager/agent telemetry only, or implement a real ingestion path through Wazuh/OpenSearch contracts. | Medium/High | If expanding ingestion, define schemas and tests before coding. |
| OpenSearch alert normalization is basic | Unexpected external severity/status fields can drift into local DB and break response validation or UI assumptions. | `backend/app/services/opensearch_service.py`, `backend/app/repositories/alerts.py`, `backend/app/schemas/alert.py` | Normalize severity/status against shared enums and store unknowns as safe fallback values with original raw metadata preserved separately. | Medium | Add service tests with malformed/unknown OpenSearch payloads. |
| Add WebSocket reconnect/backoff and event tests | Realtime invalidation is basic and in-memory only. | `src/hooks/useRealtimeSync.ts`, `backend/app/core/events.py`, `backend/app/main.py` | Add exponential reconnect/backoff, heartbeat failure handling, and tests for query invalidation on socket messages. | Medium | Do after WebSocket auth redesign. |
| Add installer/code-signing release path | `desktop:build` verifies unpacked output but does not cover installer, signing, or update trust. | `package.json`, release workflow, docs | Run and document `npm run desktop:dist`, add signing config placeholders, and define release artifact checksums. | Medium | Requires certificate/signing decisions outside pure code. |
| Add Python dependency vulnerability audit | Bandit passed, but `pip-audit` was unavailable locally. | `backend/requirements.txt`, CI | Add `pip-audit` or equivalent to CI and document expected exceptions if any. | Low | Avoid changing runtime dependencies until audit tooling is in CI. |
| Replace remaining mock-era source comments/data usage | Historical `MiniGuard` and mock data remain in active-adjacent code. | `src/data/mockData.ts`, `src/store/useSOCStore.ts`, `src/legacy/*` | Move quick prompt presets into a non-mock `src/config/quickActions.ts`, remove stale comments, and keep `src/legacy` clearly archived. | Low | Low risk, good cleanup after security work. |
| Strengthen schema validation | Incident and AI payloads have unconstrained strings. | `backend/app/schemas/ai.py`, `backend/app/schemas/incident.py`, `backend/app/schemas/alert.py` | Add min/max string constraints and `Field(default_factory=list)` for list defaults. | Low | Add backend validation tests. |

## P3 Polish

| Issue | Why it matters | Affected area | Recommended fix | Difficulty | Dependency/order notes |
| --- | --- | --- | --- | --- | --- |
| Bundle warnings and large chunks | Build passes but dashboard and main chunks are relatively large; Vite emits deprecated option warnings during tests. | `vite.config.ts`, React lazy routes, dependencies | Revisit chart/vendor chunk splitting and Vite upgrade compatibility. | Low/Medium | Could be combined with npm audit remediation. |
| Desktop shutdown is not awaited | `before-quit` calls `void stopBackend()`, which may race process termination. | `electron/main.cjs` | Consider `will-quit` coordination or explicit async shutdown lifecycle. | Low | Test carefully on Windows to avoid hanging quit. |
| Audit logs are admin-only but not searchable/exportable | Admin can view logs, but operational search/export is basic. | `src/pages/mvp/AdminPage.tsx`, `backend/app/repositories/audit_logs.py` | Add filters, pagination, export, and retention display. | Medium | Do after redaction/retention policy. |
| CI does not build desktop runtime | Current GitHub Actions runs backend/frontend tests/build and Bandit, but not Electron packaging. | `.github/workflows/main.yml` | Add Windows job for `npm run test:electron-config` and `npm run desktop:build` or a lighter smoke build. | Medium | Requires CI runtime time/budget acceptance. |
| Better release troubleshooting docs | Current docs are strong but could surface token logging, code signing, dependency audit, and packaged smoke-test boundaries more explicitly. | `README.md`, `docs/security/desktop-security.md` | Add "Production readiness checklist" and "Known security boundaries" sections. | Low | Update after P0/P1 decisions so docs stay truthful. |

## Suggested Order Of Work

1. Fix WebSocket token leakage and log redaction.
2. Add SSRF guardrails and production URL/TLS profiles.
3. Fix Electron secure-storage fail-closed behavior.
4. Resolve Vite/esbuild audit path safely.
5. Strengthen token lifecycle and AI/admin authorization.
6. Add last-admin/self-lockout and schema validation tests.
7. Add packaged app launch smoke test and release signing plan.
8. Clean mock-era residue and improve docs.

## Acceptance Criteria For "Production-Hardened"

- No bearer tokens are visible in URLs, logs, or generated traces.
- `npm audit --audit-level=moderate` passes or documented exceptions are accepted in CI.
- Backend URL settings have SSRF guardrails appropriate to web and desktop modes.
- Secure desktop setup cannot silently discard required secrets.
- Production profile rejects unsafe defaults unless explicitly overridden.
- Packaged app launch is smoke-tested from built artifacts.
- Admin cannot remove the last active admin or lock themselves out accidentally.
- AI prompts and audit details have size, redaction, and retention controls.
