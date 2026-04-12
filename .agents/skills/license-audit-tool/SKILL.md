---
name: license-audit-tool
description: |
  Checking for restrictive licenses (GPL) in commercial repositories. Trigger when the user asks "is this project commercially safe?", "do I have any GPL dependencies?",  or "audit my licenses".
---

# License Audit Tool

## Workflow
1. **Manifest Scan:** Iterate through all dependencies and extract their license metadata (e.g., MIT, Apache 2.0, GPL, LGPL, AGPL).
2. **Permissive vs. Restrictive:** Categorize licenses into "Safe" (MIT, Apache, BSD) and "Restrictive/Risky" for commercial use (GPL, AGPL).
3. **Transitive Audit:** Warn if a sub-dependency carries a restrictive license that "pollutes" the parent repo.
4. **Remediation Plan:** Suggest alternative packages with more permissive licenses if a conflict is found.
5. **Output Matrix:** Provide a table of all dependencies and their associated licenses.

---

## Output Format: Findings Summary

Always conclude the audit with a structured **Findings Summary**:

### 🛡️ Audit Findings

*   **Critical/High Risk (GPL/AGPL)**: [Count] - [Brief description]
*   **Medium/Low Risk/Unknown**: [Count] - [Brief description]
*   **Safe/Permissive (MIT/Apache)**: [Count]

### 🎯 Immediate Action Required:
1. [Highest priority license remediation]
2. [Secondary recommendation]