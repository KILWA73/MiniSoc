# Parameterized Queries Guide

## PHP (PDO)
**BAD:**
```php
$stmt = $pdo->query("SELECT * FROM users WHERE email = '$email'");
```
**GOOD:**
```php
$stmt = $pdo->prepare('SELECT * FROM users WHERE email = :email');
$stmt->execute(['email' => $email]);
```

## Node.js (node-postgres)
**BAD:**
```javascript
client.query(`SELECT * FROM users WHERE email = '${email}'`);
```
**GOOD:**
```javascript
client.query('SELECT * FROM users WHERE email = $1', [email]);
```

## Python (psycopg2)
**BAD:**
```python
cursor.execute(f"SELECT * FROM users WHERE email = '{email}'")
```
**GOOD:**
```python
cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
```
