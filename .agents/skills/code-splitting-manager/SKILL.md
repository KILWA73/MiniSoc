---
name: code-splitting-manager
description: |
  Automate dynamic imports, route-based lazy loading, and vendor chunking to keep  app load times minimal. Trigger with "optimize initial load", "lazy load this",  or when configuring React.lazy / Vite rollups.
---

# Code Splitting & Chunk Management

## Workflow
1. **Route Level Splitting:** Replace static screen imports with `const Home = lazy(() => import('./Home'))`.
2. **Component Level Splitting:** Heavy non-critical UI (modals, massive charts, 3D scenes) must be dynamically imported on interaction.
3. **Suspense Boundaries:** Implement `<Suspense fallback={<Loader />}>` cleanly around split chunks.
4. **Vite/Webpack Vendor Config:** Group heavy node_modules (like `three`, `lodash`) into distinct vendor chunks to leverage long-term browser caching.