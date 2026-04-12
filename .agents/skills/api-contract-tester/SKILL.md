---
name: api-contract-tester
description: |
  Ensure backend responses exactly match OpenAPI schemas and reject contract drift.  Trigger when the user asks to "document this endpoint", "write API tests",  or "check my JSON response".
---

> Load "templates/openapi-spec-stub.yaml" before proceeding.



# API Contract Tester

## Workflow
1. **Define the Contract:** Read or generate the OpenAPI 3.0 YAML/JSON specification for the endpoint.
2. **Identify Drift:** Compare the provided controller response array/object against the specification.
3. **Generate Tests:** Write assertion tests (e.g., PHPUnit/Pest or Jest/Supertest) that structurally validate the JSON schema, not just the hardcoded values.
4. **Enforce Types:** Warn if a previously nullable field is suddenly required, or if a string changed to an integer.