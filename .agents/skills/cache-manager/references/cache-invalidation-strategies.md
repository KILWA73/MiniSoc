# Cache Invalidation Strategies

"There are only two hard things in Computer Science: cache invalidation and naming things."

## 1. Time-To-Live (TTL)
The simplest strategy. Hardcode an expiry time (e.g. 5 minutes). Great for generic public pages like a blog home page or high-traffic catalog where slight staleness is acceptable.

## 2. Event-Driven Invalidation
Clear the cache exactly when the underlying write happens.
*Example:* `User updated profile -> Flush key 'user:{id}:profile'`
*Best for:* Single-entity specific records like profiles or order receipts.

## 3. Cache Tagging (Redis)
Store related keys under a single tag. When any entity in that domain morphs, wipe the entire tag.
*Example:* Store all dashboard widget chunks under tag `dashboard:user:{id}`. When the user completes a new action, run `Cache::tags(['dashboard:user:123'])->flush()`.
