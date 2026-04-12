---
name: component-memoizer
description: |
  Strategically implements memoization (useMemo, useCallback, React.memo) to  prevent expensive cascading re-renders. Trigger with "fix laggy typing", "stop  these re-renders", or "optimize this data table component".
---

> Load "references/react-reconciliation-rules.md" before proceeding.



# Component Memoization Engine

## Workflow
1. **Identify the Bottleneck:** Analyze code to find where referential equality is breaking (e.g. inline objects `{ style: { color: red } }` or inline functions).
2. **Apply `useMemo`:** Wrap computationally expensive calculations.
3. **Apply `useCallback`:** Wrap functions passed down to deep child components.
4. **Apply `React.memo`:** Wrap heavy pure child components to halt the render cascade.

## Constraints
Do NOT throw `useMemo` on everything. Explain the calculation of memory overhead vs render time savings before applying.