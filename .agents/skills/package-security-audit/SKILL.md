---
name: package-security-audit
description: |
  Real-time vulnerability scanning during dependency installation. Trigger manually with "audit my packages", "scan my dependencies", "check for CVEs", or automatically after a major "npm install" or "pip install" session. Prevents bringing known CVEs into the project. Works with npm, pip, composer, cargo, and Go modules.
---

# Package Security Audit

> ⚠️ **Business Impact:** Supply-chain attacks through vulnerable dependencies have caused
> major breaches (Log4Shell CVE-2021-44228 affected millions of Java apps, XZ Utils backdoor 2024
> nearly compromised OpenSSH globally). Most affected companies didn't know they had the package.
> Automated scanning takes 30 seconds and can prevent a catastrophic breach.

---

## Step 1 — Run the Scanner

### npm / Node.js

```bash
# Full audit with JSON output for programmatic processing
npm audit --json 2>/dev/null | python -c "
import json, sys
data = json.load(sys.stdin)
vulns = data.get('vulnerabilities', {})
critical = [k for k,v in vulns.items() if v.get('severity') == 'critical']
high = [k for k,v in vulns.items() if v.get('severity') == 'high']
print(f'Critical: {len(critical)} | High: {len(high)} | Total: {len(vulns)}')
for name in critical: print(f'  🔴 CRITICAL: {name}')
for name in high[:10]: print(f'  🟠 HIGH: {name}')
"

# Quick human-readable summary
npm audit --audit-level=moderate
```

### Python / pip

```bash
# pip-audit — the official PyPA tool
pip install pip-audit -q
pip-audit --format=json 2>/dev/null | python -c "
import json, sys
data = json.load(sys.stdin)
for dep in data.get('dependencies', []):
    for vuln in dep.get('vulns', []):
        severity = vuln.get('fix_versions', ['?'])
        print(f'  {dep[\"name\"]} — {vuln[\"id\"]} — Fix: {severity}')
" || pip-audit  # fallback to console output

# Also check with safety (covers more CVE databases)
pip install safety -q && safety check
```

### PHP / Composer

```bash
composer audit --format=json | python -c "
import json, sys
data = json.load(sys.stdin)
advisories = data.get('advisories', {})
for pkg, advs in advisories.items():
    for adv in advs:
        print(f'  {pkg}: {adv[\"title\"]} — CVE: {adv.get(\"cve\", \"N/A\")}')
"
```

### Rust / Cargo

```bash
cargo install cargo-audit
cargo audit --json | python -c "
import json, sys
data = json.load(sys.stdin)
for vuln in data.get('vulnerabilities', {}).get('list', []):
    pkg = vuln['package']['name']
    adv = vuln['advisory']
    print(f'  🔴 {pkg}: {adv[\"title\"]} — {adv[\"id\"]}')
"
```

---

## Step 2 — Analyze & Triage

For each vulnerability found:

1. **Direct vs. transitive dependency?**
   - Direct (`package.json` / `requirements.txt`) → fix immediately, you control it
   - Transitive (dependency of a dependency) → harder to fix, may need `resolutions`/overrides

2. **Is the vulnerable code path reachable?**
   - e.g., A XSS vulnerability in an HTML-rendering library you never render HTML with
   - If not reachable: document the finding, accept the risk, revisit in 30 days

3. **Severity context:**
   - 🔴 Critical / High → fix before next deploy
   - 🟠 Moderate → fix within this sprint
   - 🟡 Low → add to tech debt backlog

---

## Step 3 — Remediation Patterns

### Upgrade Direct Dependency

```bash
# npm — upgrade specific package
npm install package-name@latest

# pip — upgrade specific package
pip install --upgrade package-name

# Composer
composer update vendor/package
```

### Override a Transitive Dependency (if direct upgrade not possible)

```json
// package.json — force a safe version of a nested dependency
{
  "overrides": {
    "lodash": ">=4.17.21",
    "nth-check": ">=2.0.1"
  }
}
```

```toml
# Cargo.toml — patch a transitive dependency
[patch.crates-io]
vulnerable-crate = { version = ">=1.2.3" }
```

```json
// Python — constraints.txt (use with pip install -c constraints.txt)
// constraints.txt:
safe-package>=2.0.0
```

### Pin Versions for Stability After Fixing

```bash
# npm — generate a lockfile after all updates
npm install && npm audit  # verify clean

# pip — pin all current versions
pip freeze > requirements.txt

# Check lockfile into version control
git add package-lock.json requirements.txt
git commit -m "chore(deps): fix security vulnerabilities from audit"
```

---

## Step 4 — Automate Going Forward

```yaml
# GitHub Actions — run audit on every push
name: Security Audit
on: [push, pull_request]
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: npm audit
        run: npm ci && npm audit --audit-level=high
      - name: pip-audit
        run: pip install pip-audit && pip-audit
```

---

## Output Format

```
## Package Security Audit — <project name>

### Scan Results
- **Date:** YYYY-MM-DD
- **Tool:** npm audit / pip-audit / composer audit / cargo audit
- **Total vulnerabilities:** N (X Critical, Y High, Z Moderate)

### Critical & High Priority Fixes
| Package | Version | Severity | CVE | Fix |
|---|---|---|---|---|
| package-name | 1.0.0 | 🔴 Critical | CVE-XXXX-XXXX | Upgrade to ≥1.2.3 |

### Remediation Applied
[List of commands run and their outcome]

### Residual Risk (Accepted)
[Any transitive vulnerabilities not yet fixable, with justification and review date]

### Next Scan
Recommend scheduling: `npm audit` / `pip-audit` on every CI run.
```

---

## Constraints

- **NEVER auto-apply `--force`** without explicit user permission — it can introduce breaking changes
- **Always check for breaking changes** before upgrading a major version (check the CHANGELOG)
- For transitive-only vulnerabilities where a fix will break app functionality, document the accepted risk with a scheduled review date