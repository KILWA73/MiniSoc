# Money Pattern Testing Strategies

When evaluating financial logic, standard "happy path" tests are not enough.

**Required Test Scenarios:**
1. **The 0% discount anomaly:** Verify a cart with 0 logic falls through efficiently without triggering float rounding.
2. **The 100% discount:** Free orders often trigger `division by zero` errors or fail to assign proper receipt numbers.
3. **Fractional split rounding:** If $10.00 is split evenly among 3 users ($3.33 each with $0.01 remainder), who gets the penny?
4. **Discount order constraints:** Does a $10 flat discount apply *before* or *after* the 15% promotional discount?
