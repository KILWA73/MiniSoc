---
name: github-actions-automator
description: |
  Scripting CI/CD pipelines for automated testing, scraping schedules, and deployment. Trigger when the user asks to "setup a daily script", "run tests on push",  or "build a Github Action".
---

# Github Actions Automator

## Workflow
1. **Trigger Definition:** Configure strict `on` triggers like `schedule` (cron), `push`, or `workflow_dispatch`.
2. **Environment Setup:** Define exact runner OS (e.g., `ubuntu-latest`) and caching strategies for dependencies (npm/pip) to speed up runs.
3. **Secrets Management:** Ensure sensitive variables are mapped from `secrets.*` and never hardcoded in the YAML.
4. **Artifacts Management:** If the script generates data (like a scraped JSON file), configure the pipeline to upload artifacts or commit changes back to the repo securely.
5. **Output Format:** Provide a valid `.github/workflows/main.yml` file.