# Phase 2 Frontend Query Layer

This phase centralizes React Query keys, introduces shared hooks for common runtime data, and unifies invalidation behavior.

## What Changed
- Added canonical query key registry in `src/lib/queryKeys.ts`.
- Added shared hooks:
  - `useRuntimeStatus`
  - `useUnreadAlerts`
  - `useIntegrationHealth`
  - `useCurrentSession`
- Added canonical AI context query key factory in `queryKeys.ai.context(...)`.
- Added invalidation helpers in `src/lib/queryInvalidation.ts`:
  - `invalidateAlertsState`
  - `invalidateIncidentsState`
  - `invalidateDashboardState`
  - `invalidateRuntimeAdminState`

## Duplication Removed
- Layout unread alerts fetch duplication removed:
  - `TopBar` and `Sidebar` now share `useUnreadAlerts`.
- Runtime status duplication removed:
  - `RuntimeBanner` and `DesktopRuntimePanel` now share `useRuntimeStatus`.
- Admin integration fetch now centralized:
  - `IntegrationControlPlane` now uses `useIntegrationHealth`.

## Unified Invalidation Strategy
- Alerts mutations and realtime events invalidate through shared helpers instead of ad-hoc per-component key lists.
- Incidents and dashboard refresh behavior uses helper-based invalidation.
- Admin/runtime surfaces (desktop config, integrations, users, module health) use one runtime-admin invalidation helper.

## Added Test Coverage
- `src/lib/queryInvalidation.test.ts` validates helper-level invalidation fan-out.
- `src/hooks/useUnreadAlerts.test.tsx` validates shared unread-alert fetch behavior.
- `src/hooks/useRuntimeStatus.test.tsx` validates shared runtime-status fetch behavior.

## Why This Matters
- Query ownership is now explicit and easier to reason about.
- Polling/data behavior is consistent across layout and admin surfaces.
- Reduces risk of stale state and missed refreshes when mutations or realtime events occur.
