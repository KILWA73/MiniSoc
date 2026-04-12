---
name: dependency-compatibility-checker
description: |
  Validating version constraints to prevent peer-dependency conflicts. Trigger when the user asks "will these packages work together?",  "fix my peer dependency errors", or "check my package.json for conflicts".
---

# Dependency Compatibility Checker

## Workflow
1. **Constraint Ingestion:** Analyze `package.json` or `composer.json` for all direct and transitive dependencies and their version ranges.
2. **Conflict Detection:** Cross-reference requirements to find overlapping versions or "peer dependency hell" scenarios.
3. **Resolution Path:** Suggest exact version overrides, resolutions, or identifying the "lowest common denominator" version that satisfies all constraints.
4. **Environment Check:** Verify compatibility with the current Node/Ruby/PHP version in the environment.
5. **Output Format:** Provide the exact `resolutions` block or the `npm install` command needed to fix the tree.
6. **Constraint Softening:** Advise when it's safe to use `--legacy-peer-deps` versus when it will likely break the build.