---
name: schema-designer
description: |
  Visualize ER diagrams and generate migrations for relational databases (MySQL/PostgreSQL).  Trigger when the user asks to "design a database", "create tables for X",  or "write a migration".
---

> Load "templates/migration-best-practices.md" before proceeding.



# Schema Designer

## Workflow
1. **Analyze Domain:** Identify all entities, attributes, and relationships (1:1, 1:M, M:M).
2. **Normalize:** Ensure data is normalized to at least 3NF unless explicit denormalization is required for read performance.
3. **Index Intelligently:** Automatically suggest Foreign Keys and indexes on highly queried columns (e.g., `user_id`, `status`).
4. **Output ERD:** Generate a Mermaid.js Entity-Relationship Diagram.
5. **Generate Migration:** Produce the SQL or framework-specific migration (e.g., Laravel/Prisma) with `up()` and `down()` methods.

## Output Format
A Mermaid diagram followed by strict, reversible database migration scripts.