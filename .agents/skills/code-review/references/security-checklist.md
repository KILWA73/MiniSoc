# Security Checklist — Code Review Reference

OWASP Top 10 (2021) + Common Patterns

---

## A01 — Broken Access Control

- [ ] Every protected endpoint/route has an auth check
- [ ] Users can only access their own data (IDOR check)
- [ ] Admin routes are restricted by role, not just login state
- [ ] Directory listing disabled on web servers

**Code patterns to flag:**

```python
# BAD — no ownership check
def get_document(doc_id):
    return db.query(f"SELECT * FROM docs WHERE id = {doc_id}")

# GOOD
def get_document(doc_id, user_id):
    return db.query("SELECT * FROM docs WHERE id = ? AND owner_id = ?",
                    (doc_id, user_id))
```

---

## A02 — Cryptographic Failures

- [ ] Passwords hashed with bcrypt, argon2, or scrypt — NOT MD5/SHA1/SHA256 alone
- [ ] Sensitive data (SSN, card numbers) encrypted at rest
- [ ] HTTPS enforced everywhere — no HTTP fallback
- [ ] Secrets NOT in source code or logs

**Code patterns to flag:**

```python
# BAD
import hashlib
hashed = hashlib.md5(password.encode()).hexdigest()

# GOOD
import bcrypt
hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt())
```

---

## A03 — Injection

- [ ] SQL uses parameterized queries — NO f-string or % formatting
- [ ] Shell commands use subprocess with list args, not `shell=True` with user input
- [ ] HTML output escapes user content (no raw innerHTML with user data)
- [ ] XML parsers configured to reject external entities (XXE)

**Code patterns to flag:**

```python
# BAD — SQL injection
cursor.execute(f"SELECT * FROM users WHERE name = '{name}'")
cursor.execute("SELECT * FROM users WHERE name = '%s'" % name)

# GOOD
cursor.execute("SELECT * FROM users WHERE name = ?", (name,))
cursor.execute("SELECT * FROM users WHERE name = %s", (name,))

# BAD — Command injection
import subprocess
subprocess.run(f"ls {user_path}", shell=True)

# GOOD
import subprocess
subprocess.run(["ls", user_path])  # list args, no shell=True
```

---

## A04 — Insecure Design

- [ ] Rate limiting on login, password reset, and OTP endpoints
- [ ] Account lockout after N failed attempts
- [ ] Sensitive operations (delete, payment) require re-auth

---

## A05 — Security Misconfiguration

- [ ] Debug mode disabled in production (`DEBUG=False`)
- [ ] Default passwords changed
- [ ] Error messages don't expose stack traces to users
- [ ] CORS configured restrictively (not `*`)

---

## A06 — Vulnerable & Outdated Components

- [ ] Dependencies pinned in requirements.txt / package.json
- [ ] Known-vulnerable packages flagged (`pip audit`, `npm audit`)

---

## A07 — Identification & Authentication Failures

- [ ] Session tokens are long (≥128 bits), random, and invalidated on logout
- [ ] JWT secrets are env vars, not hardcoded strings
- [ ] Password reset tokens expire (≤15 minutes)
- [ ] MFA available for sensitive accounts

**Code patterns to flag:**

```python
# BAD — hardcoded JWT secret
jwt.encode(payload, "mysecret", algorithm="HS256")

# GOOD
import os
jwt.encode(payload, os.environ["JWT_SECRET"], algorithm="HS256")
```

---

## A08 — Software & Data Integrity Failures

- [ ] File uploads validated by content type (not just extension)
- [ ] Deserialization of untrusted data avoided (no `pickle.loads(user_data)`)

```python
# BAD
import pickle
data = pickle.loads(request.body)   # arbitrary code execution

# GOOD
import json
data = json.loads(request.body)     # safe
```

---

## A09 — Security Logging & Monitoring Failures

- [ ] Auth events logged (login, logout, failed attempts)
- [ ] Sensitive operations logged with user ID and timestamp
- [ ] Logs do NOT contain passwords, tokens, or PII

---

## A10 — Server-Side Request Forgery (SSRF)

- [ ] User-controlled URLs are validated against an allowlist before fetching
- [ ] Internal network ranges (`169.254.x.x`, `10.x.x.x`) blocked

```python
# BAD
import requests
response = requests.get(user_provided_url)  # SSRF if unchecked

# GOOD
from urllib.parse import urlparse
parsed = urlparse(user_provided_url)
assert parsed.hostname in ALLOWED_HOSTS, "Blocked host"
response = requests.get(user_provided_url)
```

---

## Quick-Scan Checklist (For Small PRs)

Run through these in under 2 minutes:

1. [ ] Any `eval()` or `exec()` with external input?
2. [ ] Any `shell=True` in subprocess calls?
3. [ ] Any SQL string concatenation or f-string queries?
4. [ ] Any hardcoded passwords, API keys, or tokens?
5. [ ] Any `pickle.loads()` or `yaml.load()` (not `yaml.safe_load`) on external data?
6. [ ] Any file paths built from user input without sanitization?
