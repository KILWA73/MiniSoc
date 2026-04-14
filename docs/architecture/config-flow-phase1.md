# Phase 1 Config Flow Map

This map documents current MiniSOC config flow and the target ownership model for Phase 1.

## Current Flow

```mermaid
flowchart LR
  electronConfig[ElectronSecureConfig] --> resolvedEnv[ResolvedRuntimeEnv]
  resolvedEnv --> backendSettings[BackendSettings]
  backendSettings --> runtimeService[RuntimeService]
  backendSettings --> desktopAdminView[DesktopConfigAdminView]
  backendSettings --> integrationDefaults[IntegrationDefaultsFromSettings]
  integrationDb[IntegrationConfigDB] --> integrationService[IntegrationControlService]
  integrationDefaults --> integrationService
  runtimeService --> runtimeApi[RuntimeAPIStatus]
  desktopAdminView --> adminApi[AdminDesktopConfigAPI]
  integrationService --> adminApi
  adminApi --> adminUi[AdminRuntimePanels]
```

## Overlap/Conflict Inventory (Before Cleanup)
- Integration config in desktop mode was read from Electron-backed settings, while enabled state could still come from DB rows.
- Desktop-mode integration toggle endpoint still wrote DB enablement, creating dual ownership.
- Admin runtime surfaces communicated mode but not an explicit owner contract.

## Target Ownership (Phase 1)
- Desktop mode:
  - Bootstrap config owner: `electron-secure-config`
  - Runtime integration config owner: `electron-secure-config`
  - Secrets owner: `electron-secure-config`
  - DB role: status/check telemetry only
- Web mode:
  - Bootstrap config owner: `backend-environment`
  - Runtime integration config owner: `runtime-integration-db` (initialized from settings defaults)
  - Secrets owner: `runtime-integration-db` (encrypted at rest)

## Field Categories
- Bootstrap config: startup-critical backend runtime values.
- Runtime integration config: operational endpoints/options for integrations.
- Sensitive secrets: write/update only, never returned raw.
- UI-safe projection: redacted flags + ownership + health metadata.
