# 401 Unauthorized Audit: NewsFree365 Admin ↔ `newsfree365-api`

**Date:** 2026-12-07  
**Scope:** Read-only inspection of `apps/admin` (Next.js) and `apps/api` (Express) authentication, token handling, and proxy/direct-fetch patterns.

---

## 1. Frontend Side (`apps/admin` Next.js)

### Shared API Client
- **Status:** **None exists.** `apps/admin/lib/` contains only `admin-auth.ts`, `site.ts`, `social-copy.ts`, and `utils.ts`. There is no shared `axios` instance or `fetch` wrapper that attaches `Authorization: Bearer <token>` or `x-admin-secret`.
- **Token Storage:** `pd_admin` is stored as an **`httpOnly: true` cookie** set by `POST /api/admin/auth` (`apps/admin/app/api/admin/auth/route.ts`). Client-side JavaScript cannot read `pd_admin` (`document.cookie` cannot access it).
- **Proxy Routes:**
  - `/api/admin/[...path]/route.ts` — checks `isAdminRequestAuthed(req, cookies())`, then injects `x-admin-secret: getAdminMasterSecret()` when proxying to `apps/api`.
  - `/api/backend/[...path]/route.ts` — same pattern.
  - `/api/rss/[...path]/route.ts` — same pattern for non-GET or authed GET.

### Direct-to-Backend `fetch()` Calls (Bypassing Next.js Proxy)
Many admin pages define `const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050'` and call `fetch(\`${API_BASE}/...\`)` **directly from the browser**:
- `apps/admin/app/admin/page.tsx` (line 110: `fetch(\`${API_BASE}/api/admin/health\`)` — **no `credentials: 'include'`, no `Authorization` header, no `x-admin-secret`**)
- `apps/admin/app/countries/health/page.tsx` (lines 49–50)
- `apps/admin/app/countries/pending/page.tsx` (lines 27, 44)
- `apps/admin/app/countries/import/page.tsx` (uses `credentials: 'include'`)
- `apps/admin/app/countries/page.tsx` (uses `credentials: 'include'`)
- `apps/admin/app/countries/[code]/page.tsx` & `[code]/edit/page.tsx` (uses `credentials: 'include'`)
- `apps/admin/app/relationships/**` (`page.tsx`, `audit/page.tsx`, `new/page.tsx`, `[pair]/edit/page.tsx`)
- `apps/admin/app/security/page.tsx`
- `apps/admin/app/summits/page.tsx`

---

## 2. Backend Side (`apps/api`)

### Authentication Middleware
- **Primary middleware:** `apps/api/src/middleware/auth.middleware.js` (`requireAdmin`, `requireRole`).
- **Token extraction:** Checks `x-admin-secret` header, `Authorization: Bearer <token>` (strips `Bearer ` prefix), `pd_admin` cookie, and `?secret=` / `?admin_secret=` query parameter.
- **Secret loading:** `getExpectedAdminSecret()` in `apps/api/src/config/env.js` reads `ADMIN_SECRET` / `INSIGHTS_ADMIN_SECRET` (with fallback `'Raunak@123'`). `.env.development` has `ADMIN_SECRET=Raunak@123`.
- **Token expiry:** `apps/admin` HMAC session tokens expire after 24 hours (`24 * 60 * 60 * 1000` ms).
- **Duplicate route-level middleware:**
  - `apps/api/src/modules/countries/country.routes.js` (lines 5–35) defines its own local `requireRole()` that **only** checks `token !== secret` (does **not** verify HMAC session tokens).
  - `apps/api/src/modules/summits/summits.routes.js` (lines 5–35) defines its own local `requireRole()` that **only** checks `token !== secret` (does **not** verify HMAC session tokens).

---

## 3. Network Trace (Curl Reproduction)

Calling `GET http://127.0.0.1:4050/api/admin/health` directly (simulating `apps/admin/app/admin/page.tsx:110` which omits credentials and headers):

```http
GET /api/admin/health HTTP/1.1
Host: 127.0.0.1:4050
```

**Response:**
```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8
Content-Length: 143
```

---

## 4. Root Cause Summary

| Layer | Issue | Impact |
| :--- | :--- | :--- |
| **Frontend (`apps/admin`)** | Pages call `${API_BASE}/api/...` directly from the browser instead of `/api/backend/...` or `/api/admin/...` | Browser never sends `x-admin-secret`; `pd_admin` is `httpOnly` and not sent when `credentials: 'include'` is omitted or across `localhost` vs `127.0.0.1` |
| **Backend (`apps/api`)** | `country.routes.js` and `summits.routes.js` use local `requireRole()` that only accepts raw `ADMIN_SECRET`, not HMAC `pd_admin` session tokens | Even with `credentials: 'include'`, `pd_admin` cookie (`timestamp.hmac`) is rejected with `401 Unauthorized` |

**Single Most Likely Root Cause:**
Admin client pages bypass the Next.js `/api/admin/*` and `/api/backend/*` proxy routes (which inject `x-admin-secret`) and instead `fetch()` `API_BASE` directly from the browser without credentials or with an HMAC `pd_admin` cookie that duplicated backend `requireRole()` handlers reject.
