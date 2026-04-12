# SQL Patterns Reference

Core patterns used by the `sql-database` skill.

---

## 1. Parameterization (Crucial for Security)

**Python (SQLite)**
```python
# BAD (Injection risk)
cur.execute(f"SELECT * FROM users WHERE name = '{name}'")

# GOOD
cur.execute("SELECT * FROM users WHERE name = ?", (name,))
```

**Python (psycopg2 / Postgres)**
```python
# GOOD
cur.execute("SELECT * FROM users WHERE name = %s", (name,))
```

---

## 2. Temporal Queries

**Fetching recent records:**
```sql
-- SQLite
SELECT * FROM orders WHERE created_at >= date('now', '-7 days');

-- PostgreSQL
SELECT * FROM orders WHERE created_at >= CURRENT_DATE - INTERVAL '7 days';

-- MySQL
SELECT * FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY);
```

**Grouping by Date (Truncation):**
```sql
-- SQLite
SELECT strftime('%Y-%m', created_at) as month, count(*) 
FROM users GROUP BY month;

-- PostgreSQL
SELECT date_trunc('month', created_at) as month, count(*) 
FROM users GROUP BY month;
```

---

## 3. Window Functions (Analytics)

**Running Total:**
```sql
SELECT 
    date, 
    daily_sales,
    SUM(daily_sales) OVER (ORDER BY date) as running_total
FROM sales;
```

**Ranking within Groups (e.g., top product per category):**
```sql
WITH RankedProducts AS (
    SELECT 
        category_id, 
        name, 
        sales,
        RANK() OVER(PARTITION BY category_id ORDER BY sales DESC) as rank
    FROM products
)
SELECT * FROM RankedProducts WHERE rank = 1;
```

---

## 4. Upserts (Insert or Update)

**SQLite / Postgres:**
```sql
INSERT INTO users (id, name, logins) 
VALUES (1, 'Alice', 1)
ON CONFLICT (id) DO UPDATE SET 
    logins = logins + 1,
    name = excluded.name;
```

**MySQL:**
```sql
INSERT INTO users (id, name, logins) 
VALUES (1, 'Alice', 1)
ON DUPLICATE KEY UPDATE 
    logins = logins + 1,
    name = VALUES(name);
```
