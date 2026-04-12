# Coding Conventions Reference

## Universal Rules (All Stacks)

- **Match existing conventions exactly** — naming, spacing, import order, file placement
- **One concern per function** — small, single-purpose functions
- **Explicit over clever** — readable beats clever one-liners
- **No magic numbers** — extract named constants
- **Error handling is mandatory** — every async call needs catch/try-except
- **New dependencies need justification** — state why + confirm no lighter alternative

## Discovering Conventions

```bash
# Linter config
ls .eslintrc* .prettierrc* pyproject.toml .rubocop.yml .php-cs-fixer.php

# Test structure
ls tests/ __tests__/ spec/ test/

# Component/module structure
ls src/components/ src/features/ src/modules/ app/

# API structure
ls src/routes/ src/controllers/ src/api/ app/api/ routes/

# CI/CD
ls .github/workflows/ .gitlab-ci.yml Makefile

# Commit style
git log --oneline -10
```

## Naming Rules (Detect from Codebase, Apply Consistently)

| Element | Pattern to detect |
|---|---|
| Files | kebab-case, PascalCase, or snake_case — read existing |
| React Components | PascalCase |
| JS/TS Functions | camelCase |
| Python Functions | snake_case |
| Constants | UPPER_SNAKE_CASE or camelCase — match existing |
| CSS classes | BEM, utility-first, or CSS Modules — match existing |
| API routes | /resource/:id — match existing router pattern |
| Test files | *.test.ts / *.spec.ts / test_*.py — match existing |

---

## Frontend (React / Next.js / TypeScript)

- Use the component structure already present (atomic, feature-based, etc.)
- Match existing state management (useState, Zustand, Redux, Context)
- Do NOT mix styling approaches — use whichever exists (Tailwind / CSS Modules / styled-components)
- Use TypeScript types explicitly — no `any` unless unavoidable + commented why
- In Next.js App Router: prefer Server Components unless client interactivity is required
- Keep components under ~150 lines — extract sub-components when they grow
- Co-locate tests next to components if that's the existing pattern

**What NOT to do:**
- ❌ Add a global CSS reset if one already exists
- ❌ Mix Tailwind with custom CSS classes on the same element
- ❌ Use `useEffect` for derived state — use `useMemo`
- ❌ Fetch data in components when the project uses a data layer

---

## Backend (Python / Node.js / PHP Laravel / other)

- Follow existing module/router structure — do not invent new patterns mid-project
- Use the existing ORM / query builder — do not mix raw SQL with ORM unless a pattern already exists
- Keep business logic out of route handlers — use service/use-case layers if already present
- Return consistent response shapes — match the existing success/error envelope
- Log errors with context (request ID, user ID, not just the message)
- Validate inputs at the route/controller boundary — never trust raw request data

**Laravel-specific:**
- Follow existing FormRequest pattern for validation if used
- Use Eloquent relationships — do not write raw joins if models already define them
- Respect existing service/repository pattern if present
- Controllers stay thin: delegate to services or actions

**FastAPI/Django-specific:**
- Use Pydantic models for request/response schemas
- Use dependency injection for services and DB sessions
- Match existing router prefix and tag conventions

**What NOT to do:**
- ❌ Return different response shapes from different endpoints
- ❌ Swallow exceptions — either handle or re-raise with context
- ❌ Put N+1 queries in loops — use eager loading
- ❌ Hardcode IDs, URLs, or credentials — use config/env

---

## Fullstack Integration Rules

- API contract must match frontend TypeScript types — keep them in sync
- API errors must surface in the UI — do not silently swallow 4xx/5xx
- Loading states must exist for every async operation visible to the user
- Data mutations must invalidate stale cache (React Query, SWR, or equivalent)
- Never expose stack traces or internal error messages to the UI in production

---

## Commit Message Format

Detect from `git log --oneline -10` and match exactly. Common formats:

```
feat: add user profile page              # Conventional Commits
fix(auth): handle expired token          # Scoped conventional
[TICKET-123] Add search filter           # Ticket-prefixed
Add pagination to user list              # Simple imperative
```
