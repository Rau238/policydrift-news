import { SITE_CONFIG } from './constants.js';

/** @param {string | null | undefined} url */
export function trimBase(url) {
  return String(url || '').trim().replace(/\/$/, '');
}

/**
 * Resolve primary backend API URL for server-side Next.js routes.
 */
export function getPrimaryBackendUrl() {
  return trimBase(
    process.env.API_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.API_URL ||
      `http://127.0.0.1:${process.env.API_PORT || SITE_CONFIG.defaultApiPort}`
  );
}

/**
 * Return ordered candidate backend base URLs (internal URL first, then local ports, then public API).
 */
export function getBackendCandidates() {
  const out = [];
  const internal = trimBase(process.env.API_INTERNAL_URL);
  if (internal) out.push(internal);
  const port = String(process.env.API_PORT || SITE_CONFIG.defaultApiPort).trim();
  out.push(`http://127.0.0.1:${port}`);
  out.push(`http://127.0.0.1:${SITE_CONFIG.defaultApiPort}`);
  out.push(`http://localhost:${port}`);
  const pub = trimBase(process.env.NEXT_PUBLIC_API_URL);
  if (pub && !out.includes(pub)) out.push(pub);
  return Array.from(new Set(out));
}
