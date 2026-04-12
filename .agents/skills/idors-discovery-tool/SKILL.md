---
name: idors-discovery-tool
description: |
  Checking resource-access logic to prevent unauthorized data access via URL manipulation. Trigger when the user asks "check my API auth", "can someone else see this order?",  or "find IDOR vulnerabilities".
---

# IDOR (Insecure Direct Object Reference) Discovery Tool

## Workflow
1. **Identify Direct References:** Look for endpoints accepting direct database IDs (e.g., `/api/orders/{id}`) to fetch user-specific data.
2. **Authorization Context:** Verify if the controller/service actually checks if the currently authenticated user *owns* the requested resource before returning it.
3. **Abstraction Suggestion:** Recommend using indirect references (e.g., non-guessable UUIDs) or scoping queries directly to the user (e.g., `Auth::user()->orders()->findOrFail($id)`).
4. **Output Format:** Provide the remediated controller code demonstrating strict ownership checks.