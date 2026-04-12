---
name: dom-change-monitor
description: |
  Periodic auditing of target websites to alert when scraping selectors need updating. Trigger when the user asks to "monitor this site for changes", "alert if scraping breaks",  "check if my selectors are still valid", or "detect DOM changes".
---

# DOM Change Monitor

## Workflow
1. **Snapshot Creation:** Store a baseline "fingerprint" of the target DOM structure or specific CSS selectors.
2. **Periodic Auditing:** Re-fetch the target page and compare the current structure against the baseline.
3. **Broken Selector Detection:** If a critical selector (e.g., `.product-price`) no longer yields results, trigger an alert.
4. **Heuristic Recovery:** Attempt to find the new selector by looking for elements with similar attributes, classes, or relative positions.
5. **Output Format:** Provide a monitoring script or a report identifying shifted selectors and their likely replacements.
6. **Alert Integration:** Connect to Slack/Email/Webhooks to notify developers of breaking changes.