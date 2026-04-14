# MiniSOC Control Plane Runtime Guide

## What SOC Managers Can Configure From GUI

The Admin Control Plane now supports GUI-first management for P0 integrations:

- OpenSearch
- Wazuh
- Default AI provider
- Ollama
- Groq
- Gemini

Admin users can:

- enable or disable each integration
- update non-secret settings
- rotate secrets without exposing previous values
- run per-integration connection tests
- view health state (`healthy`, `degraded`, `misconfigured`, `disabled`)
- see last check and last successful check timestamps
- review audit records for integration changes

## Security Model

- Secret values are never returned in integration read APIs.
- API responses expose only `secret_flags` (configured/not configured).
- Web mode stores runtime integration secrets encrypted in database (`runtime_integration_configs.secrets_encrypted`).
- Desktop mode continues using Electron secure config channel and secure storage behavior documented in `docs/security/desktop-security.md`.
- Secret rotation is write-only. Entering a new value replaces the stored secret; old values are never shown.
- Audit entries include changed fields and action outcomes, but never plaintext secrets.

## Desktop vs Web Behavior

### Desktop mode

- Integration credentials for core runtime providers remain managed through secure desktop channel.
- The Control Plane shows status and test/toggle actions.
- For desktop-managed integrations, inline config edits are intentionally blocked in web API layer to prevent bypassing secure desktop ownership.
- Use `Desktop Runtime` panel for desktop secure apply workflow and backend restart.

### Web mode

- Integration settings are persisted server-side in encrypted DB records.
- Changes survive service restart and do not require routine `.env` edits.
- Integration tests run from backend and report explicit reason codes/messages.

## Health and Test Semantics

Health states are standardized:

- `healthy`: configuration is valid and test passed.
- `degraded`: previously configured integration is reachable but failing or unstable.
- `misconfigured`: required fields or credentials are missing/invalid.
- `disabled`: intentionally turned off by admin.

Each test updates:

- current state
- reason message
- `last_checked_at`
- `last_success_at` (on success)

## API Surface (Admin-only)

- `GET /api/admin/integrations`
- `GET /api/admin/integrations/{integration_id}`
- `PUT /api/admin/integrations/{integration_id}`
- `POST /api/admin/integrations/{integration_id}/test`
- `POST /api/admin/integrations/{integration_id}/toggle`

All mutating endpoints require admin role and create audit log records.

## Developer Bootstrap vs Runtime GUI Config

Still bootstrap/developer managed:

- initial platform deployment secrets (`SECRET_KEY`, initial admin bootstrap values)
- database URL and infrastructure wiring
- optional packaging/runtime host-level settings

Manager-facing routine operations now GUI-managed:

- integration endpoints and provider selections
- runtime module enable/disable
- API key/password rotations for supported integrations
- health verification and operational checks

## Current Scope and Limits

- Implemented scope is P0 integrations only in this release.
- P1 (VirusTotal, AbuseIPDB, OTX, email/webhook) is planned next.
- Desktop mode keeps secure ownership split: some edits remain in Desktop Runtime panel by design.
