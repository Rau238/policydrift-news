import express from 'express';
import { exportPdf } from './pdf.controller.js';

const router = express.Router();

const RATE_WINDOW_MS = Math.max(1000, Number(process.env.PDF_EXPORT_RATE_WINDOW_MS || 60000));
const RATE_MAX = Math.max(1, Number(process.env.PDF_EXPORT_RATE_MAX || 10));
const MAX_BODY_MB = Math.max(1, Number(process.env.PDF_MAX_BODY_MB || 5));

const rateBuckets = new Map();

function pdfRateLimit(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = rateBuckets.get(ip);

  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return next();
  }

  if (entry.count >= RATE_MAX) {
    const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
    res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)));
    return res.status(429).json({ error: 'Too many PDF export requests, please try again later' });
  }

  entry.count += 1;
  return next();
}

router.post(
  '/export',
  pdfRateLimit,
  express.json({ limit: `${MAX_BODY_MB}mb` }),
  exportPdf
);

export default router;
