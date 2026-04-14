# Auth and Session Lifecycle Contract

This document defines the authoritative token/session lifecycle for MiniSOC Phase 4 hardening.

## Session States
- `issued`: login succeeded and access token + DB session row are created.
- `active`: token is unexpired and matching DB session is not revoked and not expired.
- `revoked`: DB session has `revoked_at` set and cannot authorize requests.
- `expired`: token `exp` passed or DB session `expires_at` passed.
- `terminated`: logout current-session path revoked the current access-session.

## JWT Contract
- Required access-token claims:
  - `sub` (user id)
  - `jti` (session id / token id)
  - `exp` (UTC expiry)
  - `role` (informational claim; backend authorization uses DB-backed current user role)
- Access token TTL source:
  - `ACCESS_TOKEN_EXPIRE_MINUTES` from backend settings.

## DB Session Contract (`auth_sessions`)
- Access requests are authorized only when:
  - session row exists for token `jti`
  - `kind == "access"`
  - `revoked_at is null`
  - `expires_at > now(UTC)`
- WebSocket ticket authorization is valid only when:
  - `kind == "ws_ticket"`
  - active by same expiry/revocation criteria
  - consumed one-time (revoked immediately on successful consume)

## Endpoint Behavior Contract

### `POST /api/auth/login`
- On success:
  - creates access token and `auth_sessions` row
  - returns:
    - `access_token`
    - `token_type`
    - `expires_at` (ISO8601 UTC)
    - `expires_in_seconds`
    - `session_jti`
    - `user`
- On invalid credentials: `401`
- On inactive account: `403`

### `GET /api/auth/me`
- Returns current authenticated user when token + session are active.
- Returns `401` for invalid/expired/revoked credentials.

### `POST /api/auth/logout`
- Revokes current access-session identified by current token `jti`.
- Scope is current-session only.
- Returns success response even when already revoked.

### `POST /api/auth/ws-ticket`
- Requires active authenticated access-session.
- Returns one-time ticket with short TTL metadata:
  - `ticket`
  - `expires_at`
  - `expires_in_seconds`

## Frontend Contract Expectations
- Treat `401/403` as auth failures requiring local session termination.
- Do not treat transient network/backend errors on `/auth/me` as immediate logout.
- Prefer revoke-aware logout path for user-initiated sign-out.

## Security Notes
- Role checks are performed against DB-backed user role, not solely JWT `role` claim.
- One-time websocket tickets are revocable and short-lived by design.
