import { AppError } from '../errors/AppError.js';

export { AppError };

export function errorHandler(err, req, res, _next) {
  const requestId = req?.requestId || null;

  if (err instanceof AppError || (err && err.isOperational && err.statusCode && err.code)) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message || 'Request failed',
      },
      meta: { requestId },
    });
  }

  if (err?.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: {
        code: 'invalid_token',
        message: 'Invalid authentication token',
      },
      meta: { requestId },
    });
  }

  if (err?.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: {
        code: 'token_expired',
        message: 'Token has expired. Please log in again.',
      },
      meta: { requestId },
    });
  }

  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      error: {
        code: 'duplicate_entry',
        message: 'Duplicate entry',
      },
      meta: { requestId },
    });
  }

  console.error('[errorHandler] Unhandled error:', {
    requestId,
    stack: err?.stack || err,
  });

  return res.status(500).json({
    success: false,
    error: {
      code: 'internal_error',
      message: 'Something went wrong',
    },
    meta: { requestId },
  });
}
