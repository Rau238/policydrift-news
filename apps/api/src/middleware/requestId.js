import crypto from 'crypto';

export function requestIdMiddleware(req, res, next) {
  const id = req.headers['x-request-id']?.toString().trim() || crypto.randomUUID();
  req.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
}
