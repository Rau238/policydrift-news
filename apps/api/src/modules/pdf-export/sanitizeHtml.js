
import { JSDOM } from 'jsdom';

export class ValidationError extends Error {
  constructor(message = 'Invalid HTML') {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
  }
}

const DEFAULT_ALLOWED_FONT_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'fonts.bunny.net',
  'use.typekit.net',
];

function getAllowedFontHosts() {
  const raw = process.env.PDF_ALLOWED_HOSTS;
  if (!raw) return DEFAULT_ALLOWED_FONT_HOSTS;
  const parsed = raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_ALLOWED_FONT_HOSTS;
}

function isAllowedFontHost(href) {
  try {
    const u = new URL(href);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return getAllowedFontHosts().some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

const ALLOWED_TAGS = new Set([
  'html', 'head', 'meta', 'title', 'style', 'link', 'body',
  'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'section', 'article', 'aside', 'header', 'footer', 'main', 'nav',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'a', 'strong', 'b', 'em', 'i', 'u', 's', 'small', 'sub', 'sup', 'br', 'hr',
  'blockquote', 'pre', 'code', 'abbr', 'mark', 'time', 'address',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'colgroup', 'col',
  'img', 'figure', 'figcaption',
  'svg', 'path', 'g', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse',
  'text', 'tspan',
  'defs', 'lineargradient', 'radialgradient', 'stop', 'use', 'symbol',
]);

const ALLOWED_ATTRS = new Set([
  'id', 'class', 'style', 'lang', 'dir', 'title', 'role', 'tabindex',
  'href', 'src', 'alt', 'target', 'rel', 'type', 'media', 'charset', 'name', 'content',
  'crossorigin', 'referrerpolicy', 'loading',
  'colspan', 'rowspan', 'scope', 'datetime',
  // SVG attributes
  'viewbox', 'xmlns', 'fill', 'stroke', 'stroke-width', 'stroke-linecap',
  'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity',
  'fill-opacity', 'stroke-opacity', 'd', 'cx', 'cy', 'r', 'rx', 'ry',
  'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'points', 'transform',
  'offset', 'stop-color', 'stop-opacity', 'preserveaspectratio',
  'text-anchor', 'dominant-baseline', 'alignment-baseline', 'dx', 'dy',
  'font-size', 'font-weight', 'font-family', 'fill-rule', 'clip-rule',
  'stroke-miterlimit', 'gradientunits', 'gradienttransform', 'spreadmethod',
]);

const ALLOWED_URL_SCHEMES = new Set(['http:', 'https:', 'data:', 'mailto:', 'tel:']);

function isSafeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#')) return true;

  // Reject absolute filesystem paths (Unix /..., Windows C:\..., UNC \\...)
  if (/^(\/|\\|[a-zA-Z]:[\\/])/.test(trimmed)) return false;

  // Reject control characters or whitespace-obfuscated schemes
  const normalized = trimmed.replace(/[\u0000-\u0020]+/g, '');
  const lower = normalized.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('file:')) {
    return false;
  }

  try {
    const parsed = new URL(normalized);
    return ALLOWED_URL_SCHEMES.has(parsed.protocol.toLowerCase());
  } catch {
    return false;
  }
}

function sanitizeCss(cssText) {
  if (!cssText) return '';
  let out = cssText;

  // Strip @import rules that reference non-http(s) URLs
  out = out.replace(/@import\s+(?:url\(\s*(['"]?)([^'")]+)\1\s*\)|(['"])([^'"]+)\3)[^;]*;/gi, (match, _q1, u1, _q2, u2) => {
    const target = (u1 || u2 || '').trim();
    if (/^https?:\/\//i.test(target)) {
      return match;
    }
    return '';
  });

  // Strip url(...) referencing non-http(s) and non-data: sources
  out = out.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, _q, rawUrl) => {
    const target = rawUrl.trim();
    if (/^(https?:\/\/|data:)/i.test(target)) {
      return match;
    }
    return 'none';
  });

  return out;
}

/**
 * Sanitizes client-provided full HTML document before loading into Puppeteer.
 * Throws an Error if the input is not a valid full HTML document.
 *
 * @param {string} input
 * @returns {string}
 */
export function sanitizeResumeHtml(input) {
  if (typeof input !== 'string' || !input.trim()) {
    throw new Error('HTML payload must be a non-empty string.');
  }

  const trimmed = input.trim();
  if (!/^(<!DOCTYPE\s+html\b|<html\b)/i.test(trimmed)) {
    throw new Error('HTML payload must be a full document starting with <!DOCTYPE html> or <html>.');
  }

  const dom = new JSDOM(trimmed);
  const { document } = dom.window;

  if (!document.documentElement || document.documentElement.tagName.toLowerCase() !== 'html') {
    throw new Error('HTML payload must contain an <html> root element.');
  }
  if (!document.body) {
    throw new Error('HTML payload must contain a <body> element.');
  }

  const walker = document.createTreeWalker(document.documentElement, dom.window.NodeFilter.SHOW_ELEMENT);
  const toRemove = [];

  let node = walker.currentNode;
  while (node) {
    const tag = node.tagName.toLowerCase();

    if (!ALLOWED_TAGS.has(tag)) {
      toRemove.push(node);
    } else {
      // Sanitize attributes
      for (const attr of Array.from(node.attributes)) {
        const attrName = attr.name.toLowerCase();
        const isAllowedDynamic = attrName.startsWith('aria-') || attrName.startsWith('data-');
        if (attrName.startsWith('on') || (!ALLOWED_ATTRS.has(attrName) && !isAllowedDynamic)) {
          node.removeAttribute(attr.name);
          continue;
        }

        if (attrName === 'href' || attrName === 'src') {
          if (!isSafeUrl(attr.value)) {
            node.removeAttribute(attr.name);
          }
        }
      }

      // Restrict <link> to font stylesheets from allowlisted hosts
      if (tag === 'link') {
        const rel = (node.getAttribute('rel') || '').toLowerCase();
        const href = node.getAttribute('href') || '';
        if (!['stylesheet', 'preconnect'].includes(rel) || !isAllowedFontHost(href)) {
          toRemove.push(node);
        }
      }

      // Sanitize <style> blocks
      if (tag === 'style') {
        const css = node.textContent || '';
        if (/<\/style/i.test(css)) {
          throw new ValidationError('Invalid HTML: </style> injection detected');
        }
        node.textContent = sanitizeCss(css);
      }
    }

    node = walker.nextNode();
  }

  for (const el of toRemove) {
    el.remove();
  }

  return `<!DOCTYPE html>\n${document.documentElement.outerHTML}`;
}
