---
name: auth-flow-validator
description: |
  Verification of JWT security, password hashing (Argon2), and session management. Trigger when the user asks to "review my login flow", "audit this JWT setup", "is my authentication secure?", "implement a login system", "add refresh tokens", or "how do I store passwords safely".
---

# Authentication Flow Validator

> ⚠️ **Business Impact:** Weak authentication is the #1 cause of data breaches (Verizon DBIR 2024).
> A broken JWT implementation allows attackers to forge their own access tokens and become any user.
> Password hashing failures turn a database leak into an account takeover of every user.
> These are not theoretical risks — they happen at scale, repeatedly.

---

## Audit Checklist (Run On Every Auth Review)

- [ ] Passwords use Argon2id or bcrypt (NOT MD5, SHA1, SHA256 alone — ever)
- [ ] JWT signing algorithm is RS256/ES256 (NOT `none`, NOT HS256 with a weak secret)
- [ ] JWT payload contains no PII (no email, name, role-specific data in token body)
- [ ] JWT expiry (`exp`) is short: 15 minutes for access tokens, ≤7 days for refresh
- [ ] Refresh tokens are single-use and rotated on every use
- [ ] Session IDs regenerated on login (prevents session fixation)
- [ ] Auth cookies use: `HttpOnly`, `Secure`, `SameSite=Strict`
- [ ] Rate limiting on login and password-reset endpoints (≤5 attempts/minute)
- [ ] CSRF protection on state-mutating endpoints (if using session cookies)

---

## Step 1 — Password Hashing

```python
# Python — use argon2-cffi (Argon2id = recommended by OWASP 2024)
# pip install argon2-cffi

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

ph = PasswordHasher(
    time_cost=2,       # number of iterations
    memory_cost=65536, # 64MB memory
    parallelism=2,     # threads
    hash_len=32,
    salt_len=16,
)

def register_user(password: str) -> str:
    """Returns the hash to store in DB. Never store the raw password."""
    return ph.hash(password)

def login_user(stored_hash: str, provided_password: str) -> bool:
    """Returns True if password matches. Raises on mismatch."""
    try:
        ph.verify(stored_hash, provided_password)
        # Rehash if parameters have changed (future-proofing)
        if ph.check_needs_rehash(stored_hash):
            new_hash = ph.hash(provided_password)
            # Update stored_hash in DB here
        return True
    except VerifyMismatchError:
        return False
```

```javascript
// Node.js — use bcrypt (Argon2 preferred but bcrypt is widely supported)
// npm install bcryptjs

const bcrypt = require('bcryptjs');
const SALT_ROUNDS = 12;  // ≥12 is OWASP recommended for bcrypt

async function registerUser(plainPassword) {
  const hash = await bcrypt.hash(plainPassword, SALT_ROUNDS);
  // Store hash in DB — never store plainPassword
  return hash;
}

async function loginUser(plainPassword, storedHash) {
  const isMatch = await bcrypt.compare(plainPassword, storedHash);
  return isMatch;  // true or false — never compare raw strings
}
```

---

## Step 2 — JWT Implementation

```python
# Python — python-jose
# pip install python-jose[cryptography]

from jose import jwt, JWTError
from datetime import datetime, timedelta, timezone
import secrets

# ❌ NEVER use HS256 with a hardcoded secret
# ❌ NEVER allow algorithm='none'
# ✅ Use RS256 with a proper key pair or a long random secret for HS256

SECRET_KEY = secrets.token_urlsafe(64)  # 64-char random secret minimum
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 15

def create_access_token(user_id: int) -> str:
    """Issue an access token. Contains ONLY non-sensitive identifiers."""
    payload = {
        "sub": str(user_id),   # subject — use opaque ID, NOT email or username
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "type": "access",
    }
    # ❌ NEVER add: email, name, role, PII — put those in DB lookups
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def verify_access_token(token: str) -> dict:
    """Returns the validated payload, or raises JWTError."""
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],  # explicit allowlist — prevents algorithm downgrade
            options={"verify_exp": True},
        )
        if payload.get("type") != "access":
            raise JWTError("Wrong token type")
        return payload
    except JWTError as e:
        raise Exception(f"Invalid token: {e}") from e
```

```javascript
// Node.js — jsonwebtoken
// npm install jsonwebtoken

const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;   // must be in env, never hardcoded
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET; // separate secret for refresh

// ❌ NEVER: jwt.verify(token, secret, { algorithms: ['none'] })
// ✅ ALWAYS: explicit algorithms allowlist
function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET, {
    algorithms: ['HS256'],  // explicit allowlist
    issuer: 'your-app',     // optional but good
  });
}

function createTokenPair(userId) {
  const accessToken = jwt.sign(
    { sub: userId, type: 'access' },
    ACCESS_SECRET,
    { expiresIn: '15m', algorithm: 'HS256' }
  );
  const refreshToken = jwt.sign(
    { sub: userId, type: 'refresh', jti: crypto.randomUUID() }, // jti for single-use tracking
    REFRESH_SECRET,
    { expiresIn: '7d', algorithm: 'HS256' }
  );
  return { accessToken, refreshToken };
}
```

---

## Step 3 — Secure Cookie Configuration

```javascript
// Express.js — set auth cookie securely
res.cookie('session_id', sessionId, {
  httpOnly: true,         // JS cannot read this cookie — blocks XSS token theft
  secure: true,           // HTTPS only — never sent over HTTP
  sameSite: 'strict',     // prevents CSRF from external sites
  maxAge: 15 * 60 * 1000, // 15 minutes (match JWT access expiry)
  path: '/',
});
```

```python
# Django — settings.py
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SECURE = True      # requires HTTPS
SESSION_COOKIE_SAMESITE = 'Strict'
SESSION_COOKIE_AGE = 900          # 15 minutes in seconds
CSRF_COOKIE_HTTPONLY = True
CSRF_COOKIE_SECURE = True
```

---

## Step 4 — Rate Limiting on Auth Endpoints

```javascript
// Express — rate limit login to 5 attempts per minute per IP
// npm install express-rate-limit

const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 5,               // max 5 attempts
  message: { error: 'Too many login attempts. Please try again in 1 minute.' },
  standardHeaders: true,
  legacyHeaders: false,
  // IMPORTANT: use a store for multi-instance deployments (Redis, Memcached)
  // store: new RedisStore({ ... })
});

app.post('/api/auth/login', loginLimiter, loginHandler);
app.post('/api/auth/password-reset', loginLimiter, passwordResetHandler);
```

---

## Output Format

```
## Auth Flow Audit — <system name>

### Checklist Results
[Pass ✅ / Fail ❌ / N/A for each item in the checklist above]

### Critical Findings
🔴 **Critical — <Issue> (file:line)**
[Current code] → [Fixed code] + [explanation of attack this prevents]

### Verified Secure
✅ [What was already correct]

### Residual Risk
[Anything requiring infrastructure changes (e.g., Redis for rate limiting) that cannot be auto-fixed]
```