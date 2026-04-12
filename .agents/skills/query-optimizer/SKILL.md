---
name: query-optimizer
description: |
  Analyze slow SQL or ORM queries and resolve N+1 issues or missing indexes.  Trigger with "optimize this query", "why is this endpoint slow", or "fix N+1".
---

> Load "references/explain-plan-guide.md" before proceeding.



# Query Optimizer

## Workflow
1. **Identify the Issue:** Look for loops querying the database (N+1) or unindexed `WHERE/JOIN` clauses.
2. **Eager Loading:** Rewrite ORM queries to use eager loading (e.g., `with('relations')` instead of lazy loading).
3. **Index Suggestions:** Suggest compound or partial indexes for complex filtering.
4. **Raw SQL Fallback:** If the ORM abstraction is too heavy, propose a raw, highly optimized SQL query using `EXPLAIN`.

## Output Format
The optimized query alongside a clear explanation of what changed in the execution plan.