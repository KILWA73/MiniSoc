# Database Migration Best Practices

1. **Always explicitly define primary keys.** Use UUIDs or big integer IDs.
2. **Foreign keys must have constraints** (e.g., `ON DELETE CASCADE` or `RESTRICT`).
3. **Use compound indexes** where multiple columns are frequently queried together (e.g., `(user_id, status)`).
4. **Never drop columns gracefully in one PR.** Soft-delete or add the new column first, migrate the data, then remove the old code and old column in subsequent PRs.
5. **Add explicitly typed timestamps** (`created_at`, `updated_at`, `deleted_at`).
6. **Limit varchar sizes** to specific standard sizes unless truly free-form text.
