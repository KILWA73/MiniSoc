---
name: tva-calculator-audit
description: |
  Verify financial logic, multipliers, and calculation flows to prevent drifts.  Trigger with "calculate tax", "build an invoice total", or "audit my pricing math".
---

> Load "templates/money-pattern-tests.md" before proceeding.



# Financial Calculation Audit

## Workflow
1. **Float Eviction:** Identify and flag any usage of standard floats for money. Enforce the use of integers (cents) or specialized Decimal libraries.
2. **Rounding Rules:** Confirm when and how rounding occurs (Banker's rounding, half-up) to prevent off-by-one cent errors.
3. **TVA/Tax Flow:** Validate the order of operations for discounts BEFORE or AFTER tax.
4. **Generate Edge-case Tests:** Produce unit tests specifically targeting 0% tax, 100% discounts, and micro-cent remainders.

---

## Output Format: Findings Summary

Always conclude the audit with a structured **Findings Summary**:

### 📊 Audit Findings

*   **Critical/High Issues**: [Count] - [Brief description]
*   **Medium/Low Issues**: [Count] - [Brief description]
*   **Safe/Compliant Elements**: [Count]

### 🎯 Immediate Action Required:
1. [Highest priority calculation fix]
2. [Secondary fix]