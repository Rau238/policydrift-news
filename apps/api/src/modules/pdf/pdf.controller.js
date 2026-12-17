import { generatePdfBuffer } from './pdf.service.js';

function sanitizeFilename(name) {
  const cleaned = String(name || 'export.pdf')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned || 'export'}.pdf`;
}

export async function exportPdf(req, res, next) {
  try {
    const requiredKey = (process.env.PDF_API_KEY || '').trim();
    if (requiredKey) {
      const headerKey =
        req.headers['x-pdf-api-key'] ||
        (String(req.headers.authorization || '').startsWith('Bearer ')
          ? String(req.headers.authorization).slice(7).trim()
          : '');
      if (headerKey !== requiredKey) {
        return res.status(401).json({ error: 'Unauthorized PDF export request' });
      }
    }

    const { html, url, filename, options } = req.body || {};
    if (!html && !url) {
      return res.status(400).json({ error: 'Either html or url is required' });
    }
    if (url && !/^https?:\/\//i.test(String(url))) {
      return res.status(400).json({ error: 'url must start with http:// or https://' });
    }

    const pdfBuffer = await generatePdfBuffer({ html, url, options });
    const safeName = sanitizeFilename(filename);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}
