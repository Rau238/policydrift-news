# NewsFree365 API Authentication Flow

## 1. Token Issuance
- **Admin Login (`POST /api/admin/auth` in `apps/admin`)**: Validates the submitted admin secret against `ADMIN_SECRET` (or `INSIGHTS_ADMIN_SECRET`) using timing-safe comparison. On success, it issues an HMAC-SHA256 signed session token (`<timestamp>.<hmac_signature>`, valid for 24 hours).
- **JWT Support**: `apps/api` also accepts HS256 JWTs signed with `process.env.JWT_SECRET` (falling back to `ADMIN_SECRET`).

## 2. Frontend Storage
- Stored in an **`httpOnly` cookie** named `pd_admin` (with `sameSite: 'lax'`, `path: '/'`, `maxAge: 86400`, and `secure: true` on HTTPS).

## 3. Attaching Tokens to Requests
- **Via Next.js Proxy (`/api/admin/*`, `/api/backend/*`, `/api/rss/*`)**: The browser sends the `pd_admin` cookie automatically; the Next.js route verifies it and injects `x-admin-secret` when forwarding to `newsfree365-api`.
- **Direct API Calls**: Send `Authorization: Bearer <token>` or `x-admin-secret: <secret>`, or include the `pd_admin` / `token` cookie with `credentials: 'include'`.

## 4. Auth Error Codes (`401` / `403`)
All auth errors use the unified envelope:
```json
{
  "error": {
    "code": "<machine_code>",
    "message": "<human_message>"
  }
}
```
- `no_token` (`401`): No token or secret was provided.
- `invalid_token_format` (`401`): `Authorization` header was present but did not match `Bearer <token>`.
- `token_expired` (`401`): JWT `exp` or HMAC session timestamp (>24h) has expired.
- `invalid_token` (`401`): Signature verification failed or token is malformed.
- `insufficient_role` (`403`): Authenticated user lacks the required role.

## 5. Manual Testing with `curl`
```bash
# Public health check
curl -i http://127.0.0.1:4050/api/health

# Verify token
curl -i -H "Authorization: Bearer <your_token>" http://127.0.0.1:4050/api/auth/verify

# Missing token (401 no_token)
curl -i http://127.0.0.1:4050/api/auth/verify
```
