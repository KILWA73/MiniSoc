---
name: service-pattern-generator
description: |
  Decouple logic into Service and Repository layers to keep controllers thin.  Trigger when the user asks to "refactor this controller", "build a service class",  or "implement the repository pattern".
---

> Load "references/thin-controller-examples.md" before proceeding.



# Service Pattern Generator

## Workflow
1. **Analyze Controller:** Extract all validation, business logic, and database queries from the HTTP transport layer.
2. **Create Repository Layer:** Move raw queries/Eloquent calls into a dedicated Repository to abstract the database.
3. **Create Service Layer:** Move the core business rules (e.g., calculating totals, firing events) into a Service class that calls the Repository.
4. **Wire Controller:** Update the controller to only handle HTTP Request/Response mapping and invoke the Service via Dependency Injection.

## Output Format
Clean, well-typed PHP/TS classes for the Controller, Service, and Repository.