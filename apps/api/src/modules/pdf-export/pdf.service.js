import { sanitizeResumeHtml } from './sanitizeHtml.js';
import { withPage } from './puppeteerManager.js';
import { pdfLogger } from './pdf.logger.js';

/**
 * Sanitizes a user-provided filename into a safe `<slug>.pdf` string.
 * @param {string} [rawFilename]
 * @returns {string}
 */
export function sanitizeFilename(rawFilename) {
  if (!rawFilename || typeof rawFilename !== 'string') return 'resume.pdf';
  const withoutExt = rawFilename.replace(/\.pdf$/i, '');
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug ? `${slug}.pdf` : 'resume.pdf';
}

const DEFAULT_FONT_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'fonts.bunny.net',
  'use.typekit.net',
];

const DEFAULT_IMAGE_HOSTS = [
  'images.unsplash.com',
  'images.pexels.com',
  'cdn.pixabay.com',
  'i.imgur.com',
  'raw.githubusercontent.com',
  'avatars.githubusercontent.com',
  'media.licdn.com',
];

function hostMatchesList(host, list) {
  return list.some((h) => host === h || host.endsWith(`.${h}`));
}

function isPrivateHost(host) {
  const h = host.toLowerCase();
  if (h === 'localhost' || h === '::1' || h === '0.0.0.0' || h.endsWith('.local')) {
    return true;
  }
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) {
    return true;
  }
  const m172 = h.match(/^172\.(\d+)\./);
  if (m172) {
    const second = Number(m172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

/**
 * Sanitizes client-provided HTML and prints it to PDF via Puppeteer.
 *
 * @param {{ html: string, pageSize?: 'A4'|'Letter', filename?: string, meta?: { template?: string } }} params
 * @returns {Promise<{ pdfBuffer: Buffer, filename: string, pageSize: 'A4'|'Letter' }>}
 */
export async function printHtml({ html, pageSize = 'A4', filename, meta }) {
  const start = Date.now();
  const normalizedPageSize = pageSize === 'Letter' ? 'Letter' : 'A4';
  const safeFilename = sanitizeFilename(filename);

  let safeHtml;
  try {
    safeHtml = sanitizeResumeHtml(html);
  } catch (err) {
    const validationErr = new Error(err.message || 'Invalid HTML payload');
    validationErr.statusCode = 400;
    throw validationErr;
  }

  const timeoutMs = Number(process.env.PDF_EXPORT_TIMEOUT_MS) || 30000;
  const allowedHosts = (process.env.PDF_ALLOWED_HOSTS || 'fonts.googleapis.com,fonts.gstatic.com')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  let resumePageCount = 0;

  const pdfUint8 = await withPage(async (page) => {
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
        if (url.startsWith('data:') || url === 'about:blank') {
          return req.continue();
        }
        if (!/^https?:\/\//i.test(url)) {
          return req.abort();
        }

            try {
              const host = new URL(url).hostname.toLowerCase();
              const isExplicitlyAllowed = hostMatchesList(host, allowedHosts);
              if (isPrivateHost(host) && !isExplicitlyAllowed) {
                return req.abort();
              }
              if (
                isExplicitlyAllowed ||
                hostMatchesList(host, DEFAULT_FONT_HOSTS) ||
                hostMatchesList(host, DEFAULT_IMAGE_HOSTS) ||
                /\.(woff2?|ttf|otf|css|png|jpe?g|webp|gif|svg)(\?|$)/i.test(url)
              ) {
                return req.continue();
              }
              return req.abort();
            } catch {
              return req.abort();
            }
          });

    await page.setContent(safeHtml, { waitUntil: 'networkidle0', timeout: timeoutMs });

    const pageStats = await page.evaluate(() => {
      const pages = Array.from(document.querySelectorAll('.resume-page'));
      let emptyPages = 0;
      for (const el of pages) {
        const hasText = (el.textContent || '').trim().length > 0;
        const hasMedia = Boolean(el.querySelector('svg, img, canvas'));
        if (!hasText && !hasMedia) {
          emptyPages += 1;
        }
      }
      return {
        totalPages: pages.length,
        emptyPages,
      };
    });

    resumePageCount = pageStats.totalPages;
    if (pageStats.emptyPages > 0) {
      pdfLogger.warn('Empty .resume-page block detected in HTML payload', {
        totalPages: pageStats.totalPages,
        emptyPages: pageStats.emptyPages,
        template: meta?.template,
      });
      const emptyErr = new Error('Empty .resume-page block detected; cannot generate blank PDF page.');
      emptyErr.statusCode = 400;
      throw emptyErr;
    }

    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(async () => {
      const imgs = Array.from(document.images);
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
              img.onload = img.onerror = res;
            }),
        ),
      );
      await Promise.all(
        imgs.map((img) => (img.decode ? img.decode().catch(() => { }) : Promise.resolve())),
      );
    });
    await new Promise((r) => setTimeout(r, 150));
    await page.emulateMediaType('print');

    return page.pdf({
      format: normalizedPageSize,
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      displayHeaderFooter: false,
    });
  });

  const pdfBuffer = Buffer.from(pdfUint8);
  const pdfPageCount = (pdfBuffer.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;

  if (resumePageCount > 0 && pdfPageCount !== resumePageCount) {
    pdfLogger.warn('PDF page count mismatch', {
      resumePageCount,
      pdfPageCount,
      template: meta?.template,
    });
  }

  pdfLogger.info('Printed HTML to PDF', {
    pageSize: normalizedPageSize,
    htmlLength: safeHtml.length,
    resumePageCount,
    pdfPageCount,
    durationMs: Date.now() - start,
    bytes: pdfBuffer.length,
    template: meta?.template,
  });

  return {
    pdfBuffer,
    filename: safeFilename,
    pageSize: normalizedPageSize,
  };
}
