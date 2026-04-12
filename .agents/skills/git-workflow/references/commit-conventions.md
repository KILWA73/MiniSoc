# Commit Conventions Reference

This guide outlines the standard Conventional Commits spec used by the `git-workflow` skill.

---

## 1. Format

```
<type>(<scope>): <subject>
<BLANK LINE>
<body>
<BLANK LINE>
<footer>
```

* `type` (required): The category of change.
* `scope` (optional): The specific module or area affected.
* `subject` (required): A short summary in the imperative tense.
* `body` (optional): Detailed explanation of the motivation and changes.
* `footer` (optional): Ticket references or BREAKING CHANGE notes.

---

## 2. Types

| Type       | Description                                                                                     | SemVer Bump |
| ---------- | ----------------------------------------------------------------------------------------------- | ----------- |
| `feat`     | A new feature                                                                                   | MINOR       |
| `fix`      | A bug fix                                                                                       | PATCH       |
| `docs`     | Documentation changes only                                                                      | none        |
| `style`    | Changes that do not affect the meaning of the code (white-space, formatting, missing cols, etc) | none        |
| `refactor` | A code change that neither fixes a bug nor adds a feature                                       | none        |
| `perf`     | A code change that improves performance                                                         | PATCH       |
| `test`     | Adding missing tests or correcting existing tests                                               | none        |
| `chore`    | Changes to the build process or auxiliary tools and libraries (e.g., dependency updates)        | none        |
| `ci`       | Changes to CI configuration files and scripts                                                   | none        |
| `revert`   | Reverts a previous commit                                                                       | none        |

---

## 3. Scope Examples

Scopes should be short noun strings representing the component changed.
- `(auth)`
- `(ui)`
- `(db)`
- `(api)`
- `(deps)`

---

## 4. Subject Rules

1. **Use imperative mood:** "add feature" not "added feature" or "adds feature"
2. **Don't capitalize the first letter**
3. **No period (`.`) at the end**
4. **Keep it under 50 characters**

---

## 5. Body Rules (Optional)

1. Use when the commit requires explanation of *why* it was done, not just *what* changed.
2. Wrap at 72 characters.
3. Separate from the subject by a blank line.

---

## 6. Footer Rules (Optional)

1. **Breaking Changes:** Must start with `BREAKING CHANGE: ` followed by a space and description. This indicates a MAJOR version bump.
2. **Ticket References:** `Closes #123`, `Fixes JIRA-456`.

---

## 7. Examples

### Minimal
```
docs: correct spelling of CHANGELOG
```

### With Scope
```
feat(lang): add Polish language
```

### With Body and Ticket
```
fix(api): handle missing user agent header

Previously, the API would crash with a KeyError if the client did not send a
User-Agent header. This change defaults the header to "Unknown".

Fixes #145
```

### Breaking Change
```
refactor(core): remove deprecated DatabaseConnector class

BREAKING CHANGE: The DatabaseConnector class has been completely removed. Use
the new PoolManager instead.
```
