---
name: state-management-flow
description: |
  Use this skill to implement centralized data orchestration using Zustand or  Redux. Trigger when the user asks to "manage state", "fix prop drilling",  "setup a store", or when building complex nested UI that shares data laterally.
---

> Load "references/zustand-redux-patterns.md" before proceeding.



# State Management Flow

## Workflow
1. **Analyze State Requirements:** Determine if the state is UI-specific (modals, active tabs) or domain-specific (user object, cart items).
2. **Select Tool:** Use Zustand for lightweight atomic updates, or Redux Toolkit for complex enterprise event sourcing.
3. **Scaffold the Store:** Create a dedicated `/store` directory.
4. **Implement Slices/Stores:** Separate state into logical domains instead of one massive monolith.
5. **Selector Optimization:** Always export strongly-typed, memoized selectors (e.g. `useBoundStore((state) => state.val)`) to prevent unintended re-renders.

## Output Format
Always output the complete store definition file, and a second file demonstrating how to cleanly consume the store via selectors in a component.