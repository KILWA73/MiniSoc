---
name: code-review
description: |
  Use this skill whenever the user shares code (pasted inline or as a file path) and asks for feedback, review, quality check, security analysis, or bug hunting. Triggers: "review my code", "code review", "PR review", "what's wrong with this code", "check for sql injection", "security review", "find the bug", "improve this function", "is this code safe", "refactor suggestions", "check for vulnerabilities", "look at this function", "what do you think of this implementation". Works with any programming language. REQUIRES that actual code is present (pasted text or a file path) — do NOT trigger on abstract coding questions without code attached.
---
> Load "references/review-rubric.md" and "references/security-checklist.md" before proceeding.

# Code Review

## Five Review Dimensions

Always review in this order — stop at Critical and call it out before continuing:

1. **Correctness** — Logic errors, off-by-ones, wrong conditions, silent failures, edge cases
2. **Security** — Injection, hardcoded secrets, missing auth, unsafe deserialization, XSS, path traversal
3. **Performance** — N+1 queries, O(n²) loops, unnecessary allocations, blocking I/O
4. **Readability** — Naming clarity, function length (<40 lines ideal), comment quality, dead code
5. **Tests** — Coverage gaps, missing edge cases, brittle assertions, test isolation

## Severity Labels

Use **exactly** these labels on every finding — no variations:

| Label                  | Meaning                                    | Action Required                 |
| ---------------------- | ------------------------------------------ | ------------------------------- |
| 🔴**Critical**   | Bug, security hole, data loss risk         | **Must fix before merge** |
| 🟠**Major**      | Significant correctness or security impact | Should fix before merge         |
| 🟡**Minor**      | Readability, minor inefficiency            | Fix when convenient             |
| 🔵**Suggestion** | Optional — style, alternative approach    | Developer's choice              |
| ✅**Positive**   | Explicitly note good patterns              | Reinforce good habits           |

## Output Format (Always Use This Structure)

```markdown
## Code Review — `<filename or "pasted code">`

### Summary
[2–3 sentences. Overall verdict: ready to merge / needs work / needs redesign. Be direct.]

### Issues

🔴 **Critical — <Issue Name> (line <N>)**
```<language>
# Current (problem):
<code>

# Fix:
<fixed code>
```

<One sentence explaining WHY this is a problem and what the fix does.>

🟡 **Minor — `<Issue Name>` (lines `<N>`–`<M>`)**
<Description + suggestion. No code needed for minor style issues.>

✅ **Positive — `<What was done well>`**
<One sentence. Be specific, not generic ("Good error handling" is not enough).>

### Metrics

- **Lines reviewed:** N
- **Issues:** X 🔴 critical, Y 🟠 major, Z 🟡 minor, W 🔵 suggestions
- **Test coverage:** [observed/estimated or "no tests present"]
- **Verdict:** ✅ Ready to merge / ⚠️ Needs fixes / 🚫 Needs redesign

```



## Security Checklist (Check Every Web-Facing Code)

- [ ] SQL queries use parameterized inputs — NO string interpolation (`f"SELECT * FROM users WHERE id = {x}"`)
- [ ] Passwords hashed with bcrypt/argon2 — never MD5 or SHA1 alone
- [ ] API keys and secrets in env vars — never hardcoded in source
- [ ] User input validated and sanitized before processing
- [ ] Auth check on every protected route/endpoint
- [ ] File uploads restricted by type and max size
- [ ] Rate limiting on auth endpoints
- [ ] No path traversal: `open(f"/data/{user_input}")` must sanitize `..`

See `references/security-checklist.md` for full OWASP Top 10 coverage.



## Language-Specific Patterns

**Python:**
- Mutable default arguments: `def foo(items=[])` ← bug
- Bare `except:` without exception type ← hides all errors
- `global` state in non-trivial functions ← concurrency risk
- `is` vs `==` for value comparison

**JavaScript / TypeScript:**
- `==` vs `===` — always use `===`
- `async` functions without `await` inside ← returns Promise, not value
- Missing `.catch()` on Promises
- `eval()` or `innerHTML` with user content ← XSS

**SQL:**
- N+1 patterns: query inside a loop ← always batch or JOIN
- `SELECT *` in production queries ← fetch only needed columns
- Missing index on foreign key columns
- `LIKE '%value%'` with leading `%` ignores indexes

**Bash:**
- Unquoted variables: `rm $file` → use `rm "$file"`
- Missing `set -euo pipefail` at top of scripts
- Piped commands ignoring exit codes

**Go:**
- Unchecked errors: `result, _ := someFunc()` ← always handle the error
- Goroutine leaks: `go func()` without a way to stop or wait
- Nil pointer dereference on interface values
- Using `interface{}` instead of typed generics where applicable

**PHP:**
- `eval()` with user input ← arbitrary code execution
- `unserialize()` on untrusted data ← object injection
- `$_GET`/`$_POST` used directly in SQL or HTML ← injection/XSS
- Missing `htmlspecialchars()` on echoed user content

**Java:**
- Null dereference without null checks on method return values
- JDBC queries built with string concatenation ← SQL injection
- Catching `Exception` broadly and swallowing the error silently
- `synchronized` on wrong object, or missing synchronization on shared mutable state



## Quick Review Protocol for Small Functions (<50 lines)

1. Read the function signature — does the name match what it does?
2. Trace one happy-path input manually
3. Trace one edge case (empty, null, zero, negative, max)
4. Check for the top 3 security issues (injection, hardcoded values, missing validation)
5. Count lines — if >40, suggest split points



## Diff-Based Review Mode

If the user pastes a `git diff` (lines starting with `+` or `-`), switch to this mode:

- **Review only the added lines (`+`)** in their immediate context
- **Note removed lines (`-`)** only if their removal introduces a problem (e.g., removing a null check)
- **Do NOT comment** on unchanged lines (` `) unless they directly affect the changed code
- Apply the same **severity labels** and **output format** as a full review
- Start the review summary with: `📋 Diff-Based Review — reviewing N added lines across M files`

**Diff review output format:**
```markdown
## Code Review — `git diff` (Branch: <name or unknown>)

### Summary
[What this diff does overall. Verdict on safety to merge.]

### Issues in Changed Lines

🔴 **Critical — <Issue> (file.py +<line>)**
[current added line → fixed version + explanation]

✅ **Positive — <What was well done in this diff>**

### Metrics
- Added lines reviewed: N
- Files changed: M
- Issues: X 🔴 critical, Y 🟠 major, Z 🟡 minor
- Verdict: ✅ Safe to merge / ⚠️ Fix before merge / 🚫 Needs redesign
```

## Language-Specific Patterns
