---
name: boilerplate-architect
description: |
  Standardizes directory structures, linting configurations, and base config files  across all team projects. Trigger with "start a new project", "scaffold the repo",  or "set up linting and typescript".
---

# Boilerplate Architect

## Workflow

1. **Detect Context**: React, Vue, Node API, Python Backend?
2. **Inject Standards**: Copy the universal assets (`base.tsconfig.json` -> `tsconfig.json`) instead of generating from scratch.
3. **Directory Standard**: Force standard directories:
   - `src/` (logic)
   - `tests/` (suites)
   - `docs/` (documentation)
   - `.github/workflows/` (CI/CD)
4. **Install Core Tooling**: Automatically `npm install eslint prettier husky lint-staged -D`.

## Result
Always dump a markdown map of the newly sculpted directory structure to confirm.