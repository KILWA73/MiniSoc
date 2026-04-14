# Phase 8 Test Contracts

This document defines contract-first test expectations for migration safety, concurrent admin updates, and degraded/fallback UX semantics.

## 1) Migration Smoke Contract
### Given
- A fresh disposable SQLite database.

### When
- Alembic upgrades are applied to `head`.

### Then
- Migration command succeeds deterministically.
- Core security/runtime tables exist after upgrade.
- Backend test workflow fails fast if migration chain is broken.

## 2) Concurrent Admin Config Contract
### Given
- Multiple admin operations run close together on shared configuration/state.

### When
- Integration config partial updates execute concurrently.
- Integration test and integration disable actions overlap.
- Admin role/status updates overlap.

### Then
- Partial updates preserve unrelated config fields.
- Disabled integration state wins over stale test result writes.
- At least one active admin remains after any update sequence.
- Failures surface as deterministic HTTP/application errors, not silent corruption.

## 3) Degraded/Fallback UX Contract
### Given
- Runtime status reports health states (`healthy`, `fallback`, `degraded`, `misconfigured`, `disabled`).

### When
- Shared status components and pages render runtime state.

### Then
- `RuntimeBanner` renders fallback/degraded semantics with reason + remediation.
- `Dashboard` and `Alerts` show explicit fallback labels and remediation hints.
- Shared UI primitives (`PageHeader`, `StatusPill`, `StatusBadge`) preserve density/status class contracts across pages.
