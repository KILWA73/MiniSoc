---
name: documentation-distiller
description: |
  Creating project-specific "Quick Start" guides from massive library documentations. Trigger when the user asks "summarize this library", "how do I get started with this package?",  or "distill this documentation".
---

# Documentation Distiller

## Workflow
1. **Source Analysis:** Quickly scan the provided documentation or library structure for the core installation and usage patterns.
2. **Contextual Pruning:** Remove fluff, generic examples, and obscure configurations that aren't relevant to common project needs.
3. **Actionable Summary:** Output a "3-Minute Quick Start" guide consisting of:
    - Installation command.
    - Basic initialization code.
    - Most common API call or usage pattern.
    - Common "gotchas" or pitfalls.
4. **Reference Links:** Provide links back to the full documentation for deep dives.