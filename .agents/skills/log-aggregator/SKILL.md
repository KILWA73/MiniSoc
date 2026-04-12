---
name: log-aggregator
description: |
  Summarize stack traces and bottlenecks into actionable insights.  Trigger with "parse this error log", "setup Monolog/Winston", or "design log context".
---

# Log Aggregator & Observer

## Workflow
1. **Contextualize:** Ensure all logs output JSON with critical context (`user_id`, `request_id`, `duration`).
2. **Severity Mapping:** Correctly map issues to `DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`.
3. **Sanitize:** Regex strip passwords, tokens, and PII from log output.
4. **Trace Analysis:** Read messy stack traces provided by the user and pinpoint the exact failing line and root cause.