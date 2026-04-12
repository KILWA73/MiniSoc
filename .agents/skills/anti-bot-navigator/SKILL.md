---
name: anti-bot-navigator
description: |
  Managing proxies, user-agents, and rate limits to maintain consistent data access. Trigger when the user asks "how do I bypass Cloudflare", "why am I getting 403s",  or "setup a scraping proxy".
---

> ⚠️ **Ethics & Legal Notice — Read Before Proceeding**
> These techniques are powerful tools with legitimate uses (research, price monitoring,
> personal data retrieval, accessibility testing). However:
> - **Only** apply them to systems you own, have explicit written permission to access,
>   or for publicly available content not restricted by the site's Terms of Service.
> - **Never** use these techniques against systems you do not own, competitors' internal
>   systems, or any service that explicitly prohibits crawling in its ToS or `robots.txt`.
> - If the user's intent is ambiguous, ask: "Is this for a system you own or have permission
>   to access, or for publicly available data?"
>
> Proceed **only** after confirming the use-case is legitimate.

# Anti-Bot Navigator

## Workflow
1. **Header Obfuscation:** Enforce the rotation of realistic User-Agents and TLS fingerprinting (e.g., using `curl-impersonate` or stealth plugins).
2. **Proxy Management:** Configure authenticated residential or datacenter proxy rotation logic to distribute request loads.
3. **Rate Limiting:** Implement randomized artificial delays (jitter) between requests.
4. **Captcha Handling:** Suggest architectural fallbacks for Captchas (e.g., 2Captcha integrations or pausing the queue).
5. **Output Format:** Provide a Python/Node snippet with robust request throttling and proxy routing pre-configured.

## Output Format

Provide a response with:
1. **Diagnosis** — Identify which specific bot-protection mechanism is being triggered (Cloudflare, CAPTCHA, IP ban, TLS fingerprint)
2. **Recommended Strategy** — Ranked from simplest-fix to most complex
3. **Code Snippet** — A working Python or Node.js example implementing the recommended fix with comments
4. **Risks & Limits** — What this approach won't handle and when to escalate