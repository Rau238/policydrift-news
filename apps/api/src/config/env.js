import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { findMonorepoRoot } from '../utils/paths.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = findMonorepoRoot(__dirname);
const backendDir = path.resolve(__dirname, '../..');

/** development | production | test — default development for local `npm run dev` */
const nodeEnv = process.env.NODE_ENV || 'development';

/**
 * Load order (later wins for keys present in the file):
 * 1. root `.env` (optional shared secrets)
 * 2. root `.env.<NODE_ENV>` (development / production)
 * 3. `backend/.env` (machine-local overrides)
 * 4. root `.env.<NODE_ENV>` again so env-file values beat stale shell/PM2 vars
 */
dotenv.config({ path: path.join(rootDir, '.env') });
dotenv.config({ path: path.join(rootDir, `.env.${nodeEnv}`), override: true });
dotenv.config({ path: path.join(backendDir, '.env'), override: true });
dotenv.config({ path: path.join(rootDir, `.env.${nodeEnv}`), override: true });

function required(name, fallback = null) {
  const v = process.env[name];
  if (v === undefined || v === '') {
    if (fallback !== null) return fallback;
    throw new Error(`Missing required env: ${name}`);
  }
  return v;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.API_PORT || process.env.PORT || '4050', 10),
  MYSQL_HOST: required('MYSQL_HOST', '127.0.0.1'),
  MYSQL_PORT: parseInt(process.env.MYSQL_PORT || '3306', 10),
  MYSQL_USER: required('MYSQL_USER', 'root'),
  MYSQL_PASSWORD: process.env.MYSQL_PASSWORD || '',
  MYSQL_DATABASE: required('MYSQL_DATABASE', 'policydrift_news'),
  MYSQL_POOL_LIMIT: parseInt(process.env.MYSQL_POOL_LIMIT || '10', 10),
  MYSQL_LOG_STORAGE_ON_START: process.env.MYSQL_LOG_STORAGE_ON_START !== 'false',
  RSS_FEED_URLS: (process.env.RSS_FEED_URLS || '').split(',').map((s) => s.trim()).filter(Boolean),
  RSS_MAX_ITEMS: parseInt(process.env.RSS_MAX_ITEMS || '0', 10),
  RSS_FETCH_OG_IMAGE: process.env.RSS_FETCH_OG_IMAGE !== 'false',
  RSS_IMAGE_OG_TIMEOUT_MS: parseInt(process.env.RSS_IMAGE_OG_TIMEOUT_MS || '3200', 10),
  RSS_IMAGE_OG_CONCURRENCY: parseInt(process.env.RSS_IMAGE_OG_CONCURRENCY || '6', 10),
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-3.6-flash',
  GROQ_API_KEY: process.env.GROQ_API_KEY || '',
  GROQ_MODEL: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  CRON_ENABLED: process.env.CRON_ENABLED !== 'false',
  RSS_POLL_INTERVAL: parseInt(process.env.RSS_POLL_INTERVAL || '60000', 10) || 60000,
  RSS_REQUEST_TIMEOUT: parseInt(process.env.RSS_REQUEST_TIMEOUT || '15000', 10) || 15000,
  RSS_MAX_RETRIES: parseInt(process.env.RSS_MAX_RETRIES || '3', 10) || 3,
  RSS_EXTRACT_FULL_ARTICLE: process.env.RSS_EXTRACT_FULL_ARTICLE !== 'false',
  RSS_CRON_INTERVAL_MINUTES: Math.min(
    59,
    Math.max(1, parseInt(process.env.RSS_CRON_INTERVAL_MINUTES || '1', 10) || 1),
  ),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3050,http://127.0.0.1:3050',
  SITE_PUBLIC_URL: (process.env.SITE_PUBLIC_URL || process.env.NEXT_PUBLIC_SITE_URL || '').trim(),
  INDEXNOW_KEY: (process.env.INDEXNOW_KEY || '').trim(),
  STORY_FALLBACK_IMAGE_URL: (process.env.STORY_FALLBACK_IMAGE_URL || '').trim(),
  TRENDS_ENABLED: process.env.TRENDS_ENABLED === 'true',
  TRENDS_GEO: (process.env.TRENDS_GEO || 'IN').trim().slice(0, 8) || 'IN',
  TRENDS_REQUEST_DELAY_MS: parseInt(process.env.TRENDS_REQUEST_DELAY_MS || '3500', 10) || 3500,
  TRENDS_CACHE_MAX_AGE_HOURS: parseInt(process.env.TRENDS_CACHE_MAX_AGE_HOURS || '48', 10) || 48,
  TRENDS_MATCH_POST_HOURS: parseInt(process.env.TRENDS_MATCH_POST_HOURS || '72', 10) || 72,
  TRENDS_MATCH_POST_LIMIT: parseInt(process.env.TRENDS_MATCH_POST_LIMIT || '200', 10) || 200,
  TRENDS_REFRESH_SECRET: (process.env.TRENDS_REFRESH_SECRET || '').trim(),
  TRENDS_CRON: (process.env.TRENDS_CRON || '*/10 * * * *').trim(),

  // ── Admin & Multi-Domain URLs ────────────────────────────────────────────
  /** Shared secret for admin API endpoints (x-admin-secret header). */
  ADMIN_SECRET: (process.env.ADMIN_SECRET || '').trim(),
  ADMIN_PUBLIC_URL: (process.env.ADMIN_PUBLIC_URL || 'https://admin.newsfree365.live').trim(),
  APP_PUBLIC_URL: (process.env.APP_PUBLIC_URL || 'https://app.newsfree365.live').trim(),
  API_PUBLIC_URL: (process.env.API_PUBLIC_URL || 'https://api.newsfree365.live').trim(),

  // ── Email Newsletter (SMTP) ───────────────────────────────────────────
  SMTP_HOST: (process.env.SMTP_HOST || '').trim(),
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10) || 587,
  SMTP_USER: (process.env.SMTP_USER || '').trim(),
  SMTP_PASS: (process.env.SMTP_PASS || '').trim(),
  SMTP_FROM: (process.env.SMTP_FROM || '').trim(),

  // ── Worker process control ────────────────────────────────────────────
  /**
   * Set WORKER_ENABLED=true in .env.production to tell server.js that a
   * dedicated newsfree365-worker PM2 process is running the RSS cron,
   * preventing double-ingestion when both processes share the same MySQL DB.
   */
  WORKER_ENABLED: process.env.WORKER_ENABLED === 'true',

  // ── Ranking / view-dedup overrides ────────────────────────────────────
  VIEW_DEDUP_WINDOW_MINUTES: parseInt(process.env.VIEW_DEDUP_WINDOW_MINUTES || '30', 10) || 30,
  RANKING_TRENDING_DAYS: parseInt(process.env.RANKING_TRENDING_DAYS || '2', 10) || 2,
  RANKING_TOP_DAYS: parseInt(process.env.RANKING_TOP_DAYS || '7', 10) || 7,

  // ── Country Data Sync APIs ──────────────────────────────────────────────
  RESTCOUNTRIES_BASE: (process.env.RESTCOUNTRIES_BASE || 'https://restcountries.com/v3.1').trim().replace(/\/+$/, ''),
  WORLDBANK_BASE: (process.env.WORLDBANK_BASE || 'https://api.worldbank.org/v2').trim().replace(/\/+$/, ''),
  SIPRI_BASE: (process.env.SIPRI_BASE || 'https://cdn.jsdelivr.net/gh/owid/owid-datasets@master/datasets/Military%20expenditure%20(SIPRI%2C%202019)/Military%20expenditure%20(SIPRI%2C%202019).csv').trim(),
  COMTRADE_BASE: (process.env.COMTRADE_BASE || 'https://comtradeapi.un.org/public/v1/preview/C/A/HS').trim().replace(/\/+$/, ''),
  OPENSANCTIONS_BASE: (process.env.OPENSANCTIONS_BASE || 'https://api.opensanctions.org').trim().replace(/\/+$/, ''),
  OPENSANCTIONS_API_KEY: (process.env.OPENSANCTIONS_API_KEY || '').trim(),
};

/** Single canonical helper for admin secret verification across routes & middleware. */
export function getExpectedAdminSecret() {
  return (env.ADMIN_SECRET || process.env.INSIGHTS_ADMIN_SECRET || 'Raunak@123').trim();
}
