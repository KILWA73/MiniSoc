---
name: simplify
description: |
  An automated refactoring workflow utilizing a triple-agent system to improve code reuse, memory efficiency, and structural quality. Trigger with "/simplify", "refactor this module", "make this code cleaner", "optimize this function", "reduce complexity", or "this code is too long / duplicated / slow".
---

# Simplify & Refactor

## When to Use This Skill

Use this skill when the user provides source code (pasted or file path) with one of these problems:
- **Duplication**: The same logic appears in 2+ places
- **Complexity**: Functions over 40 lines, deeply nested conditionals, or O(n²)+ loops
- **Memory issues**: Objects held in memory too long, large lists rebuilt on every iteration
- **Structural smell**: God objects, functions doing 5 different things, unclear naming

**Do NOT activate for:**
- A single typo fix or minor variable rename (do that directly)
- Style-only changes with no correctness or performance impact
- Architecture debates without actual code to refactor

---

## Triple-Agent Workflow

Act as the **general contractor** and run the three agents **sequentially** — never in parallel, never merged into one step.

### Agent 1: Analyzer (`agents/analyzer.md`)

**Target:** Structural weaknesses, efficiency problems, duplication.

**Scope constraint:** The Analyzer must produce a **numbered refactoring plan** with a **maximum of 8 items**. Each item must include:
1. The exact location (file, function name, lines if known)
2. The problem type (duplication / complexity / memory / structure)
3. A one-sentence description of the fix required

**The Analyzer must NOT write any code.** Analysis only.

**Success criterion:** A numbered list of concrete, actionable refactoring targets that a senior engineer would agree with.

---

### Agent 2: Refactorer (`agents/refactorer.md`)

**Target:** Implement the Analyzer's plan, one item at a time.

**Constraints:**
- Implement plan items **in priority order** (highest-impact first)
- **Stop and report** if any item would change external API or function signatures — flag it to the user before proceeding
- **Do not refactor items not on the plan** — scope creep is forbidden
- Produce clean, readable diffs showing before/after for each change

**Success criterion:** Each refactored function/module is shorter, simpler, and passes a basic mental trace on at least one happy-path and one edge-case input.

---

### Agent 3: Reviewer (`agents/reviewer.md`)

**Target:** Validate correctness and improvement of the Refactorer's output.

**Review checklist:**
1. Does each change maintain functional equivalence? (trace inputs/outputs)
2. Was the Big-O complexity actually improved (or at minimum not worsened)?
3. Were any external interfaces (function signatures, return types) changed without authorization?
4. Does the refactored code handle edge cases the original handled?
5. Is the code measurably shorter, more readable, or faster?

**Output:** Either:
- ✅ `LGTM — Approved` with a 2-sentence summary of improvements
- ❌ `Rejected — [reason]` with specific line references and required fixes

---

## Execution Protocol

```
1. Receive code from user
2. Spawn Analyzer → get numbered plan (max 8 items)
3. Present plan to user → ask "Approve this plan to proceed?"
4. On approval: Spawn Refactorer with the plan
5. Spawn Reviewer with [original code + refactored code + plan]
6. If Reviewer approves: Present final code + summary of changes
7. If Reviewer rejects: Return to Refactorer with specific objections (max 2 retry cycles)
```

**Convergence rule:** If the Reviewer rejects after 2 retry cycles, stop and present both versions to the user with an explanation of the disagreement. Do not loop indefinitely.

---

## Output Format

After successful completion, present:

```
## Refactoring Complete

### Changes Made
[Numbered list matching the Analyzer's plan — what was done]

### Metrics
- Lines before: N | Lines after: M (Δ = -X)
- Duplicated blocks removed: N
- Complexity improvements: [O(n²)→O(n) in function_name, etc.]

### Reviewer Sign-off
✅ LGTM — [2-sentence summary]
```