---
name: batch
description: |
  Use this skill to orchestrate large-scale changes (e.g., framework migrations,  widespread refactoring) across 5-30 units simultaneously. Trigger this whenever  the user says "/batch", "parallelize this", "migrate all these files", or  provides a directory with many files that need the exact same transformation.  It uses a scatter-gather pattern to heavily leverage parallel subagent execution.
---

# Batch & Parallel Implementation

## Workflow

1. **Analyze Target**: Identify the full set of files or units that need modification.
2. **Define the Transformation**: Clearly articulate what must change in each file (the prompt for the subagent).
3. **Scatter**: Use `scripts/orchestrator.py` to divide the targets into batches and spawn concurrent subagents.
4. **Gather & Merge**: Wait for subagents to complete, handle any conflict resolution, and summarize.

## Execution

```bash
# Run the orchestrator with target directory and transformation prompt
python scripts/orchestrator.py --target ./src/components --prompt "Convert to React functional components" --concurrency 5
```

Always present a final summary of success/fail counts for the batch task.