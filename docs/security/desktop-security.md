# Desktop security and local threat model

MiniSOC desktop mode is designed for trusted single-user or single-workstation deployments. It is more secure than the old plain-JSON desktop config path, but it is not equivalent to a server-side secret management platform.

## Where desktop config lives

Electron stores desktop runtime config in the application `userData` directory:

- Windows packaged-build example: `%APPDATA%\MiniSOC\desktop-config.json`

The Admin runtime panel exposes the exact active path at runtime.

## What is protected at rest

When Electron `safeStorage` is available, MiniSOC encrypts these fields before writing them to disk:

- JWT signing secret
- seeded admin password
- Groq API key
- Gemini API key
- Wazuh API password

Encrypted values are stored with an `enc:` prefix.

## What changed

Previous desktop builds could leave sensitive values in plain JSON. Desktop config now routes secret writes through Electron and uses OS-backed encryption when available.

## First-run behavior

Desktop mode now starts with setup incomplete and routes the operator through `/setup` before normal login. The setup flow:

- initializes or rotates the seeded admin password
- saves runtime integration settings
- verifies secure storage availability
- restarts the embedded backend after saving

The desktop seed path now re-applies the configured admin password during desktop startup, so the setup flow is effective.

## Important limitations

### 1. Backend process environment exposure

Electron still starts the local FastAPI runtime with secrets in process environment variables. That means a same-user local process with enough access could still observe them.

### 2. Same-user malware is out of scope

OS-backed secret storage helps protect secrets at rest, but it does not protect against malware running as the same logged-in user.

### 3. WebSocket auth uses short-lived tickets

The renderer now requests a one-time WebSocket ticket through the authenticated REST API and sends it via the `Sec-WebSocket-Protocol` header. Tickets are scoped to the current user, expire quickly, and are consumed on first use. This removes bearer tokens from WebSocket query strings, but the desktop host should still be treated as trusted.

### 4. Secure storage fallback is debug-only

If `safeStorage` is unavailable, MiniSOC blocks secure desktop setup unless you explicitly opt into insecure debugging with:

```bash
MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE=1
```

Do not distribute builds that rely on that flag.

When insecure fallback is enabled, secrets can be written so local debugging can proceed, but they are not protected at rest by the operating system.

## Release-candidate security boundary

This release is intended as a Windows desktop release candidate for trusted analyst workstations. It is not yet an enterprise managed endpoint product because it still lacks code signing, auto-update infrastructure, remote attestation, and a hardened external secret manager.

## Recommended operational posture

MiniSOC desktop mode is appropriate for:

- analyst workstations
- demos
- lab environments
- self-hosted single-operator deployments

Prefer the web deployment model and external secret management if you need:

- stronger workstation isolation
- multi-user access
- centralized secret rotation
- enterprise-grade desktop hardening
