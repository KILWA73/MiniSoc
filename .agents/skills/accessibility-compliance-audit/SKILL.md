---
name: accessibility-compliance-audit
description: |
  Ensures complex visual interfaces remain fully navigable for screen readers and  keyboards. Trigger with "audit this component for a11y", "add ARIA tags to this",  or "make this modal accessible".
---

> Load "references/wcag-checklist.md" before proceeding.



# Accessibility (a11y) Compliance Audit

## Workflow
1. **Semantic HTML:** Replace nested `<div>` tags with `nav`, `main`, `article`, `button`.
2. **Keyboard Traps:** Ensure complex interactive elements (like 3D viewers or heavy modals) can be focused and escaped using `Tab` and `Esc`.
3. **ARIA Scaffolding:** Add `aria-expanded`, `aria-hidden`, and `role="region"` effectively to dynamic frontend state.
4. **Contrast:** Verify glassmorphism typography contrast ratios meet WCAG AA (4.5:1).

## Live WCAG Freshness Check

**MANDATORY:** Accessibility standards evolve. Run a quick read_url_content or API query to verify the latest Web Content Accessibility Guidelines (WCAG) specifically for the components being audited (e.g. `curl -s "https://www.w3.org/WAI/WCAG22/quickref/"`) to ensure your recommendations aren't outdated.

---

## Output Format: Findings Summary

Always conclude the audit with a structured **Findings Summary**:

### ♿ Audit Findings

*   **Critical Accessibility Blockers**: [Count] - [Brief description]
*   **Medium/Low Issues**: [Count] - [Brief description]
*   **Compliant Elements**: [Count]

### 🎯 Immediate Action Required:
1. [Highest priority a11y fix]
2. [Secondary fix]