# SQL Optimization Reference

When asked to optimize a query, look for these common anti-patterns.

---

## 1. The `SELECT *` Problem
**Issue:** `SELECT *` fetches unused columns, causing massive memory overhead, especially with `TEXT` or `BLOB` fields.
**Fix:** Explicitly name only the required columns.
```sql
-- BAD
SELECT * FROM users;

-- GOOD
SELECT id, email FROM users;
```

---

## 2. N+1 Queries (Application Level)
**Issue:** Making 1 query to get a list, then N queries inside a loop to get related data.
**Fix:** Use an `IN` clause or a `JOIN`.
```sql
-- Fix using IN
SELECT * FROM comments WHERE post_id IN (?, ?, ?, ?);

-- Fix using JOIN
SELECT p.title, c.body 
FROM posts p
JOIN comments c ON p.id = c.post_id;
```

---

## 3. Missing Indexes
**Issue:** A query performs a "Sequential Scan" (reads every row) to filter data.
**Fix:** Create an index on columns heavily used in `WHERE`, `JOIN`, or `ORDER BY`.
```sql
-- If this is slow:
SELECT * FROM orders WHERE customer_id = 99;

-- Suggest adding:
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
```
*Note: Don't index every column. Indexes slow down `INSERT` and `UPDATE` statements.*

---

## 4. Function Calls in WHERE Clauses (Sargability)
**Issue:** Using a function on a column in the `WHERE` clause nullifies any index on that column.
**Fix:** Rewrite the predicate to isolate the column.
```sql
-- BAD (Index on created_at cannot be used)
SELECT * FROM users WHERE YEAR(created_at) = 2026;

-- GOOD (Index can be used)
SELECT * FROM users WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';
```

---

## 5. Correlated Subqueries
**Issue:** A subquery that references the outer query, causing it to run once *per row*.
**Fix:** Rewrite using a `JOIN` or a window function.
```sql
-- BAD: Runs aggregate per employee row
SELECT name, salary, 
  (SELECT AVG(salary) FROM employees e2 WHERE e1.dept_id = e2.dept_id) as dept_avg
FROM employees e1;

-- GOOD: Window function computes it efficiently in one pass
SELECT name, salary,
  AVG(salary) OVER(PARTITION BY dept_id) as dept_avg
FROM employees;
```
