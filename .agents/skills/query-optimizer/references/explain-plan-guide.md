# Visualizing EXPLAIN Plans

When running `EXPLAIN` (MySQL) or `EXPLAIN ANALYZE` (PostgreSQL), look for these common bottlenecks:

1. **Full Table Scan (ALL / Seq Scan):** 
   - The database is reading every single row. 
   - *Fix:* Ensure the columns used in the `WHERE` clause are indexed.
2. **File Sort (Using filesort):** 
   - Sorting cannot be done using an index, forcing an expensive memory/disk sort.
   - *Fix:* Create a compound index that includes the `ORDER BY` column.
3. **Nested Loops (N+1):** 
   - Look for many individual repeated queries fetching relationships.
   - *Fix:* Eager load the relationship with a single `IN (...)` query.
