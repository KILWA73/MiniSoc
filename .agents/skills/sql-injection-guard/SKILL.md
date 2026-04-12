---
name: sql-injection-guard
description: |
  Auditing database interactions for parameterized queries and ORM-native protection. Trigger when the user asks to "check this query", "audit database code", or  "is this SQL safe?".
---

> Load "templates/parameterization-guide.md" before proceeding.



# SQL Injection Guard

## Workflow
1. **Analyze Queries:** Look for raw SQL concatenated with variables (e.g., `"SELECT * FROM users WHERE id = " + userId`).
2. **Enforce Parameterization:** Rewrite raw queries to use prepared statements or parameterized queries natively provided by the database driver (e.g., `execute("... WHERE id = ?", [userId])`).
3. **ORM Validation:** Validate that the ORM usage is secure. Ensure that user input is never passed directly to raw/unsafe ORM methods (e.g., `DB::raw()` in Laravel).
4. **Output Format:** Provide the secure, rewritten query alongside a brief explanation of how the original code was vulnerable.