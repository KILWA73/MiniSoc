# Degraded and Fallback Semantics

This document defines how MiniSOC signals runtime health in operator-facing surfaces.

## Runtime Health Taxonomy
- `healthy`: primary alert source is live and serving telemetry.
- `fallback`: primary source is unavailable; fallback alert feed is active.
- `degraded`: runtime has service issues but not explicitly categorized as fallback/misconfigured/disabled.
- `misconfigured`: required integration settings or secrets are missing/invalid.
- `disabled`: integration is intentionally disabled.

## API Contract Signals
Runtime status payload (`/api/runtime/status`) includes:
- `runtime_health`
- `fallback_active`
- `fallback_reason`
- `primary_remediation_hint`
- per-service `remediation_hint`

## UI Signaling Rules
- Runtime banner appears for non-healthy runtime states and shows:
  - explicit health label
  - fallback reason
  - remediation hint
- Dashboard shows explicit data-origin state:
  - `Live telemetry` when healthy
  - `Fallback data` when fallback is active
- Alerts queue shows explicit feed status and remediation guidance when fallback is active.

## Operator Action Path
When fallback/degraded/misconfigured states are shown, operators should go to:
- `Admin > Runtime`
- `Admin > Integration Control Plane`

Run integration connection tests after any config correction to confirm recovery.
