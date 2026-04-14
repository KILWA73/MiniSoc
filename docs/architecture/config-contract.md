# Canonical Config Contract (Phase 1)

This document defines one owner per config category for MiniSOC runtime modes.

## Owners
- `electron-secure-config`: Electron-managed desktop config in `userData`.
- `backend-environment`: backend startup environment variables.
- `runtime-integration-db`: persisted integration configuration and encrypted secrets.
- `frontend-ui`: local UI-only preferences/state.

## Contract by Mode

### Desktop Mode
- Bootstrap config owner: `electron-secure-config`.
- Runtime integration config owner: `electron-secure-config`.
- Secrets owner: `electron-secure-config`.
- Backend contract: consume resolved env values injected by Electron.
- DB contract: store integration status telemetry (health/reason/check timestamps), not source-of-truth config for desktop-owned integrations.

### Web Mode
- Bootstrap config owner: `backend-environment`.
- Runtime integration config owner: `runtime-integration-db` (seeded with env defaults).
- Secrets owner: `runtime-integration-db` (encrypted payloads).
- Backend contract: read defaults from settings and overlay persisted DB integration changes.

## Redaction and API Safety
- Raw secrets must never be returned from API responses.
- UI receives `secret_flags` booleans, not secret values.
- Admin/runtime responses include `ownership` metadata so operators can see authoritative source and mode behavior.

## Phase 1 API Contract Fields
- Runtime status includes `ownership`.
- Desktop config response includes `mode` and `ownership`.
- Integration summary includes `config_owner` and `secrets_owner`.
