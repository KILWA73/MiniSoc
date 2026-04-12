---
name: docker-orchestrator
description: |
  Manage containerized environments and coordinate multi-service sync.  Trigger with "create a docker-compose", "dockerize this app", or "fix this Dockerfile".
---

# Docker Orchestrator

## Workflow
1. **Analyze Requirements:** Determine which services are needed (App, DB, Cache, Worker, Mailpit).
2. **Write Dockerfile:** Create minimal, multi-stage Dockerfiles utilizing Alpine or slim images to reduce attack surfaces.
3. **Write docker-compose.yml:** Network the services securely, mapping ports locally and establishing volume persistence for databases.
4. **Healthchecks:** Implement `healthcheck` commands to ensure services only boot when their dependencies (like MySQL) are strictly ready to accept connections.