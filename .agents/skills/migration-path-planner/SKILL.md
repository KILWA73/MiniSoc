---
name: migration-path-planner
description: |
  Creating step-by-step guides for major version upgrades. Trigger when the user asks "how do I upgrade to React 19?", "migrate from Webpack to Vite",  or "update this project to the latest version".
---

# Migration Path Planner

## Workflow
1. **Version Analysis:** Identify the current version and the target version.
2. **Breaking Changes Audit:** Research or recall the specific breaking changes between those versions.
3. **Step-by-Step Checklist:** Provide a linear tasks list (e.g., update `package.json`, run `npm install`, refactor deprecated APIs, update config files).
4. **Automated Fixes:** Provide an implementation plan or bash scripts (using `sed` or `jscodeshift` if applicable) to automate repetitive refactors.
5. **Verification Plan:** Outline the tests and checks needed to ensure the migration was successful without regressions.