import express, { Router } from 'express';
import * as ctrl from './pdf.controller.js';

const router = Router();

const RATE_WINDOW_MS = Math.max(1000, Number(process.env.PDF_EXPORT_RATE_WINDOW_MS) || 60000);
const RATE_MAX = Math.max(1, Number(process.env.PDF_EXPORT_RATE_MAX) || 20);
const MAX_BODY_MB = Math.max(10, Number(process.env.PDF_MAX_BODY_MB) || 10);

const rateBuckets = new Map();

function pdfRateLimiter(req, res, next) {
  const key = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  let entry = rateBuckets.get(key);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + RATE_WINDOW_MS };
    rateBuckets.set(key, entry);
  }

  entry.count += 1;
  if (entry.count > RATE_MAX) {
    const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
    res.setHeader('Retry-After', String(retryAfterSec));
    return res.status(429).json({
      error: 'Too many PDF export requests. Please try again shortly.',
    });
  }

  return next();
}

function requirePdfApiKey(req, res, next) {
  const expectedKey = process.env.PDF_API_KEY;
  if (!expectedKey) return next();

  const providedKey = req.headers['x-api-key'];
  if (providedKey !== expectedKey) {
    return res.status(401).json({ error: 'Invalid or missing x-api-key header.' });
  }

  return next();
}

router.get('/health', ctrl.healthCheck);

router.post(
  '/export-html',
  express.json({ limit: `${MAX_BODY_MB}mb` }),
  pdfRateLimiter,
  requirePdfApiKey,
  ctrl.exportHtml,
);

router.post(
  '/export',
  pdfRateLimiter,
  requirePdfApiKey,
  ctrl.exportResumePdfDeprecated,
);

export default router;
