# UI Consistency Phase 7

Phase 7 introduces shared layout density contracts first, then applies them across MVP pages.

## Shared Contracts
- Density modes:
  - `compact`: high-information surfaces (alerts/admin tables).
  - `comfortable`: investigation and context-heavy surfaces.
- Shared primitives:
  - `PageHeader` density prop (`compact` or `comfortable`).
  - Unified chip baseline via `status-chip` used by `StatusPill` and `StatusBadge`.
- Shared utility classes:
  - `surface-card`, `surface-card-muted`
  - `status-banner`, `status-banner-success`, `status-banner-warning`
  - `table-shell`, `table-header-row`, `table-body-row`

## Page Rollout
- Dashboard + Alerts:
  - Unified fallback/live status presentation.
  - Removed duplicate fallback warning block in dashboard newest-alerts section.
  - Applied table/surface shared classes to alerts table shell/header.
- Incidents + Users:
  - Standardized chips with `StatusBadge`.
  - Replaced plain empty text blocks with `EmptyState` where appropriate.
  - Users table now uses shared table shell/header/body classes.
- Admin + AI:
  - Admin header stat controls now render through `StatusPill`.
  - AI empty chat panel now uses shared muted surface card styling.

## Non-goals
- No major visual redesign.
- No changes to backend semantics or operator workflow logic.
