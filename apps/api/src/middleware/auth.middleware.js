import { getExpectedAdminSecret } from '../config/env.js';

/**
 * Lightweight admin authentication middleware.
 *
 * Checks `x-admin-secret` header (or `Authorization: Bearer <secret>`).
 * Set ADMIN_SECRET in .env / .env.production.
 */
export function requireAdmin(req, res, next) {
  const secret = getExpectedAdminSecret();

  if (!secret) {
    return res.status(503).json({
      error: 'Admin not configured',
      hint: 'Set ADMIN_SECRET in your .env file.',
    });
  }

  const header = req.headers['x-admin-secret'];
  const bearer = (req.headers['authorization'] || '').replace(/^Bearer\s+/i, '').trim();
  const cookieHeader = req.headers.cookie || '';
  const cookieMatch = cookieHeader.match(/(?:^|;\s*)pd_admin=([^;]+)/);
  const cookieVal = cookieMatch ? decodeURIComponent(cookieMatch[1]).trim() : '';
  const querySecret = (req.query?.secret || req.query?.admin_secret || '').toString().trim();

  const token = header || bearer || cookieVal || querySecret;

  if (!token || token !== secret) {
    return res.status(401).json({
      error: 'Unauthorized',
      hint: 'Provide valid admin credentials via x-admin-secret header, Bearer token, cookie, or ?secret= query parameter.',
    });
  }

  next();
}
