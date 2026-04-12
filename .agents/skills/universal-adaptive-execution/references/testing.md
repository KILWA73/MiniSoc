# Testing Reference

## Before Writing Tests

1. Read 2–3 existing tests — match the style (describe/it, class-based, etc.)
2. Know the test runner and how to run a single file
3. Check for existing fixture / factory patterns — use them

## Test Priority Order

1. **Happy path** — the expected successful outcome
2. **Validation failures** — bad input, missing fields, wrong types
3. **Error paths** — service down, DB error, unauthorized
4. **Edge cases** — empty arrays, zero, max lengths, Unicode
5. **Side effects** — DB write happened? Event emitted? Cache invalidated?

## Test Quality Rules

| Rule | Rationale |
|---|---|
| Deterministic — no unseeded random data | Flaky tests waste debugging time |
| Isolated — no shared mutable state between tests | Order-dependency causes ghost failures |
| Readable — test name describes the scenario | Tests are documentation |
| Fast — mock external services | Never make real HTTP calls in unit tests |
| Focused — one scenario per test | Multiple assertions OK if same scenario |

## Running Tests by Stack

```bash
# JavaScript / TypeScript
npm test                          # Jest (default)
npx vitest run                    # Vitest (explicit)
npx jest --testPathPattern=path   # Single file (Jest)
npx vitest run path/to/file       # Single file (Vitest)
npx jest --coverage               # With coverage

# Python
pytest                            # All tests
pytest tests/test_feature.py      # Single file
pytest -k "test_name"             # Single test
pytest --cov=src                  # With coverage

# PHP (Laravel)
php artisan test                  # All tests
php artisan test --filter=Name    # Single test
./vendor/bin/phpunit              # PHPUnit direct

# Ruby (Rails)
bundle exec rspec                 # All tests
bundle exec rspec spec/file_spec  # Single file

# Go
go test ./...                     # All packages
go test ./pkg/... -v              # Verbose
go test -run TestName ./...       # Single test
```

## Regression Protocol

```
Before your change:
  → Run full test suite → record pass count

After your change:
  → Run full test suite → compare count
  → If any test newly fails:
      1. Is the failure in your new code? → debug and fix
      2. Did your change break an existing test? →
         Assess: is your change correct or is the test stale?
         Do NOT silently delete/skip tests
         Report clearly: which test, why it broke, what changed
```

## Coverage Targets (detect from project config, apply if set)

```
New features:        ≥80% line coverage
Bug fixes:           regression test required (1 test minimum)
Refactors:           zero coverage regression allowed
Critical paths:      100% branch coverage preferred
```
