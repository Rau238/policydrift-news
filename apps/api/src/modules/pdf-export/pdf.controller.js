import { printHtml } from './pdf.service.js';
import { pdfLogger } from './pdf.logger.js';

const MAX_HTML_BYTES = Math.max(1024, Number(process.env.PDF_MAX_HTML_BYTES) || 3_000_000);

/**
 * POST /api/pdf/export-html
 * Validates client-provided HTML payload, sanitizes it, prints to PDF, and streams buffer.
 */
export async function exportHtml(req, res) {
  try {
    const { html, pageSize, filename, meta } = req.body || {};

    if (req.body && ('resume' in req.body || 'design' in req.body) && !html) {
      return res.status(400).json({ error: 'Expected html payload' });
    }

    if (typeof html !== 'string' || !html.trim()) {
      return res.status(400).json({ error: 'html must be a non-empty string.' });
    }

    if (Buffer.byteLength(html, 'utf8') > MAX_HTML_BYTES) {
      return res.status(413).json({ error: 'HTML payload too large' });
    }

    if (!/^(<!DOCTYPE\s+html\b|<html\b)/i.test(html.trim())) {
      return res.status(400).json({
        error: 'html must be a full document starting with <!DOCTYPE html or <html.',
      });
    }

    if (pageSize !== undefined && pageSize !== 'A4' && pageSize !== 'Letter') {
      return res.status(400).json({
        error: 'Invalid pageSize. Expected "A4" or "Letter".',
      });
    }

    const start = Date.now();
    const { pdfBuffer, filename: safeFilename, pageSize: resolvedPageSize } = await printHtml({
      html,
      pageSize,
      filename,
      meta,
    });

    pdfLogger.info('PDF export-html completed', {
      requestId: req.requestId,
      pageSize: resolvedPageSize,
      durationMs: Date.now() - start,
      bytes: pdfBuffer.length,
      template: meta?.template,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-PDF-Page-Size', resolvedPageSize);
    res.setHeader('Content-Length', pdfBuffer.length);
    return res.send(pdfBuffer);
  } catch (err) {
    pdfLogger.error('PDF export-html failed', {
      requestId: req.requestId,
      error: err.message,
      stack: err.stack,
      statusCode: err.statusCode,
    });

    if (err.statusCode === 400) {
      return res.status(400).json({ error: err.message || 'Invalid HTML payload' });
    }
    if (err.statusCode === 413) {
      return res.status(413).json({ error: 'HTML payload too large' });
    }
    if (err.statusCode === 503) {
      return res.status(503).json({ error: 'PDF engine unavailable' });
    }
    if (err.statusCode === 504 || err.name === 'TimeoutError') {
      return res.status(504).json({ error: 'PDF generation timed out' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * POST /api/pdf/export (Deprecated)
 */
export function exportResumePdfDeprecated(_req, res) {
  res.setHeader('Deprecation', 'true');
  return res.status(410).json({
    error: 'This endpoint is deprecated. Use POST /api/pdf/export-html with self-contained HTML.',
  });
}

/**
 * GET /api/pdf/health
 */
export function healthCheck(_req, res) {
  return res.json({
    ok: true,
    browserReady: Boolean(globalThis.__pdfBrowser?.connected),
    modes: ['html'],
    pageSizes: ['A4', 'Letter'],
  });
}
