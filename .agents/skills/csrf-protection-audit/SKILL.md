---
name: csrf-protection-audit
description: |
  Ensuring anti-forgery tokens are correctly implemented on all state-changing routes. Trigger when the user asks "check my form submission", "why am I getting a 419 error",  or "audit CSRF protection".
---

# CSRF Protection Audit

## Workflow
1. **Route Auditing:** Identify all state-changing HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`).
2. **Token Verification:** Ensure that a CSRF token (anti-forgery token) is required and validated for these routes.
3. **Frontend Integration:** For SPAs (React/Vue), verify the setup of the `X-CSRF-TOKEN` or `X-XSRF-TOKEN` in Axios/Fetch default headers.
4. **Stateless APIs Check:** If it's a stateless API utilizing purely header-based JWT authentication, explain why CSRF tokens might not be necessary, but ensure the CORS policy is extremely strict.
5. **Output Format:** Provide the required middleware setup and frontend header configuration to securely handle cross-site requests.

---

## Output Format: Findings Summary

Always conclude the audit with a structured **Findings Summary**:

### 🛡️ Audit Findings

*   **Critical/High Issues**: [Count] - [Brief description]
*   **Medium/Low Issues**: [Count] - [Brief description]
*   **Protected Routes**: [Count]

### 🎯 Immediate Action Required:
1. [Highest priority CSRF gap closure]
2. [Secondary remediation]