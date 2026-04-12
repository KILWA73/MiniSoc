---
name: xss-remediation-bot
description: |
  Scanning frontend templates (Blade/React) for unescaped inputs and suggested sanitization. Trigger when the user asks "check this frontend for XSS", "review this template", "how do I safely render HTML?", "add CSP headers", or "sanitize this output".
---

# XSS Remediation Bot

> ⚠️ **Business Impact:** XSS vulnerabilities allow attackers to inject malicious JavaScript into
> your pages, stealing session cookies, hijacking accounts, and spreading to other users. The 2024
> British Airways breach (GDPR fine: £183M) originated from a single unescaped input field.
> Every unescaped variable is a potential breach.

## Step 1 — Scan for Dangerous Patterns

The following patterns are **always dangerous in frontend code:**

| Pattern | Framework | Risk |
|---|---|---|
| `{!! $var !!}` | Laravel Blade | Raw HTML output — zero escaping |
| `dangerouslySetInnerHTML` | React | Bypasses React's XSS protection entirely |
| `document.write(userInput)` | Vanilla JS | Direct DOM injection |
| `element.innerHTML = x` | Vanilla JS | Executes embedded `<script>` tags |
| `v-html="userInput"` | Vue | Raw HTML binding |
| `[innerHTML]="x"` | Angular | Bypasses Angular sanitization |

```bash
# Quick scan for dangerous patterns across a codebase:
grep -rn "dangerouslySetInnerHTML\|v-html\|{!!" src/ --include="*.jsx" --include="*.tsx" --include="*.vue" --include="*.blade.php"
```

---

## Step 2 — Contextual Escaping (Apply by Context)

The fix depends on WHERE the value appears:

### HTML Body Context (most common)

```jsx
// ❌ XSS Vulnerability
<div dangerouslySetInnerHTML={{ __html: userComment }} />

// ✅ Safe — React escapes by default 
<div>{userComment}</div>

// ✅ If you really must render HTML (e.g., rich text from a CMS):
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userComment) }} />
```

```php
// ❌ Blade — raw output
{!! $user->bio !!}

// ✅ Blade — auto-escaped (use this 99% of the time)
{{ $user->bio }}

// ✅ If you must render trusted HTML (admin-entered content only):
{!! clean($user->bio) !!}  // using HTMLPurifier
```

### JavaScript Context (highest risk)

```javascript
// ❌ Never build DOM from user strings
element.innerHTML = `<p>Hello, ${username}</p>`;
document.write(searchQuery);

// ✅ Use textContent for plain text
element.textContent = username;

// ✅ Use createElement for structured output
const p = document.createElement('p');
p.textContent = `Hello, ${username}`;
container.appendChild(p);
```

### URL/Attribute Context

```javascript
// ❌ XSS via javascript: URLs
const url = userInput;  // could be "javascript:alert(1)"
window.location.href = url;

// ✅ Validate URL protocol before use
function safeRedirect(url) {
  const parsed = new URL(url, window.location.origin);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`Blocked unsafe URL protocol: ${parsed.protocol}`);
  }
  window.location.href = parsed.href;
}
```

### DOMPurify (If Raw HTML is Required)

```bash
npm install dompurify
```

```javascript
import DOMPurify from 'dompurify';

// Safe defaults — strips scripts, on* handlers, unsafe URLs
const clean = DOMPurify.sanitize(dirtyHtml);

// Strict mode — allow ONLY specific tags (e.g., for a comment box)
const strict = DOMPurify.sanitize(dirtyHtml, {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
  ALLOWED_ATTR: ['href', 'title', 'target'],
  ALLOW_DATA_ATTR: false,
});

// Verify it worked — DOMPurify never returns unsafe content
console.assert(!strict.includes('<script'), 'Sanitization failed');
```

---

## Step 3 — Content Security Policy (CSP)

A CSP header is a defense-in-depth layer that blocks injected scripts even if escaping fails.

```nginx
# Nginx — add to server block
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; frame-ancestors 'none';" always;
```

```javascript
// Express.js — use helmet for automatic CSP management
import helmet from 'helmet';

app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],           // no unsafe-inline — requires nonce for inline scripts
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", "data:", "https:"],
    frameAncestors: ["'none'"],      // prevents clickjacking
    upgradeInsecureRequests: [],
  },
}));
```

**CSP Quick-Check:** Open Chrome DevTools → Console. If you see `Content Security Policy` violations, your CSP is working and catching injection attempts.

---

## Step 4 — Output Format

End every XSS audit with:

```
## XSS Audit — <component or file name>

### Vulnerabilities Found
| # | Location | Pattern | Risk |
|---|---|---|---|
| 1 | UserProfile.jsx:34 | dangerouslySetInnerHTML (unsanitized) | 🔴 Critical |
| 2 | comment.blade.php:12 | {!! $body !!} | 🔴 Critical |

### Fixes Applied
[Show before/after code for each vulnerability]

### CSP Status
- [ ] CSP header present
- [ ] script-src does not include 'unsafe-eval'
- [ ] frame-ancestors: none (clickjacking protection)

### Residual Risk
[Anything that couldn't be fully auto-fixed, and why]
```