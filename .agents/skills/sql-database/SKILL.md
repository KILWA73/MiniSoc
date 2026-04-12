---
name: sql-database
description: |
  Use this skill for any raw SQL queries, database connections, schema inspection, or query optimization. Triggers: "connect to the database", "write a SQL query", "fetch the latest users", "optimize this query", "what tables do we have", "dump the schema", "run this sql script", "why is this query slow". Works with SQLite natively, and Postgres/MySQL if credentials are provided. NEVER DROP TABLES or DELETE rows without explicit, repeated confirmation. ALL external inputs must be fully parameterized (no f-strings for values).
---

> Load "references/optimization.md" and "references/sql-patterns.md" before proceeding.



# SQL Database Interaction

## Safety First (CRITICAL RULES)

1. **Read-Only by Default:** Unless the user explicitly asks to INSERT, UPDATE, or DELETE, you must only execute `SELECT`, `EXPLAIN`, or `SHOW` statements.
2. **Never Format Strings for Values:** Use parameter binding (`?` in SQLite, `%s` or `%(name)s` in Postgres/MySQL) for ALL user inputs. NEVER use `.format()` or `f"..."` for user data to prevent SQL injection.
3. **Limit Results:** Always append `LIMIT 100` to ad-hoc SELECT queries unless the user specifically asks for all rows.
4. **Export Big Results:** If fetching >500 rows, do not print them to the chat. Save them to `/mnt/user-data/outputs/results.csv` and call `present_files`.



## Connection Scripts (`scripts/db_connect.py`)

A helper script is provided to safely connect and execute queries against SQLite databases.

### Usage

```bash
# List all tables
python scripts/db_connect.py /path/to/db.sqlite --schema

# Execute a safe SELECT
python scripts/db_connect.py /path/to/db.sqlite --query "SELECT * FROM users LIMIT 5"

# Save results to CSV
python scripts/db_connect.py /path/to/db.sqlite --query "SELECT * FROM orders" --out orders.csv
```



## Database Exploration Workflow

When a user asks you to "look at the database" but doesn't specify what they want:

1. **Find the tables:** Run `SELECT name FROM sqlite_master WHERE type='table';` (SQLite) or `SHOW TABLES;` (MySQL) or `\dt` (Postgres).
2. **Get the schema for key tables:** Pick 1-3 tables that sound relevant based on context and fetch their schema.
   - SQLite: `PRAGMA table_info(table_name);` or look at the `sql` column in `sqlite_master`.
3. **Draft a query:** Write a `SELECT` query to answer the actual question.
4. **Execute and summarize:** Run the query (using the script) and summarize the results cleanly in markdown.



## Query Optimization

If the user asks "Why is this query slow?" or "Optimize this SQL":

1. **Prefix with EXPLAIN:** Add `EXPLAIN QUERY PLAN` (SQLite) or `EXPLAIN ANALYZE` (Postgres/MySQL) to the front of their query.
2. **Look for Seq Scans (Full Table Scans):** Identify tables being scanned entirely instead of using an index.
3. **Look for nested loops:** Are they joining 5 tables with OR conditions?
4. **Suggest Indexes:** Propose `CREATE INDEX idx_col ON table(col);` for columns used in `WHERE`, `JOIN`, or `ORDER BY` clauses.
5. **Rewrite:** Suggest rewriting subqueries as `JOIN`s or using Common Table Expressions (`WITH`) to improve readability and materialization.



## Best Practices — Writing SQL

- **Use CTEs over Subqueries:**
  ```sql
  -- Bad: Hard to read inside-out
  SELECT * FROM users WHERE id IN (SELECT user_id FROM orders WHERE total > 100);

  -- Good: Top-to-bottom logic flow
  WITH HighValueOrders AS (
      SELECT user_id FROM orders WHERE total > 100
  )
  SELECT u.* FROM users u
  JOIN HighValueOrders h ON u.id = h.user_id;
  ```
- **Explicit Columns:** Never use `SELECT *` in production code. List the exact columns needed: `SELECT id, name, email FROM users`.
- **Use `coalesce()`:** Protect against NULLs: `coalesce(status, 'pending')`.