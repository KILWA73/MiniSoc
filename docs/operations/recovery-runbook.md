# Desktop Recovery Runbook

This runbook defines operator recovery steps for deterministic desktop failure codes and degraded startup states.

## Scope
- Desktop startup timeout or early backend exit.
- Backend restart failure during save/apply.
- Secure storage unavailable / setup blocked state.

## 1) Startup Timeout
### Signal
- Failure code: `DESKTOP_BACKEND_STARTUP_TIMEOUT`
- Typical message includes: backend did not become healthy and recommends checking `backend.log`.

### Operator Steps
1. Open the backend log path from Desktop Runtime panel (or userData `backend.log`).
2. Check for port conflicts, missing runtime dependencies, or invalid integration host values.
3. Correct configuration and relaunch MiniSOC.
4. Re-run connection tests in Admin > Runtime after startup succeeds.

## 2) Restart Failure During Save/Apply
### Signal
- Failure code: `DESKTOP_BACKEND_RESTART_FAILED`
- Message identifies operation context (`save-config` or `restart-backend`).

### Operator Steps
1. Capture the full error text and operation context.
2. Inspect `backend.log` for configuration and dependency errors.
3. Revert recent config changes if required, then retry restart/apply.
4. Confirm runtime health transitions back to `healthy`.

## 3) Secure Storage Blocked
### Signal
- Setup status reports `available: false`, with `blocked_reason` referencing secure storage.

### Operator Steps
1. Enable OS secret storage support and relaunch desktop app.
2. Use `MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE=1` only for local debugging, never for distribution.
3. Complete setup again and verify `secrets_protected` in setup/runtime views.

## Validation Traceability
- `electron/backend-lifecycle.test.cjs`
  - startup timeout and restart-failure deterministic codes/messages.
- `electron/desktop-config.failure-contract.test.cjs`
  - secure-storage fail-closed vs debug fallback behavior.
- `electron/desktop-smoke-contract.test.cjs`
  - smoke payload includes recovery metadata contract.
