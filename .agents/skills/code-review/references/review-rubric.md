# Code Review Rubric — Scoring Reference

Structured rubric for consistent, repeatable code reviews.

---

## Dimension Weights

| Dimension | Weight | Rationale |
|---|---|---|
| Correctness | 35% | Wrong code that ships = bugs in production |
| Security | 30% | Vulnerabilities that ship = incidents |
| Performance | 15% | Slow code is fixable later; bugs and vulns are not |
| Readability | 10% | Future maintenance cost |
| Tests | 10% | Confidence in correctness and regression prevention |

---

## Correctness Rubric

**Check these, in order:**

1. **Happy path** — Does the function produce correct output for typical input?
2. **Edge cases** — What happens with: empty input, null/None, zero, negative, max value?
3. **Error handling** — Are exceptions caught at the right level? Are errors surfaced or silently swallowed?
4. **State mutations** — Does the function mutate arguments it shouldn't? Does it have side effects?
5. **Return values** — Is the return type consistent? Can it return None unexpectedly?
6. **Off-by-one** — Are loop boundaries correct? Are array indices within range?
7. **Concurrency** — If multi-threaded: are shared resources protected?

**Severity mapping:**

| Finding | Severity |
|---|---|
| Function returns wrong result on main use case | 🔴 Critical |
| Crash on null/empty input (unhandled) | 🔴 Critical |
| Wrong result on edge case only | 🟠 Major |
| Return type inconsistency | 🟡 Minor |
| Missing docstring / unclear return type | 🔵 Suggestion |

---

## Security Rubric

**See `security-checklist.md` for full OWASP Top 10 coverage.**

Instant 🔴 Critical flags:
- SQL string interpolation or formatting (any form)
- Hardcoded password, API key, token, or secret
- `eval()` or `exec()` on external input
- `shell=True` with user-provided input
- `pickle.loads()` on untrusted data
- Missing authentication check on a data-modifying route
- File path built from user input without sanitization

Instant 🟠 Major flags:
- Password hashed with MD5 or SHA1 (not bcrypt/argon2)
- Missing `.catch()` or error handler on async operation
- User input used in shell command even with some sanitization
- CORS set to `*` on non-public API

---

## Performance Rubric

**Flag these patterns:**

| Pattern | Severity | Fix |
|---|---|---|
| Query inside a loop (N+1) | 🟠 Major | Batch query or JOIN outside the loop |
| O(n²) algorithm on potentially large n | 🟠 Major | Use sort + binary search or hash map |
| Loading entire file into memory | 🟡 Minor | Use streaming / chunked reading |
| Blocking I/O in async context | 🟠 Major | Use async I/O or executor |
| Recomputing same value in loop | 🟡 Minor | Cache before loop |
| SELECT * in production query | 🟡 Minor | Fetch only needed columns |

---

## Readability Rubric

| Issue | Severity |
|---|---|
| Function name doesn't match what function does | 🟠 Major |
| Function >40 lines (clear split point exists) | 🟡 Minor |
| Magic numbers without explanation | 🟡 Minor |
| Nested ternary or complex one-liner | 🟡 Minor |
| Dead / commented-out code | 🟡 Minor |
| Variable named `x`, `temp`, `data`, `result` (non-obvious) | 🔵 Suggestion |
| Missing type hints (Python) / JSDoc (JS) | 🔵 Suggestion |
| Comment explains WHAT not WHY | 🔵 Suggestion |

---

## Tests Rubric

| Issue | Severity |
|---|---|
| No tests at all for critical business logic | 🔴 Critical |
| Untested auth or payment flow | 🔴 Critical |
| Tests exist but don't cover the happy path | 🟠 Major |
| No test for null/empty edge case | 🟡 Minor |
| Tests assert on implementation details (brittle) | 🟡 Minor |
| Test names don't describe scenario | 🔵 Suggestion |

**What makes a good test name:**
```python
# Bad
def test_login():

# Good
def test_login_returns_401_when_password_is_wrong():
def test_login_sets_session_cookie_on_success():
```

---

## Scoring Guide (Optional, for Formal Reviews)

If the team uses a numeric score:

| Score | Meaning |
|---|---|
| 5 / 5 | Approve — no issues found |
| 4 / 5 | Approve with suggestions — non-blocking |
| 3 / 5 | Request changes — Minor/Major issues present |
| 2 / 5 | Reject — Critical issue present |
| 1 / 5 | Reject + redesign needed |

---

## Language-Specific Reviewer Notes

### Python
- [ ] No mutable defaults: `def f(items=[])` — use `def f(items=None): items = items or []`
- [ ] No bare `except:` — always catch specific exceptions
- [ ] `is` used for identity, `==` for value comparison  
- [ ] Context managers (`with`) used for files, locks, DB connections

### JavaScript / TypeScript
- [ ] `===` (strict equality) everywhere — `==` almost always wrong
- [ ] Every `async` function has a `try/catch` or `.catch()`
- [ ] No `var` (use `const`/`let`)
- [ ] TypeScript: no `any` type in critical paths

### SQL
- [ ] All user input parameterized — zero string formatting in queries
- [ ] Indexes on all FK columns and WHERE-clause columns
- [ ] No `SELECT *` in application queries
- [ ] Transactions wrap multi-step mutations

### Bash
- [ ] `set -euo pipefail` at script top
- [ ] All variables quoted: `"$variable"` not `$variable`
- [ ] `mktemp` for temp files (not hardcoded `/tmp/file`)
- [ ] Cleanup traps: `trap 'rm -f "$tmp"' EXIT`
