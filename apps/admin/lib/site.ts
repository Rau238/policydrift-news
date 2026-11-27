import { SITE_CONFIG } from '@newsfree365/shared';

export const siteName = SITE_CONFIG.name;
export const siteDescription =
  'NewsFree365 is a calm newsroom for law, governance, and world events: plain-language briefs, clear attribution, and steady updates so you can scan what matters.';

export const PRODUCTION_SITE_URL = SITE_CONFIG.productionUrl;
export const PRODUCTION_ADMIN_URL = SITE_CONFIG.adminUrl;
export const PRODUCTION_APP_URL = SITE_CONFIG.appUrl;
export const PRODUCTION_API_URL = SITE_CONFIG.apiUrl;

export function publicSiteOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, '');
  return PRODUCTION_SITE_URL;
}

export function adminSiteOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_ADMIN_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, '');
  return `http://localhost:${SITE_CONFIG.defaultAdminPort}`;
}

export function apiSiteOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, '');
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return PRODUCTION_API_URL;
  }
  return `http://localhost:${SITE_CONFIG.defaultApiPort}`;
}

export function absoluteUrl(path: string): string {
  const base = publicSiteOrigin();
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}

export function productionShareUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit && !explicit.includes('localhost') && !explicit.includes('127.0.0.1')) {
    return `${explicit.replace(/\/$/, '')}${p}`;
  }
  return `${PRODUCTION_SITE_URL}${p}`;
}
