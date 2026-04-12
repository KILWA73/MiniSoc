# Branching Strategies Reference

This guide covers the two most common branching models used by the `git-workflow` skill.

---

## 1. Trunk-Based Development (GitHub Flow)

**Best for:** Most modern software projects, SaaS, continuous delivery, and small to medium teams.

### Core Principles
- A single source of truth: `main` (or `master`).
- `main` is always deployable.
- Work is done in short-lived feature branches (max 1-2 days).
- Merge directly into `main` via Pull Requests.
- Use feature flags for incomplete work, not long-lived branches.

### Workflow Example
```
main      -----o---------o---------o------------o
                \         \         \          /
feat/auth        \         \         o--------/   (merged via PR)
                  \         \
fix/login          o---------o------/             (merged via PR)
```

### Naming Conventions
- `feat/add-payment`
- `fix/checkout-crash`
- `docs/update-readme`
- `chore/update-deps`

---

## 2. GitFlow (Release-Gated)

**Best for:** Shrink-wrapped software, embedded systems, heavily regulated environments, or projects with distinct versioned releases that must be supported simultaneously.

### Core Principles
- Two long-lived branches: `main` (production history) and `develop` (integration branch for next release).
- Feature branches branch off `develop` and merge back into `develop`.
- Release branches branch off `develop` specifically to prepare for production, then merge into both `main` and `develop`.
- Hotfix branches branch off `main` to fix production bugs quickly, then merge into both `main` and `develop`.

### Workflow Example
```
main      --o----------------------------------------o---------o (v1.0.1)
             \                                      /         /
              \    (hotfix/crash)------------------/---------/
               \                                            /
develop   ------o-----o-----------o-----------o------------/
                 \     \         /           /
feat/auth         \     o-------/           /
                   \                       /
feat/cart           o---------o-----------/
```

### Key Differences from Trunk-Based
- **More overhead:** Requires managing multiple integration branches.
- **Delayed integration:** Code sits in `develop` until a release is deemed ready.
- **Merge Hell risk:** Long-lived feature branches increase conflict probability.
