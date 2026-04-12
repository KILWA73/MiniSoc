---
name: git-workflow
description: |
  Use this skill for any Git-related task: writing commit messages, generating PR/MR descriptions, creating changelogs, designing branching strategies, resolving merge conflicts, reviewing git logs, setting up .gitignore files, writing git hooks, and explaining git commands. Triggers: "write a commit message", "git commit", "PR description", "pull request", "merge conflict", "branch strategy", "gitignore", "changelog", "git log", "rebase", "squash commits", "tag a release". Follows Conventional Commits by default. Also triggers when the user pastes a raw `git diff` and asks for a summary.
---

> Load "references/branching-strategies.md" and "references/commit-conventions.md" before proceeding.



# Git Workflow

## Commit Messages — Conventional Commits Default

Unless the user specifies a different format, ALWAYS use Conventional Commits.

Format: `<type>(<scope>): <short description>`

| Type | When to Use |
|---|---|
| `feat` | New feature (correlates with MINOR release) |
| `fix` | Bug fix (correlates with PATCH release) |
| `docs` | Documentation only |
| `style` | Formatting, missing semi colons, etc (no logic change) |
| `refactor` | Restructure without behavior change |
| `test` | Adding or fixing tests |
| `chore` | Build process, dependency bumps, tooling |
| `perf` | Code change that improves performance |
| `ci` | CI/CD configuration changes |

**Examples:**
```
feat(auth): add JWT refresh token rotation
fix(api): handle null response from payment gateway
docs(readme): update installation steps for Windows
chore(deps): bump lodash from 4.17.19 to 4.17.21
```

If the change is large, add a body and footer (issue tracker reference, breaking change notes):
```
feat(cart): implement persistent cart across sessions

Previously, cart contents were lost on page refresh.
This commit adds localStorage persistence with a 30-day TTL.

Closes #342
BREAKING CHANGE: CartService.clear() now requires user ID argument
```



## PR / MR Description Template

When asked to generate a Pull Request / Merge Request description based on a diff, use this structure:

```markdown
## Summary
[One paragraph explaining WHAT this PR does and WHY. No markdown lists here.]

## Changes Included
- ✅ Added X to handle Y
- ♻️ Refactored Z for better readability
- 🐛 Fixed edge case W in authentication

## How to Test
1. Checkout this branch: `git checkout <branch>`
2. Run database migrations
3. Run `npm run test`
4. Log in as an admin and verify [specific flow]

## Screenshots / UI Changes
[Note if there are UI changes and where to look]

## Related Tickets
Closes #[issue number]
```



## Changelog Generation

When the user asks for a changelog or release notes, parse the `git log` output and group by type.

Useful command to fetch log since last tag:
```bash
git log $(git describe --tags --abbrev=0)..HEAD --oneline --no-merges
```

**Changelog Template Output:**
```markdown
## [1.3.0] — 2026-03-24

### ✨ Features
- feat(auth): add OAuth2 Google login (#45)
- feat(ui): replace standard table with data grid (#47)

### 🐛 Bug Fixes
- fix(api): correct pagination offset calculation (#51)

### 🚀 Performance
- perf(db): add index on orders.user_id (#48)
```



## Conflict Resolution Guidance

When the user is stuck with a merge conflict:
1. Suggest running `git status` to identify conflicted files.
2. Explain what `<<<<<<<`, `=======`, and `>>>>>>>` mean.
3. If they paste the conflict block, manually show them what the resolved code should look like.
4. Tell them the final steps: `git add <file>` → `git commit` (or `git rebase --continue`).



## Useful Recoveries

If the user asks how to undo a mistake, provide the safest option first.

**Undo last commit (keep changes staged):**
```bash
git reset --soft HEAD~1
```

**Undo last commit (keep changes unstaged):**
```bash
git reset HEAD~1
```

**Destroy all local unstaged changes:**
```bash
git checkout -- .
# For untracked files:
git clean -fd
```

**Amend last commit (forgot a file):**
```bash
git add forgotten_file.txt
git commit --amend --no-edit
```



## Diff-to-Commit Workflow

When the user pastes a `git diff` and asks for a commit message:

1. **Identify the change type** from the added/removed lines:
   - New function/class → likely `feat`
   - Modified existing logic → likely `fix` or `refactor`
   - Only comments/docs changed → `docs`
   - Only tests → `test`
   - Build/config files → `chore` or `ci`

2. **Determine the scope** from the directory structure of changed files:
   - `src/auth/login.ts` → scope: `auth`
   - `packages/api/routes/` → scope: `api`
   - Root-level config → omit scope

3. **Write the description** from what actually changed, not what the file is called.

**Example:**
Given a diff showing `validateToken()` now checks expiry:
```
fix(auth): check token expiry in validateToken

Previously, tokens were accepted even after expiry if the signature
was valid. This adds explicit expiry validation before returning the
access payload.

Closes #214
```



## .gitignore Generation

When the user asks for a `.gitignore` for their project, ask for the **stack** (if not provided), then generate a comprehensive file. Common patterns:

```gitignore
# Python
__pycache__/
*.pyc
*.pyo
.env
venv/
.venv/
dist/
build/
*.egg-info/
.pytest_cache/

# Node.js
node_modules/
dist/
.env
.env.local
*.log
.DS_Store

# General
.DS_Store
Thumbs.db
*.log
*.tmp
.idea/
.vscode/
*.swp
```

Always include a section for the specific framework (e.g., Next.js adds `.next/`, Django adds `db.sqlite3`, etc.).



## Tag & Release Workflow

```bash
# Create an annotated tag (recommended over lightweight tags)
git tag -a v1.2.0 -m "Release v1.2.0: Add OAuth2 login, fix cart persistence"

# Push the tag to remote
git push origin v1.2.0

# Push all local tags at once
git push origin --tags

# List all tags
git tag --list --sort=-version:refname

# Delete a tag (local + remote)
git tag -d v1.2.0
git push origin :refs/tags/v1.2.0
```



## Squash & Rebase Workflow

For cleaning up a messy branch before merging:

```bash
# Interactive rebase to squash last N commits
git rebase -i HEAD~N
# In the editor: change 'pick' to 'squash' (or 's') for commits to merge
# The first commit stays as 'pick', subsequent ones become 'squash'

# After editing conflicts during rebase:
git add <resolved_file>
git rebase --continue

# To abort a rebase and return to original state:
git rebase --abort
```

> ⚠️ **Warning:** Rebase rewrites history. Only rebase commits that have NOT been pushed to a shared remote branch (or only exist on your fork). Never rebase `main`.

For branching strategies (feature branches, gitflow, trunk-based), see `references/branching-strategies.md`.
For extended commit conventions and scopes, see `references/commit-conventions.md`.