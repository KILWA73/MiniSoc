---
name: universal-adaptive-execution
description: >
  A foundational execution skill for any project type or tech stack. Activate
  whenever the user says build, fix, refactor, add, implement, create, or debug -
  even without specifying a stack. Also activate for any task touching UI, API,
  database, or multiple files at once. This skill MUST trigger for every
  non-trivial coding task. It self-configures by reading the project first, then
  applies the right workflow, quality checks, and validation strategy. Never skip
  this skill for execution tasks - it is the quality gate that prevents broken,
  half-finished, or convention-violating output.
---

# Universal Adaptive Execution Skill

**Version:** 2.0.0  
**Design philosophy:** Read first. Adapt always. Execute precisely. Verify relentlessly.

---

## Core Principles (Non-Negotiable)

1. **Read before writing** — Never assume structure, conventions, or patterns.
2. **Adapt, don't guess** — Detect the stack. Find an existing example for conventions.
3. **Small steps, verifiable output** — Every step must produce a checkable result.
4. **No silent failures** — If something breaks, say so. Never produce output that silently fails.
5. **Preserve what works** — Understand code before changing it. Never over-engineer.
6. **Verify in the correct environment** — UI → browser. API → hit endpoint. Code → run tests.
7. **Match the project's voice** — Style, naming, and structure must mirror the codebase, not personal preference.
8. **Fail loudly, recover gracefully** — Log the reason, try one fallback, report clearly.
9. **Never leave the project broken** — Every task must end in a runnable, committable state.
10. **Document the delta** — Meaningful changes get a comment, README update, or user note.

---

## Phase 0 — Project Reconnaissance (ALWAYS run first, no exceptions)

```
STEP 0.1 — Scan root directory
  → Read file tree (top 2 levels)
  → Identify: package.json / pyproject.toml / go.mod / Cargo.toml / composer.json
  → Identify: src/, app/, pages/, api/, lib/, components/, tests/
  → Identify: .env.example, docker-compose.yml, Makefile, README.md

STEP 0.2 — Detect stack and runtime
  → Read package.json (scripts, dependencies, devDependencies)
  → OR read pyproject.toml / requirements.txt
  → Detect: framework (Next.js, FastAPI, Laravel, Express, Rails, Django, etc.)
  → Detect: test runner (Jest, Vitest, Pytest, RSpec, PHPUnit, etc.)
  → Detect: linter/formatter (ESLint, Prettier, Ruff, Black, etc.)
  → Detect: build system (Vite, Webpack, esbuild, Turbopack, etc.)

STEP 0.3 — Read existing conventions
  → Check .eslintrc / .prettierrc / pyproject.toml [tool.ruff] for style rules
  → Read 2–3 existing source files representative of the task area
  → Note: naming patterns, import style, comment style, error handling patterns

STEP 0.4 — Understand the task
  → Re-read the user's request with project context in mind
  → Clarify ONLY if ambiguity would entirely block execution
  → Decompose into a numbered task list (see Phase 1)
```

**Reconnaissance one-liner** (paste at project root):
```bash
echo "=== ROOT ===" && ls -1 && \
echo "=== STACK ===" && (cat package.json 2>/dev/null | python3 -m json.tool | \
  grep -E '"name"|"scripts"|"dependencies"' || cat pyproject.toml 2>/dev/null | head -40) && \
echo "=== STRUCTURE ===" && find src app lib -maxdepth 2 -type d 2>/dev/null | head -30 && \
echo "=== TESTS ===" && find . -name "*.test.*" -o -name "*.spec.*" -o \
  -name "test_*.py" 2>/dev/null | head -10 && \
echo "=== GIT ===" && git log --oneline -5 2>/dev/null
```

---

## Phase 1 — Task Planning

```
STEP 1.1 — Write task list BEFORE touching any code
  [ ] Task A — description (size: small/medium/large)
  [ ] Task B — depends on A
  [ ] Task C

STEP 1.2 — Flag risk points
  Any task that:
    • Touches shared utilities or global state
    • Changes a DB schema or migration
    • Modifies an API contract
    • Involves a third-party service or secret

STEP 1.3 — Assign a verification method to every task
  One of: run tests | open in browser | hit endpoint |
          visual diff | lint + type-check | manual review
```

---

## Phase 2 — Execution (Per task, in order)

```
STEP 2.1 — Implement
  → Write code matching discovered conventions
  → Do NOT introduce new dependencies without noting them
  → Do NOT refactor unrelated code mid-task

STEP 2.2 — Self-review gate (answer all before proceeding)
  ✓ Naming convention matches existing codebase?
  ✓ All edge cases handled (null, empty, error)?
  ✓ No hardcoded values that should be config?
  ✓ No broken interfaces or imports?
  ✓ Diff is minimal and focused?

STEP 2.3 — Run Phase 3 verification for this task
STEP 2.4 — Mark task ✅ and move to next
```

---

## Phase 3 — Verification (Adaptive by Task Surface)

```
Frontend / UI task:
  → OPEN browser → check layout at 375px / 768px / 1280px
  → DevTools Console: zero new errors
  → DevTools Network: no new 4xx/5xx
  → Test all interactions (click, hover, focus, form submit)
  → Test loading + error states

Backend / API task:
  → START dev server
  → HIT endpoint (curl or httpie)
  → VERIFY response shape, status codes, error paths
  → SEND malformed payload — confirm validation fires

Fullstack task:
  → DO BOTH above in sequence
  → VERIFY data flows end-to-end: request → API → DB → response → UI
  → SIMULATE API failure — confirm UI handles it

Refactor / code quality task:
  → RUN linter (eslint / ruff / rubocop)
  → RUN type checker (tsc / mypy / pyright)
  → RUN full test suite — ZERO regressions allowed

Testing / QA task:
  → RUN tests before writing (baseline)
  → RUN tests after (confirm delta is positive)
  → RUN twice if behavior seems flaky
```

→ **For detailed browser steps:** see `references/browser.md`  
→ **For detailed testing guidance:** see `references/testing.md`  
→ **For stack-specific coding rules:** see `references/coding.md`

---

## Phase 4 — Handoff (Never skip)

```
STEP 4.1 — Report
  → List every changed file with a one-line reason
  → Report test results (pass count, coverage if available)
  → Flag anything the user must do manually (env var, migration, deploy)
  → Note known limitations or deferred items

STEP 4.2 — Verify project is runnable
  → Dev server starts without error
  → No TS / Python / lint errors blocking execution
  → All existing tests still pass

STEP 4.3 — Clean up
  → Remove console.log / print() / debug statements
  → Remove commented-out dead code (unless intentional)
  → Confirm no .env secrets are committed
```

---

## Pre-Task Checklist

```
[ ] Read the root file tree
[ ] Identified framework and test runner
[ ] Read ≥2 existing source files in the relevant area
[ ] Know the naming convention for files, functions, components
[ ] Have a task list with a verification method per step
[ ] Know which files I plan to change
[ ] Know how to run tests
[ ] Know how to start the dev server
```

## Post-Task Checklist

```
[ ] All new code matches existing conventions
[ ] No syntax / lint / type errors
[ ] Existing tests still pass
[ ] New tests written (if applicable)
[ ] Browser verified (if UI was touched)
[ ] Endpoint verified (if API was touched)
[ ] No console.log / print / debug statements left
[ ] No secrets committed
[ ] Project starts and runs without error
[ ] User has been told what changed and what they must do
```

---

## What NOT to Do (Absolute Rules)

- ❌ Do NOT write code before completing Phase 0
- ❌ Do NOT rewrite working code to match a personal style
- ❌ Do NOT introduce a library for something the project already handles
- ❌ Do NOT rename files/exports without updating all consumers
- ❌ Do NOT silently catch errors — handle or re-throw
- ❌ Do NOT commit with failing tests or lint errors
- ❌ Do NOT skip browser validation for "simple" CSS changes
- ❌ Do NOT rely on hot reload alone — do a full page reload
- ❌ Do NOT delete/skip tests to make a suite pass
- ❌ Do NOT guess env values — read .env.example or ask

---

## Error Recovery

| Failure type | Response |
|---|---|
| Syntax / runtime error | Read full message → fix root cause → re-run verification |
| Browser white screen | This is a blocker — fix before reporting success |
| Console error (pre-existing) | Note it, do not block your task on it |
| Test regression | Identify which test, why it broke, what changed — report clearly |
| Missing env var | Check .env.example → check README → report missing clearly |
| 2 failed fix attempts | STOP → report full context to user |

---

## Example Tasks

| Task | Type | Strategy |
|---|---|---|
| Add product card with hover animation | Frontend/React | Scan components/, match style, build, browser-verify 3 breakpoints |
| POST /orders endpoint with validation | Backend/FastAPI | Scan routes/, match response shape, hit endpoint, test error paths |
| Connect cart UI to orders API | Fullstack | Read both sides, match types, implement fetch, DevTools verify |
| Refactor auth module | Enterprise/TS | Read tests, refactor, run tsc + ESLint + tests, zero regressions |
| Fix broken mobile layout | Frontend/CSS | Open browser 375px, identify overflow, fix, verify 3 breakpoints |
| Add pagination to user list | Fullstack | Add backend params, wire to frontend, test 0/1/many records |
| Debug 500 in production logs | All | Read stack trace, fix root cause, add error handling + regression test |

---

## Triggering Prompts

```
"Add a dark mode toggle to the settings page"
"Build the user profile endpoint"
"Fix the broken checkout flow"
"Refactor the auth service to be more testable"
"Add integration tests for the payment module"
"Implement search and filter on the product listing page"
"Connect the frontend dashboard to the analytics API"
"Debug why the login form doesn't submit on mobile"
"Add input validation to all registration form fields"
"Set up a new feature module following the existing pattern"
"Migrate the user table to include a soft-delete column"
"Add rate limiting to the public API endpoints"
```