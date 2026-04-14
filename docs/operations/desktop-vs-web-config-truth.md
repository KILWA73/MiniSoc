# Desktop vs Web Config Truth

## Desktop Mode Truth
- Electron secure config is authoritative for bootstrap, runtime integration values, and secrets.
- Backend runs with Electron-resolved environment variables.
- Admin integration APIs in desktop mode expose config as read-only for desktop-owned integrations.
- Enable/disable changes for desktop-owned integrations must occur through desktop runtime flow.

## Web Mode Truth
- Backend environment is authoritative for bootstrap startup defaults.
- Integration DB is authoritative for mutable integration settings and encrypted secrets after bootstrap.
- Admin integration APIs can update config/secrets and toggle integrations.

## Operator Guidance
- If `config_owner` is `electron-secure-config`, use Desktop Runtime panel and restart flow.
- If `config_owner` is `runtime-integration-db`, use Integration Control Plane save/toggle actions.
- Treat `secret_flags` as presence indicators only; secret material is intentionally never returned.
