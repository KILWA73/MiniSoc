---
name: client-side-data-fetching
description: |
  Implement robust server-state management using TanStack Query (React/Vue).  Trigger when the user asks to "fetch data", "handle API calls", "configure  SWR", or "setup caching and retries" for remote APIs.
---

# Client-Side Data Fetching

## Workflow
1. **Declare the API Boundary:** Separate the pure `fetch`/`axios` call from the React/Vue layer.
2. **Create the Hook:** Wrap the API call in `useQuery` or `useMutation`.
3. **Configure Keys:** Enforce strict query key taxonomies (e.g. `['users', 'list', filters]`).
4. **Resilience:** Scaffold loading/error fallbacks, background syncing, and retries.
5. **Optimistic Updates:** (If Mutation) Automatically update the cache prior to network resolution to make the UI feel instantaneous.

## Rules
Do NOT store API responses in Zustand or `useState`. TanStack Query IS the state manager for remote server data.