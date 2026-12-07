import { logger } from '../lib/logger.js';
import { insertErrorLogAsync } from './requestLogger.js';

const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'authorization',
  'secret',
  'admin_secret',
  'refresh_token',
  'access_token',
]);

export function sanitizeBody(body) {
  if (!body || typeof body !== 'object') return body;
  if (Array.isArray(body)) return body.map(sanitizeBody);

  const out = {};
  for (const [key, val] of Object.entries(body)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      out[key] = '[REDACTED]';
    } else if (val && typeof val === 'object') {
      out[key] = sanitizeBody(val);
    } else {
      out[key] = val;
    }
  }
  return out;
}

export function errorLogger(err, req, res, next) {
  const statusCode = err?.statusCode || err?.status || 500;
  const code = err?.code || `HTTP_${statusCode}`;
  const message = err?.message || 'Internal Server Error';
  const stack = err?.stack || null;
  const endpoint = req.originalUrl || req.url;
  const requestId = req.requestId || req.headers['x-request-id'] || null;
  const userId = req.user?.id ?? null;

  const logTarget = req.logger || logger;
  logTarget.error(message, {
    code,
    message,
    ...(statusCode >= 500 && stack ? { stack } : {}),
    endpoint,
    method: req.method,
    requestId,
    userId,
    body: sanitizeBody(req.body),
  });

  if (!req._errorLoggedToDb) {
    req._errorLoggedToDb = true;
    insertErrorLogAsync({
      requestId,
      userId,
      endpoint,
      method: req.method,
      statusCode,
      errorCode: code,
      message,
      stack: statusCode >= 500 ? stack : null,
    });
  }

  next(err);
}
