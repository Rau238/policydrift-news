import crypto from 'crypto';
import { logger } from '../lib/logger.js';
import { pool } from '../db/pool.js';

export function insertErrorLogAsync({
  requestId,
  userId = null,
  endpoint,
  method,
  statusCode,
  errorCode = null,
  message = '',
  stack = null,
}) {
  const numericUserId =
    userId !== null && userId !== undefined && /^\d+$/.test(String(userId))
      ? Number(userId)
      : null;

  pool
    .query(
      `INSERT INTO error_logs
        (request_id, user_id, endpoint, method, status_code, error_code, message, stack)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(requestId || '').slice(0, 64),
        numericUserId,
        String(endpoint || '').slice(0, 500),
        String(method || '').slice(0, 10),
        Number(statusCode) || 500,
        errorCode ? String(errorCode).slice(0, 80) : null,
        String(message || ''),
        statusCode >= 500 && stack ? String(stack) : null,
      ]
    )
    .catch((dbErr) => {
      logger.warn('Failed to insert into error_logs', {
        requestId,
        error: dbErr?.message,
      });
    });
}

export function requestLogger(req, res, next) {
  const requestId =
    (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id'].trim()) ||
    crypto.randomUUID();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  req.logger = logger.child({ requestId });

  const startMs = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startMs;
    const statusCode = res.statusCode;
    const endpoint = req.originalUrl || req.url;
    const userId = req.user?.id ?? undefined;

    const meta = {
      method: req.method,
      endpoint,
      statusCode,
      durationMs,
      requestId,
      ...(userId !== undefined ? { userId } : {}),
    };

    if (statusCode >= 500) {
      req.logger.error('HTTP request error', meta);
    } else if (statusCode >= 400) {
      req.logger.warn('HTTP request client error', meta);
    } else {
      req.logger.info('HTTP request completed', meta);
    }

    if (statusCode >= 400 && !req._errorLoggedToDb) {
      req._errorLoggedToDb = true;
      insertErrorLogAsync({
        requestId,
        userId,
        endpoint,
        method: req.method,
        statusCode,
        errorCode: res.locals?.errorCode || `HTTP_${statusCode}`,
        message: res.locals?.errorMessage || `HTTP ${statusCode}`,
        stack: null,
      });
    }
  });

  next();
}
