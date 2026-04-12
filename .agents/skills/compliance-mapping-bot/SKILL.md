---
name: compliance-mapping-bot
description: |
  Aligning code features with regulatory standards like GDPR, OWASP Top 10, HIPAA, PCI-DSS. Trigger when the user asks "is this GDPR compliant", "audit against OWASP", "does this meet compliance standards?", "generate a compliance report", "add right-to-erasure", "are we HIPAA compliant?", or "what do I need for PCI compliance?".
---

# Compliance Mapping Bot

> ℹ️ **Purpose:** Translates regulatory requirements into concrete code changes and
> architecture decisions. Not a legal advisor — always validate final compliance posture
> with a qualified DPO/auditor, especially for HIPAA and PCI-DSS certification.

---

## Step 1 — Identify the Applicable Frameworks

| Data Type Handled | Likely Framework |
|---|---|
| EU/UK user personal data (name, email, IP, cookies) | **GDPR** |
| California users | **CCPA** |
| Healthcare records (US) | **HIPAA** |
| Payment card data | **PCI-DSS** |
| Any web application | **OWASP Top 10** (always apply) |
| Government/public sector (US) | **NIST SP 800-53** |

Ask the user: *"Does your app handle any of: EU user data, health records, payment cards, or government data?"* to determine scope.

---

## OWASP Top 10 (2021) Compliance Checklist

Apply this to **every web application** regardless of other frameworks:

| # | Risk | Code Check | Fix |
|---|---|---|---|
| A01 | **Broken Access Control** | Every route has auth check | Add middleware guard |
| A02 | **Cryptographic Failures** | Passwords hashed with Argon2/bcrypt | See `auth-flow-validator` |
| A03 | **Injection** | All SQL uses parameterized queries | Never use string interpolation in queries |
| A04 | **Insecure Design** | Input validated server-side | Never trust client-side only validation |
| A05 | **Security Misconfiguration** | Debug mode OFF in production | `DEBUG=False`, no stack traces to users |
| A06 | **Vulnerable Components** | Dependencies scanned for CVEs | See `package-security-audit` |
| A07 | **Auth Failures** | Rate limiting on login | See `auth-flow-validator` Step 4 |
| A08 | **Software & Data Integrity** | Dependencies pinned with lockfile | `npm ci` not `npm install` in CI |
| A09 | **Logging Failures** | Security events logged | See Logging section below |
| A10 | **SSRF** | Outbound URLs allowlisted | See SSRF prevention below |

---

## GDPR — Code Implementation

### 1. Right to Erasure (Article 17)

```python
# Python/Django — soft delete with anonymization
from django.contrib.auth.models import User
from django.utils import timezone

def delete_user_account(user_id: int, reason: str):
    """
    GDPR Art. 17: Right to Erasure ('Right to be Forgotten')
    Anonymizes PII in-place to preserve referential integrity.
    Does NOT simply delete rows (breaks order history, audit trails).
    """
    user = User.objects.get(id=user_id)
    
    # Anonymize all PII fields
    user.email = f"deleted-{user.id}@[removed]"
    user.first_name = "[Removed]"
    user.last_name = "[Removed]"
    user.username = f"deleted-{user.id}"
    user.set_unusable_password()
    user.is_active = False
    
    # Log the deletion for audit trail (required by GDPR Art. 5)
    DeletionLog.objects.create(
        user_id=user.id,
        requested_at=timezone.now(),
        reason=reason,
        processed=True,
    )
    user.save()
```

### 2. Data Export (Article 20 — Data Portability)

```python
import json

def export_user_data(user_id: int) -> dict:
    """GDPR Art. 20: Export all personal data in machine-readable format."""
    user = User.objects.get(id=user_id)
    
    return {
        "personal_data": {
            "id": user.id,
            "email": user.email,
            "name": f"{user.first_name} {user.last_name}",
            "joined": user.date_joined.isoformat(),
        },
        "orders": list(user.orders.values("id", "created", "total", "status")),
        "preferences": list(user.preferences.values("key", "value")),
        # Include ALL data the user has provided — do not omit any personal data
        "export_generated_at": timezone.now().isoformat(),
    }
```

### 3. Consent Management

```python
# Track consent with timestamps (required for proof of consent)
class UserConsent(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    consent_type = models.CharField(max_length=50)  # e.g., 'marketing', 'analytics'
    consented = models.BooleanField()
    consent_text = models.TextField()  # exact text shown when consenting
    ip_address = models.GenericIPAddressField()
    consented_at = models.DateTimeField(auto_now_add=True)
    valid_until = models.DateTimeField(null=True)
    
    # Always check consent before sending marketing comms
    @classmethod
    def has_valid_consent(cls, user_id, consent_type):
        return cls.objects.filter(
            user_id=user_id,
            consent_type=consent_type,
            consented=True,
            valid_until__gte=timezone.now(),
        ).exists()
```

### 4. IP Address Handling (Anonymization for Analytics)

```python
import ipaddress

def anonymize_ip(ip_str: str) -> str:
    """
    GDPR: IP addresses are personal data.
    Anonymize before storing in analytics logs.
    """
    try:
        ip = ipaddress.ip_address(ip_str)
        if isinstance(ip, ipaddress.IPv4Address):
            # Zero out last octet: 192.168.1.45 → 192.168.1.0
            return str(ipaddress.IPv4Network(f"{ip}/24", strict=False).network_address)
        else:
            # IPv6: zero out last 80 bits
            return str(ipaddress.IPv6Network(f"{ip}/48", strict=False).network_address)
    except ValueError:
        return "0.0.0.0"
```

---

## SSRF Prevention (OWASP A10)

```python
import ipaddress
import urllib.parse
import httpx

ALLOWED_DOMAINS = ['api.example.com', 'cdn.example.com']  # explicit allowlist
BLOCKED_RANGES = [
    ipaddress.ip_network('10.0.0.0/8'),     # private
    ipaddress.ip_network('172.16.0.0/12'),  # private
    ipaddress.ip_network('192.168.0.0/16'), # private
    ipaddress.ip_network('127.0.0.0/8'),    # loopback
    ipaddress.ip_network('169.254.0.0/16'), # link-local (AWS metadata!)
]

def safe_fetch(url: str) -> bytes:
    """Prevents SSRF by validating the target before making the request."""
    parsed = urllib.parse.urlparse(url)
    
    # 1. Protocol allowlist
    if parsed.scheme not in ('http', 'https'):
        raise ValueError(f"Blocked non-HTTP scheme: {parsed.scheme}")
    
    # 2. Domain allowlist (if applicable)
    if ALLOWED_DOMAINS and parsed.hostname not in ALLOWED_DOMAINS:
        raise ValueError(f"Domain not in allowlist: {parsed.hostname}")
    
    # 3. No private/internal IPs
    try:
        ip = ipaddress.ip_address(parsed.hostname)
        for blocked in BLOCKED_RANGES:
            if ip in blocked:
                raise ValueError(f"Blocked internal IP range: {ip}")
    except ValueError:
        pass  # hostname is a domain name, not an IP — let DNS resolve

    return httpx.get(url, timeout=10).content
```

---

## Security Logging (OWASP A09)

```python
import logging
import json
from datetime import datetime, timezone

security_logger = logging.getLogger('security')

def log_security_event(event_type: str, user_id: int, ip: str, details: dict):
    """
    Log security events in structured JSON format for SIEM ingestion.
    Required by GDPR Art. 32 (security of processing) and OWASP A09.
    """
    event = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "event": event_type,
        "user_id": user_id,
        "ip": anonymize_ip(ip),  # anonymize before logging per GDPR
        **details
    }
    security_logger.info(json.dumps(event))

# Usage:
log_security_event("LOGIN_FAILED", user_id=42, ip=request.remote_addr,
                   details={"reason": "invalid_password", "attempt_count": 3})
log_security_event("DATA_EXPORT_REQUESTED", user_id=42, ip=request.remote_addr,
                   details={"format": "json"})
```

---

## Output Format — Compliance Matrix

```
## Compliance Audit — <app name>

### Frameworks In Scope
[GDPR / OWASP Top 10 / HIPAA / PCI-DSS — based on data handled]

### Compliance Matrix
| Requirement | Status | Finding | Fix Required |
|---|---|---|---|
| OWASP A01: Access Control | ✅ Pass | Auth middleware on all routes | — |
| OWASP A03: SQL Injection | ❌ Fail | /api/search uses f-string queries | Parameterize queries |
| GDPR Art. 17: Right to Erasure | ❌ Fail | Hard delete removes audit trail | Implement anonymization |
| GDPR Art. 20: Data Export | ⚠️ Partial | Export endpoint exists but missing orders | Add orders to export |

### Remediation Priority
[Ordered list of code changes, highest impact first]

### Out-of-Scope / Requires Auditor
[Items requiring legal review, architecture decisions, or DPO sign-off]
```