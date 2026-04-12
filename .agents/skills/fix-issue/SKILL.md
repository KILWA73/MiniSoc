---
name: fix-issue
description: |
  End-to-end automation of reading issue descriptions, implementing fixes,  and creating Git commits. Trigger with "/fix-issue N", "fix this Github issue",  or "solve ticket 123".
---

# End-to-End Issue Fixer

## Pipeline

1. **Ingest**: Use `scripts/issue-fetcher.sh` (using `gh CLI` or reading a provided issue URL) to read the full context of the bug/feature.
2. **Search**: Use `grep` or specific AST search tools to locate the files relevant to the issue.
3. **Implement**: Apply the code change cleanly.
4. **Verify**: Run the local test suite using `npm run test` or equivalent.
5. **Commit**: Create a granular, conventional commit: `fix: resolve crash on null user object (fixes #123)`.

Do not pause unless you hit ambiguous requirements or test failures.