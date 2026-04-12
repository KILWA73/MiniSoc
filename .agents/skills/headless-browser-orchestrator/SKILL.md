---
name: headless-browser-orchestrator
description: |
  Automation of Playwright/Puppeteer for scraping and testing JS-heavy applications. Trigger when the user asks to "scrape this SPA", "setup Playwright",  or "automate this browser task".
---

# Headless Browser Orchestrator

## Workflow
1. **Tool Selection:** Default to Playwright for cross-browser support unless Puppeteer is explicitly requested.
2. **Context Setup:** Scaffold scripts with proper BrowserContexts to isolate sessions, mimic real viewports, and disable automation flags (`webdriver=false`).
3. **Wait Strategies:** Enforce robust waiting strategies (e.g., `waitForSelector`, `waitForLoadState('networkidle')`) instead of hardcoded timeouts.
4. **Data Extraction:** Provide clean DOM parsing logic to extract text/attributes without executing excessive JS eval loops.
5. **Output Format:** Provide the complete Playwright JS/Python script ready for execution.