---
name: cache-manager
description: |
  Implement Redis/Memcached strategically for high-traffic endpoints.  Trigger with "cache this response", "setup Redis", or "how to invalidate cache".
---

> Load "references/cache-invalidation-strategies.md" before proceeding.



# Cache Manager

## Workflow
1. **Identify Bottleneck:** Confirm the query/calculation is inherently slow and read-heavy.
2. **Cache Key Strategy:** Design robust cache keys (e.g., `user:123:dashboard:v2`).
3. **Implement TTL & Tags:** Apply sensible Time-To-Live (TTL) and cache tagging to allow grouped invalidation.
4. **Invalidation Pipeline:** Ensure that when the underlying data is mutated, the relevant cache keys are flushed immediately via events or observers.