---
name: component-architecture
description: |
  Use this skill to enforce Atomic Design and guarantee high reusability when  creating or refactoring UI components. Trigger when the user says "design a  frontend", "build components", "architect this dashboard", or when working  on any complex marketplace UI. It ensures UI code is rigidly separated into  Atoms, Molecules, and Organisms instead of monolithic files.
---

> Load "references/atomic-principles.md" before proceeding.



# Component Architecture & Atomic Design

## Workflow

1. **Deconstruct**: Break the UI request down into Atoms (buttons, inputs), Molecules (search bars, cards), and Organisms (headers, product grids).
2. **Prop Drilling Prevention**: Ensure components receive the minimum required props. Lift state appropriately.
3. **Scaffold**: Create files in strict directories (`/atoms/`, `/molecules/`, `/organisms/`).
4. **Implement**: Write code prioritizing reusability (e.g. forwardRef, dynamic styling classes, generic typing).

## Rules
- **NEVER** build a 300+ line UI monolith.
- Separations of concerns: UI in component, logic in custom hooks.
- Consult `references/atomic-principles.md` for taxonomy disputes.