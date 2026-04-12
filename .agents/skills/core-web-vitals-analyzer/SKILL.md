---
name: core-web-vitals-analyzer
description: |
  Measuring LCP, FID, and CLS to meet search engine ranking requirements. Trigger when user asks to "check loading speed", "fix Lighthouse score",  or "why is my site penalised by Google?".
---

# Core Web Vitals Analyzer

## Workflow
1. **LCP (Largest Contentful Paint):** Identify the largest viewport element. Suggest preloading hero images, deferring non-critical JS, and prioritizing CSS.
2. **CLS (Cumulative Layout Shift):** Look for dynamically injected content without reserved height/width attributes (e.g., ads, lazy-loaded images without aspect ratios).
3. **INP/FID (Input Delay):** Audit heavy main-thread JavaScript execution. Recommend breaking up long tasks using `setTimeout` or Web Workers.
4. **Remediation Plan:** Provide a prioritized list of DOM and asset-loading changes to get metrics into the "Good" range.