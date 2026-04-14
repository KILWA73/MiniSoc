# Integration Control Plane Semantics

This document defines canonical integration state semantics, connection-test behavior, and operator actionability for Phase 5.

## Integration State Taxonomy
- `healthy`: Integration is enabled, configured, and latest connection test succeeded.
- `degraded`: Integration is enabled/configured but latest connection test failed due to connectivity/runtime issues.
- `misconfigured`: Integration is enabled but missing/invalid required configuration or secrets.
- `disabled`: Integration is intentionally disabled by operator action.

## State Transition Rules
- `toggle -> enabled=true` sets integration to `misconfigured` until an explicit connection test validates readiness.
- `toggle -> enabled=false` sets integration to `disabled`.
- `test` on enabled integrations updates:
  - `state`
  - `reason`
  - `last_checked_at`
  - `last_success_at` (only when test succeeds)
- `test` on disabled integration returns `disabled` semantics with no false-positive health transition.

## Connection-Test Contract
- Test endpoints return deterministic payload fields:
  - `id`
  - `state`
  - `reason`
  - `checked_at`
  - `remediation_hint`
- Test behavior by condition:
  - Missing required credentials -> `misconfigured`
  - Auth/connectivity failure -> `degraded`
  - Success -> `healthy`
  - Disabled integration -> `disabled`

## Operator Metadata Contract
Each integration summary must expose:
- `state`
- `reason`
- `last_checked_at`
- `last_success_at`
- `config_owner`
- `secrets_owner`
- `actionability`
- `remediation_hint`
- `supports_test_connection`

## Actionability Values
- `ready`: integration can be tested/used normally.
- `requires_config`: update config/secrets before retrying.
- `attention`: operator should investigate degraded runtime behavior.
- `disabled`: integration is intentionally off.

## Admin Grouping Contract
Control-plane grouping targets:
- `runtime`
- `integrations`
- `ai_providers`
- `threat_intel`
- `notifications`
- `audit` (admin surface level, not an integration category)

When a group has no configured integrations, UI should still present the group label and empty-state guidance.
