# Desktop Lifecycle Failure Contracts

This document defines the canonical failure-mode behavior for desktop runtime lifecycle operations.

## Contract Scope
- Backend startup timeout during desktop app boot.
- Backend restart failure during explicit restart or config-save apply flow.
- Secure-storage unavailable behavior for desktop setup and config reads.

## 1) Backend Startup Timeout
### Given
- Desktop app launches and attempts to start embedded backend.
- Health endpoint does not become ready within startup timeout window.

### When
- Health wait loop reaches timeout.

### Then
- Runtime emits deterministic startup error: `DESKTOP_BACKEND_STARTUP_TIMEOUT`.
- Error message includes timeout seconds and remediation guidance.
- App must not report backend as ready.
- Startup failure dialog is shown and app exits, unless startup is in secure-storage-blocked fallback mode.

## 2) Backend Restart Failure
### Given
- Operator triggers restart (`desktop:restart-backend`) or config apply (`desktop:save-config`).
- Stop/start/health sequence fails at any step.

### When
- Restart sequence throws.

### Then
- IPC rejects with deterministic code: `DESKTOP_BACKEND_RESTART_FAILED`.
- Error message includes failed operation context (`save-config` or `restart-backend`) and remediation guidance.
- UI must surface failure clearly and must not show success messaging.

## 3) Secure Storage Unavailable
### Given
- Electron safe storage encryption is unavailable.

### When A (fallback OFF)
- `MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE` is not `1`.

### Then A
- Config/setup reads fail closed with setup status:
  - `available: false`
  - `setup_completed: false`
  - `secrets_protected: false`
  - `insecure_storage_allowed: false`
  - `blocked_reason`: explicit secure-storage unavailable reason
- Setup UI shows blocked runtime state and remediation hint.

### When B (fallback ON for debug only)
- `MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE=1`.

### Then B
- Setup remains available with explicit degraded security semantics:
  - `available: true`
  - `secrets_protected: false`
  - `insecure_storage_allowed: true`
- UI presents non-production warning for plaintext fallback mode.

## Operator Remediation Baseline
- Startup timeout: verify backend process launch prerequisites and local port/path availability, then retry.
- Restart failure: inspect backend log path and correct invalid config/runtime dependency failures before retry.
- Secure storage unavailable: enable OS secure credential store; only use plaintext fallback for local debug sessions.
