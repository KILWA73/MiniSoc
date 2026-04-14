# Phase 0 Baseline Lock

Reference source of truth: `docs/PROJECT_ENGINEERING_REPORT.md`.

## Environment
- Date: 2026-04-14
- Platform: Windows desktop workflow
- Goal: lock reproducible baseline before Phase 1 config architecture changes

## Validation Suite (Phase 0 Gate)
- `npm run lint`: PASS with 1 existing warning in `src/components/admin/IntegrationControlPlane.tsx`.
- `npm run typecheck`: PASS.
- `npm run test`: PASS (10 files, 33 tests).
- `npm run test:backend`: PASS (36 tests) after fixing stale test patch target in `backend/tests/test_workflow_api.py`.
- `npm run build`: PASS.
- `npm run desktop:smoke`: PASS.

## Baseline Findings
- The repository starts from a mostly healthy MVP baseline.
- One stale backend test patch target blocked the first baseline run and was corrected so the baseline gate is now reproducible end-to-end.
- Remaining lint warning is existing and non-blocking (React hook dependency warning in integration panel).

## Evidence Checklist
- Dashboard screenshot: pending manual capture.
- Alerts screenshot: pending manual capture.
- Incidents screenshot: pending manual capture.
- Admin screenshot: pending manual capture.
- Desktop setup screenshot: pending manual capture.

## Phase 0 Exit Criteria Status
- Reproducibility command set executed: complete.
- Engineering report present and referenced: complete.
- Baseline checkpoint note created: complete.
