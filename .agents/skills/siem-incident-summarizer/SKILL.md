---
name: siem-incident-summarizer
description: |
  Translation of raw SOC/SIEM logs into actionable remediation steps for developers. Trigger when the user asks "what does this security alert mean", "parse this SIEM log", "how do I fix this Datadog/Splunk alert?", "explain this WAF block", or "what is this security event in my logs?". Works with JSON logs, Splunk queries, Datadog events, and raw Apache/nginx access log lines.
---

# SIEM Incident Summarizer

> ℹ️ **Purpose:** SOC alerts are written for security analysts, not developers.
> This skill bridges the gap: it reads raw log output and tells developers exactly
> what code changes to make to fix the underlying vulnerability.

---

## Step 1 — Parse the Log

When the user shares a log, extract these fields first (they determine everything):

| Field | What to Extract | Why It Matters |
|---|---|---|
| `source_ip` | Attacker's IP address | Is it known-bad / Tor exit? |
| `target_url`/`path` | Which endpoint was hit | Is it authenticated? |
| `payload` / `query` | What was sent | Determines attack type |
| `status_code` | HTTP response | Did the attack succeed? (200=success, 403/400=blocked) |
| `user_agent` | Browser/tool string | Scanner or real browser? |
| `count`/`frequency` | How many requests | Brute force vs. probe |

---

## Step 2 — Identify Attack Type

Common SIEM alert → attack category mapping:

| Alert/Rule Name | Attack Type | Developer Fix |
|---|---|---|
| `SQL_INJECTION_ATTEMPT` | SQL Injection | Parameterized queries everywhere |
| `XSS_PAYLOAD_DETECTED` | Cross-Site Scripting | Escape output, add CSP |
| `BRUTE_FORCE_LOGIN` | Credential Stuffing | Rate limiting + account lockout |
| `PATH_TRAVERSAL` | Directory Traversal | Validate and canonicalize file paths |
| `SSRF_ATTEMPT` | Server-Side Request Forgery | Allowlist outbound URLs |
| `COMMAND_INJECTION` | RCE attempt | Never pass user input to shell commands |
| `CSRF_TOKEN_MISSING` | CSRF attack | Enforce CSRF tokens on all POST/PUT/DELETE |
| `UNAUTHORIZED_ACCESS` | Broken Access Control | Add authorization check to route handler |
| `MASS_ASSIGNMENT` | Parameter Injection | Use explicit allow-lists in model binding |

---

## Step 3 — Developer-Facing Remediation

### Example: SQL Injection Alert

```
# Raw Splunk alert log:
{
  "rule": "SQL_INJECTION_ATTEMPT",
  "src_ip": "185.220.101.42",
  "http_uri": "/api/users/search?q=' OR '1'='1",
  "status": 200,
  "severity": "high"
}
```

**Translation:** The attack **succeeded** (status 200). The `q` parameter is being interpolated directly into a SQL query. Any user can now read the entire users table.

**Exact Fix:**

```python
# ❌ Vulnerable code (what's probably in production now)
def search_users(q):
    cursor.execute(f"SELECT * FROM users WHERE name LIKE '%{q}%'")

# ✅ Parameterized query — SQL injection impossible
def search_users(q):
    cursor.execute("SELECT * FROM users WHERE name LIKE %s", (f'%{q}%',))
    return cursor.fetchall()
```

```javascript
// Node.js + pg
// ❌ Vulnerable
const result = await db.query(`SELECT * FROM users WHERE name LIKE '%${q}%'`);

// ✅ Fixed
const result = await db.query('SELECT * FROM users WHERE name LIKE $1', [`%${q}%`]);
```

---

### Example: Path Traversal Alert

```json
{
  "rule": "PATH_TRAVERSAL",
  "http_uri": "/api/files/download?name=../../etc/passwd",
  "status": 404,
  "severity": "medium"
}
```

**Translation:** The attacker tried to read `/etc/passwd`. The 404 means the app is on Windows or the path doesn't exist there — but the vulnerability **is still present** (they just missed the file location).

**Exact Fix:**

```python
import os
from pathlib import Path

SAFE_DIR = Path("/app/user-files").resolve()

def get_file(filename: str) -> bytes:
    # Resolve the full path and verify it stays inside SAFE_DIR
    requested_path = (SAFE_DIR / filename).resolve()
    
    # ❌ Without this check — traversal is possible
    # ✅ This blocks ../../etc/passwd by checking the canonical path
    if not str(requested_path).startswith(str(SAFE_DIR)):
        raise PermissionError(f"Access denied: path traversal detected")
    
    with open(requested_path, 'rb') as f:
        return f.read()
```

---

### Example: Brute Force Login

```json
{
  "rule": "BRUTE_FORCE_LOGIN",
  "src_ip": "45.33.32.156",
  "target": "/api/auth/login",
  "count_1min": 847,
  "severity": "critical"
}
```

**Translation:** 847 login attempts in 60 seconds from one IP. Your login endpoint has no rate limiting.

**Exact Fix:** See `auth-flow-validator` skill → Step 4 (Rate Limiting). Short version:

```javascript
// Express rate limiter — stops brute force
const loginLimiter = rateLimit({ windowMs: 60000, max: 5 });
app.post('/api/auth/login', loginLimiter, loginHandler);
```

---

## Step 4 — False Positive Check

Before recommending an emergency patch, check:

1. **Is the source IP your own scanner?** (e.g., your team's Burp Suite, OWASP ZAP, or staging CI pipeline)
2. **Is the user agent a known legitimate bot?** (Googlebot, Bingbot — check IPs against their published ranges)
3. **Did the attack succeed?** (status 200 or 302 = likely succeeded; 400/403/429 = WAF/app blocked it)
4. **Is this a penetration test?** Check your security calendar before escalating
5. **Pattern:** A single IP hitting the same endpoint 1000x = scanner; random IPs hitting different endpoints = distributed attack

---

## Output Format

```
## SIEM Incident Summary — <rule name or alert title>

### What Happened (Non-Technical)
[One paragraph. What the attacker was trying to do. Whether it succeeded.]

### Attack Technical Details
- **Type:** [SQL Injection / XSS / Brute Force / etc.]
- **Target:** [exact URL or endpoint]
- **Success:** [Yes — status 200 / No — blocked by WAF/app]
- **Source:** [IP + is it a known scanner/Tor exit node?]

### False Positive Assessment
[Low / Medium / High probability this is a false positive, and why]

### Required Code Fix
[Exact before/after code snippet in the user's language/framework]

### Recommended WAF Rule (Optional)
[If the app fix isn't immediately possible, a WAF block rule to buy time]

### Severity (Post-Patch)
🔴 Critical — patch immediately / 🟠 High — patch this sprint / 🟡 Medium — next release
```