import express from 'express';
import relationshipRoutes from './modules/relationships/relationship.routes.js';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, getExpectedAdminSecret } from './config/env.js';
import { requireAdmin, signJwtHs256 } from './middleware/auth.middleware.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { resolveStorageDir } from './utils/paths.js';
import postRoutes from './routes/post.routes.js';
import metaRoutes from './routes/meta.routes.js';
import newsRoutes from './routes/news.routes.js';
import adminRoutes from './routes/admin.routes.js';
import cricketRoutes from './routes/cricket.routes.js';
import footballRoutes from './routes/football.routes.js';
import pushRoutes from './routes/push.routes.js';
import newsletterRoutes from './routes/newsletter.routes.js';
import rssRoutes from './routes/rss.routes.js';
import calendarRoutes from './routes/calendar.routes.js';
import pollRoutes from './routes/poll.routes.js';
import quizRoutes from './routes/quiz.routes.js';
import docsRoutes from './routes/docs.routes.js';
import countryRoutes from './modules/countries/country.routes.js';
import pdfRoutes from './modules/pdf/pdf.routes.js';
import * as bilateralRelCtrl from './modules/countries/bilateralRelations.controller.js';
import countrySectionRoutes from './modules/countries/countrySection.routes.js';
import completenessRoutes from './modules/completeness/completeness.routes.js';
import securityRoutes from './routes/security.routes.js';
import adminHealthRoutes from './routes/adminHealth.routes.js';
import summitsRoutes from './modules/summits/summits.routes.js';
import mapRoutes from './modules/map/map.routes.js';
import pdfRouter from './modules/pdf-export/index.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorLogger } from './middleware/errorLogger.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(requestIdMiddleware);
app.use(requestLogger);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: false,
    contentSecurityPolicy: false,
  }),
);
app.use(
  cors({
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((s) => s.trim()),
    credentials: true,
  }),
);
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Static serving for generated social cards and uploaded article media with optimal long-term caching
const staticCacheOptions = {
  maxAge: env.NODE_ENV === 'production' ? '30d' : '1h',
  immutable: env.NODE_ENV === 'production',
  etag: true,
  lastModified: true,
};
app.use('/social-cards', express.static(resolveStorageDir('social-cards'), staticCacheOptions));
app.use('/uploads', express.static(resolveStorageDir('uploads'), staticCacheOptions));
app.use('/downloads', express.static(resolveStorageDir('downloads')));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'newsfree365-api' });
});

app.get('/api/health', async (_req, res) => {
  let db = 'disconnected';
  try {
    const { pool } = await import('./db/pool.js');
    await pool.query('SELECT 1');
    db = 'connected';
  } catch {
    db = 'disconnected';
  }
  res.json({
    status: 'ok',
    db,
    uptime: Math.floor(process.uptime()),
  });
});

/**
 * POST /api/auth/login
 * Validates admin secret and issues an HS256 JWT (plus httpOnly pd_admin cookie).
 * Response contract: { token, user: { id, username, role }, expiresIn }
 */
app.post('/api/auth/login', (req, res) => {
  const secret = String(req.body?.secret || '').trim();
  const expected = getExpectedAdminSecret();
  if (!secret || secret !== expected) {
    return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid admin secret' });
  }

  const role = req.body?.role === 'editor' ? 'editor' : 'admin';
  const username = String(req.body?.username || (role === 'editor' ? 'editor' : 'admin'));
  const user = { id: username, username, role };
  const expiresIn = 900; // 15 minutes
  const token = signJwtHs256(user, expected, expiresIn);

  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie('pd_admin', token, {
    httpOnly: true,
    secure: Boolean(isHttps),
    sameSite: 'lax',
    path: '/',
    maxAge: expiresIn * 1000,
  });

  return res.json({ token, user, expiresIn });
});

app.get('/api/auth/verify', requireAdmin, (req, res) => {
  res.json({
    valid: true,
    user: {
      id: req.user?.id || 'admin',
      role: req.user?.role || 'admin',
    },
  });
});

app.get('/api/health/countries', async (_req, res, next) => {
  try {
    const { pool } = await import('./db/pool.js');
    const [[counts]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM countries WHERE iso_alpha3 IS NOT NULL AND iso_alpha3 != '') AS total_countries,
        (SELECT COUNT(*) FROM country_profiles) AS total_profiles,
        (SELECT COUNT(*) FROM country_profiles WHERE economy_gdp IS NOT NULL) AS with_economy,
        (SELECT COUNT(*) FROM country_profiles WHERE military_expenditure IS NOT NULL) AS with_military,
        (SELECT COUNT(*) FROM country_profiles WHERE imports_exports IS NOT NULL) AS with_trade,
        (SELECT COUNT(*) FROM country_profiles WHERE sanctions IS NOT NULL) AS with_sanctions,
        (SELECT COUNT(*) FROM country_organizations) AS total_organizations,
        (SELECT COUNT(*) FROM pending_updates WHERE status = 'pending') AS pending_updates,
        (SELECT MAX(last_synced_at) FROM country_profiles) AS last_profile_sync,
        (SELECT MAX(fetched_at) FROM country_sources) AS last_source_fetch
    `);
    res.json({ ok: true, ...counts });
  } catch (err) {
    next(err);
  }
});

// Dynamic social card endpoint fallback
app.get('/api/social/card', async (req, res) => {
  const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  const nextBase = process.env.NEXT_INTERNAL_URL || 'http://127.0.0.1:3050';

  try {
    const upstream = await fetch(`${nextBase}/api/social/card${query}`);
    if (upstream.ok) {
      const buffer = Buffer.from(await upstream.arrayBuffer());
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(buffer);
    }
  } catch {
    // Next.js internal not reachable
  }

  // Fallback to direct background image if provided
  if (req.query.image) {
    return res.redirect(req.query.image);
  }

  res.status(404).send('Social card renderer');
});

app.use('/api', postRoutes);
app.use('/api/meta', metaRoutes);
// v2 public news endpoints (latest / top / trending / popular / :slug)
app.use('/api/news', newsRoutes);
// RSS feed management and monitoring
app.use('/api/rss', rssRoutes);
// v2 admin endpoints (protected by requireAdmin middleware)
app.use('/api/admin', adminRoutes);
// Cricbuzz live and completed cricket score endpoints
app.use('/api/cricket', cricketRoutes);
app.use('/api/cricket-proxy', cricketRoutes);
// Public native Web Push subscription endpoints
app.use('/api/push', pushRoutes);
// Public Email Newsletter subscription endpoints
app.use('/api/newsletter', newsletterRoutes);
// Tribuna live and completed football match endpoints
app.use('/api/football', footballRoutes);
// Economic, Market Holidays and Earnings Calendar endpoints
app.use('/api/calendar', calendarRoutes);
// Interactive News Poll of the Day endpoints
app.use('/api/polls', pollRoutes);
// Interactive Daily News Intelligence Quiz endpoints
app.use('/api/quiz', quizRoutes);
// Interactive OpenAPI / Swagger Documentation
app.use('/api/docs', docsRoutes);
app.use('/api/countries', countryRoutes);
app.use('/api/pdf', pdfRouter);
app.use('/api/pdf', pdfRoutes);
app.post('/api/admin/relations', bilateralRelCtrl.createRelation);
app.put('/api/admin/relations/:id', bilateralRelCtrl.updateRelation);
app.delete('/api/admin/relations/:id', bilateralRelCtrl.deleteRelation);
app.use('/api', countrySectionRoutes);
app.use('/api/completeness', completenessRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/admin', adminHealthRoutes);
app.use('/api/relationships', relationshipRoutes);
app.use('/api/summits', summitsRoutes);
app.use('/api/map', mapRoutes);
app.use('/api/security', securityRoutes);
app.use('/docs', docsRoutes);

app.use(errorLogger);
app.use(errorHandler);

export default app;
