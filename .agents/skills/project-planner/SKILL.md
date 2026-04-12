---
name: project-planner
description: |
  Use this skill to help users plan, blueprint, and roadmap new projects.  It generates structured project phases, task breakdowns, technology recommendations,  and visual Mermaid roadmaps. Use this skill whenever the user mentions  "starting a new project", "planning an app", "creating a roadmap",  "blueprint needed", or asks for help organizing project tasks and timelines.
---

> Load "references/tech_stack_recommendations.md" and "templates/blueprint_schema.json" before proceeding.



# Project Planner Skill

A comprehensive tool for orchestrating project discovery, design, and execution.

## Core Workflow

1.  **Discovery**: Extract project goals, constraints, and target audience. Use `documentation-distiller` if there are existing specs.
2.  **Tech Stack Selection**: Recommend technologies based on project requirements (refer to `references/tech_stack_recommendations.md`).
3.  **Blueprinting**: Generate a structured JSON/YAML representation of the project following `templates/blueprint_schema.json`.
4.  **Roadmapping**: Produce a visual Mermaid Gantt chart or timeline in Markdown.
5.  **Task Delegation**: Suggest which existing skills should be used for specific tasks (e.g., `boilerplate-architect` for setup, `schema-designer` for DB).

## Example Commands
- "Plan a new AI-powered mobile app for fitness tracking."
- "Create a blueprint for a microservices-based e-commerce platform."
- "What's the best tech stack for a real-time collaboration tool?"
- "Generate a 3-month roadmap for my MVP."

## Integration with Other Skills
- **Architecture**: Delegate to `boilerplate-architect`.
- **Database**: Delegate to `schema-designer`.
- **Documentation**: Delegate to `pfe-rapport-generator` for final reports.
- **Visualization**: Use `data-visualization` for advanced charts.