---
name: bundle-size-analyzer
description: |
  Detect heavy dependencies, reduce bloat, and verify tree-shaking. Trigger with  "analyze my bundle", "why is the app slow to load", "check my package.json",  or "replace large libraries".
---

# Bundle Size Analyzer

## Workflow
1. **Audit Dependencies:** Scan `package.json` for known heavy offenders (moment.js, exact lodash imports).
2. **Suggest Modern Replacements:** Provide 1:1 lightweight modern alternatives (e.g. `date-fns` over `moment`).
3. **Verify Tree-shaking:** Ensure imports use named exports `import { debounce } from 'lodash-es'` instead of default imports.
4. **Output Plan:** Provide a package removal and code-refactor plan for all flagged issues.