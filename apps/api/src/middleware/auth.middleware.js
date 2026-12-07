import crypto from 'crypto';
import { getExpectedAdminSecret } from '../config/env.js';
import { AUTH_ERROR_CODES } from '../constants/authErrors.js';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError.js';

const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;

function logAuthFailure(req, { tokenPresent, source, reason }) {
  console.warn('[auth] 401', {
    endpoint: req.originalUrl || req.url,
    tokenPresent: tokenPresent ? 'yes' : 'no',
    source: source || 'none',
    reason,
  });
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

/**
 * Extract token from Authorization header (Bearer <token>), x-admin-secret,
 * cookies (token / pd_admin), or query (?secret=).
 */
export function extractAuthToken(req) {
  const authHeader = req.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.trim().length > 0) {
    const match = authHeader.trim().match(/^Bearer\s+(.+)$/i);
    if (!match) {
      return { token: null, source: 'header', formatError: true };
    }
    return { token: match[1].trim(), source: 'header', formatError: false };
  }

  const xAdminSecret = req.headers?.['x-admin-secret'];
  if (typeof xAdminSecret === 'string' && xAdminSecret.trim().length > 0) {
    return { token: xAdminSecret.trim(), source: 'header', formatError: false };
  }

  const cookies = req.cookies || parseCookies(req.headers?.cookie);
  const cookieToken = (cookies.token || cookies.pd_admin || '').trim();
  if (cookieToken) {
    return { token: cookieToken, source: 'cookie', formatError: false };
  }

  const querySecret = (req.query?.secret || req.query?.admin_secret || '').toString().trim();
  if (querySecret) {
    return { token: querySecret, source: 'query', formatError: false };
  }

  return { token: null, source: 'none', formatError: false };
}

export function extractAdminToken(req) {
  return extractAuthToken(req).token;
}

/**
 * Sign an HS256 JWT without external dependencies.
 */
export function signJwtHs256(payload, secret = getExpectedAdminSecret(), expiresInSeconds = 900) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const fullPayload = {
    ...payload,
    iat: nowSec,
    exp: nowSec + expiresInSeconds,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

/**
 * Verify HS256 JWT without external dependencies.
 */
function verifyJwtHs256(token, secret) {
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, reason: 'invalid_token' };

  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) {
    return { ok: false, reason: 'invalid_token' };
  }

  try {
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${headerB64}.${payloadB64}`)
      .digest('base64url');

    const sigBuf = Buffer.from(sigB64);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { ok: false, reason: 'invalid_token' };
    }

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.exp && typeof payload.exp === 'number' && Date.now() >= payload.exp * 1000) {
      return { ok: false, reason: 'token_expired' };
    }
    return { ok: true, decoded: payload };
  } catch {
    return { ok: false, reason: 'invalid_token' };
  }
}

/**
 * Verify JWT, HMAC session token (`timestamp.signature`), or raw ADMIN_SECRET.
 */
export function verifyAdminTokenDetailed(tokenOrSecret) {
  if (!tokenOrSecret || typeof tokenOrSecret !== 'string') {
    return { ok: false, reason: 'no_token' };
  }

  const trimmed = tokenOrSecret.trim();
  if (!trimmed) return { ok: false, reason: 'no_token' };

  const jwtSecret = (process.env.JWT_SECRET || '').trim() || getExpectedAdminSecret();
  const master = getExpectedAdminSecret();

  // 1. 3-part JWT
  if (trimmed.split('.').length === 3) {
    if (!jwtSecret) return { ok: false, reason: 'invalid_token' };
    return verifyJwtHs256(trimmed, jwtSecret);
  }

  // 2. 2-part HMAC session token (`timestamp.signature`)
  if (trimmed.includes('.')) {
    if (!master) return { ok: false, reason: 'invalid_token' };
    const [timestampStr, signature] = trimmed.split('.');
    if (!timestampStr || !signature) return { ok: false, reason: 'invalid_token' };

    const timestamp = parseInt(timestampStr, 10);
    if (Number.isNaN(timestamp) || Date.now() - timestamp > SESSION_MAX_AGE_MS) {
      return { ok: false, reason: 'token_expired' };
    }

    const expectedSig = crypto
      .createHmac('sha256', master)
      .update(`pd_admin_session_${timestampStr}`)
      .digest('hex');

    try {
      const sigBuf = Buffer.from(signature, 'hex');
      const expBuf = Buffer.from(expectedSig, 'hex');
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return { ok: false, reason: 'invalid_token' };
      }
      return { ok: true, decoded: { id: 'admin', role: 'admin' } };
    } catch {
      return { ok: false, reason: 'invalid_token' };
    }
  }

  // 3. Raw ADMIN_SECRET
  if (!master) return { ok: false, reason: 'invalid_token' };
  try {
    const inputHash = crypto.createHash('sha256').update(trimmed).digest();
    const masterHash = crypto.createHash('sha256').update(master).digest();
    if (crypto.timingSafeEqual(inputHash, masterHash)) {
      return { ok: true, decoded: { id: 'admin', role: 'admin' } };
    }
    return { ok: false, reason: 'invalid_token' };
  } catch {
    return { ok: false, reason: 'invalid_token' };
  }
}

export function verifyAdminToken(tokenOrSecret) {
  return verifyAdminTokenDetailed(tokenOrSecret).ok;
}

/**
 * Admin / JWT authentication middleware.
 */
export function requireAdmin(req, _res, next) {
  const { token, source, formatError } = extractAuthToken(req);

  if (formatError) {
    logAuthFailure(req, { tokenPresent: true, source, reason: AUTH_ERROR_CODES.INVALID_TOKEN_FORMAT });
    return next(new UnauthorizedError('Invalid token format', AUTH_ERROR_CODES.INVALID_TOKEN_FORMAT));
  }

  if (!token) {
    logAuthFailure(req, { tokenPresent: false, source: 'none', reason: AUTH_ERROR_CODES.NO_TOKEN });
    return next(new UnauthorizedError('Authentication required', AUTH_ERROR_CODES.NO_TOKEN));
  }

  const result = verifyAdminTokenDetailed(token);
  if (!result.ok) {
    logAuthFailure(req, { tokenPresent: true, source, reason: result.reason });
    if (result.reason === AUTH_ERROR_CODES.TOKEN_EXPIRED) {
      return next(new UnauthorizedError('Token expired', AUTH_ERROR_CODES.TOKEN_EXPIRED));
    }
    return next(new UnauthorizedError('Invalid token', AUTH_ERROR_CODES.INVALID_TOKEN));
  }

  req.user = result.decoded || { id: 'admin', role: 'admin' };
  next();
}

/**
 * Role-based access control middleware.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    const { token, source, formatError } = extractAuthToken(req);

    if (formatError) {
      logAuthFailure(req, { tokenPresent: true, source, reason: AUTH_ERROR_CODES.INVALID_TOKEN_FORMAT });
      return next(new UnauthorizedError('Invalid token format', AUTH_ERROR_CODES.INVALID_TOKEN_FORMAT));
    }

    if (token) {
      const result = verifyAdminTokenDetailed(token);
      if (result.ok) {
        req.user = result.decoded || { id: 'admin', role: 'admin' };
      } else {
        logAuthFailure(req, { tokenPresent: true, source, reason: result.reason });
        const msg = result.reason === AUTH_ERROR_CODES.TOKEN_EXPIRED ? 'Token expired' : 'Invalid token';
        return next(new UnauthorizedError(msg, result.reason));
      }
    }

    if (!req.user) {
      logAuthFailure(req, { tokenPresent: false, source: 'none', reason: AUTH_ERROR_CODES.NO_TOKEN });
      return next(new UnauthorizedError('Authentication required', AUTH_ERROR_CODES.NO_TOKEN));
    }

    const role = String(req.user.role || '').toLowerCase();
    if (!allowedRoles.map((r) => r.toLowerCase()).includes(role)) {
      return next(new ForbiddenError('Insufficient permissions', AUTH_ERROR_CODES.INSUFFICIENT_ROLE));
    }

    next();
  };
}
