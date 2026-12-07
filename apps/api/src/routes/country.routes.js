import { Router } from 'express';
import { pool } from '../db/pool.js';
import { ensureSyncTables, syncSingleCountry } from '../workers/countryDataSync.worker.js';
import { getCountryRelationships } from '../modules/relationships/relationship.controller.js';
import { logProfileAudit } from '../utils/countryAudit.js';

const router = Router();

/**
 * GET /api/countries/health
 * Completeness dashboard: single SQL with CASE WHEN per field, sorted by lowest completeness first.
 */
router.get('/health', async (req, res, next) => {
  try {
    await ensureSyncTables();
    const [rows] = await pool.query(`
      SELECT
        c.iso_alpha3 AS code,
        c.name,
        CASE WHEN cp.economy_gdp IS NOT NULL AND JSON_LENGTH(cp.economy_gdp) > 0 THEN 1 ELSE 0 END AS has_economy,
        CASE WHEN cp.military_expenditure IS NOT NULL AND JSON_LENGTH(cp.military_expenditure) > 0 THEN 1 ELSE 0 END AS has_military,
        CASE WHEN cp.imports_exports IS NOT NULL AND JSON_LENGTH(cp.imports_exports) > 0 THEN 1 ELSE 0 END AS has_trade,
        CASE WHEN cp.sanctions IS NOT NULL AND JSON_LENGTH(cp.sanctions) > 0 THEN 1 ELSE 0 END AS has_sanctions,
        CASE WHEN EXISTS (SELECT 1 FROM country_historical_events che WHERE che.country_code = c.iso_alpha3) THEN 1 ELSE 0 END AS has_history,
        CASE WHEN EXISTS (SELECT 1 FROM posts p WHERE p.status = 'published' AND (p.title LIKE CONCAT('%', c.name, '%') OR p.summary LIKE CONCAT('%', c.name, '%')) LIMIT 1) THEN 1 ELSE 0 END AS has_news,
        (
          (CASE WHEN cp.economy_gdp IS NOT NULL AND JSON_LENGTH(cp.economy_gdp) > 0 THEN 1 ELSE 0 END) +
          (CASE WHEN cp.military_expenditure IS NOT NULL AND JSON_LENGTH(cp.military_expenditure) > 0 THEN 1 ELSE 0 END) +
          (CASE WHEN cp.imports_exports IS NOT NULL AND JSON_LENGTH(cp.imports_exports) > 0 THEN 1 ELSE 0 END) +
          (CASE WHEN cp.sanctions IS NOT NULL AND JSON_LENGTH(cp.sanctions) > 0 THEN 1 ELSE 0 END) +
          (CASE WHEN EXISTS (SELECT 1 FROM country_historical_events che WHERE che.country_code = c.iso_alpha3) THEN 1 ELSE 0 END) +
          (CASE WHEN EXISTS (SELECT 1 FROM posts p WHERE p.status = 'published' AND (p.title LIKE CONCAT('%', c.name, '%') OR p.summary LIKE CONCAT('%', c.name, '%')) LIMIT 1) THEN 1 ELSE 0 END)
        ) AS completeness_score,
        cp.last_synced_at
      FROM countries c
      LEFT JOIN country_profiles cp ON cp.country_code = c.iso_alpha3
      WHERE c.iso_alpha3 IS NOT NULL AND c.iso_alpha3 != ''
      ORDER BY completeness_score ASC, c.name ASC
    `);
    res.json({ countries: rows, total: rows.length });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/countries/pending
 * List pending_updates for Head of State / profile review queue.
 */
router.get('/pending', async (req, res, next) => {
  try {
    const status = String(req.query.status || 'pending').toLowerCase();
    const [rows] = await pool.query(
      `SELECT p.id, p.country_code, c.name AS country_name, p.field_name, p.old_value, p.new_value, p.source_url, p.status, p.created_at, p.reviewed_by, p.reviewed_at
       FROM pending_updates p
       LEFT JOIN countries c ON c.iso_alpha3 = p.country_code
       WHERE p.status = ?
       ORDER BY p.created_at DESC`,
      [status]
    );
    res.json({ updates: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/countries/pending/:id/approve
 * Approve a pending update: update country_profiles, write country_sources, log audit.
 */
router.post('/pending/:id/approve', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const reviewer = String(req.body?.reviewed_by || 'admin').slice(0, 120);
    const [rows] = await pool.query(`SELECT * FROM pending_updates WHERE id = ? LIMIT 1`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Pending update not found' });

    const item = rows[0];
    if (item.status !== 'pending') {
      return res.status(400).json({ error: `Update already ${item.status}` });
    }

    const allowedFields = new Set(['head_of_state', 'head_of_government', 'capital', 'overview']);
    if (!allowedFields.has(item.field_name)) {
      return res.status(400).json({ error: `Unsupported field: ${item.field_name}` });
    }

    await pool.query(
      `INSERT INTO country_profiles (country_code, ${item.field_name}, last_synced_at)
       VALUES (?, ?, NOW())
       ON DUPLICATE KEY UPDATE ${item.field_name} = VALUES(${item.field_name}), last_synced_at = NOW()`,
      [item.country_code, item.new_value]
    );

    await logProfileAudit(item.country_code, reviewer, item.field_name, item.old_value, item.new_value);

    if (item.source_url) {
      await pool.query(
        `INSERT INTO country_sources (country_code, field_name, source_name, source_url, fetched_at)
         VALUES (?, ?, 'Wikipedia (Reviewed)', ?, NOW())
         ON DUPLICATE KEY UPDATE source_name = VALUES(source_name), source_url = VALUES(source_url), fetched_at = NOW()`,
        [item.country_code, item.field_name, item.source_url.slice(0, 512)]
      );
    }

    await pool.query(
      `UPDATE pending_updates SET status = 'approved', reviewed_by = ?, reviewed_at = NOW() WHERE id = ?`,
      [reviewer, id]
    );

    res.json({ approved: true, id });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/countries/pending/:id/reject
 * Reject a pending update.
 */
router.post('/pending/:id/reject', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const reviewer = String(req.body?.reviewed_by || 'admin').slice(0, 120);
    await pool.query(
      `UPDATE pending_updates SET status = 'rejected', reviewed_by = ?, reviewed_at = NOW() WHERE id = ? AND status = 'pending'`,
      [reviewer, id]
    );
    res.json({ rejected: true, id });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/countries
 * List countries with their last_synced_at timestamp.
 */
router.get('/', async (req, res, next) => {
  try {
    await ensureSyncTables();
    const [rows] = await pool.query(`
      SELECT
        c.id,
        c.iso_alpha3 AS code,
        c.iso_alpha2 AS code_alpha2,
        c.name,
        c.region,
        c.subregion,
        c.capital,
        c.population,
        c.flag_path AS flag_url,
        cp.last_synced_at
      FROM countries c
      LEFT JOIN country_profiles cp ON cp.country_code = c.iso_alpha3
      WHERE c.iso_alpha3 IS NOT NULL AND c.iso_alpha3 != ''
      ORDER BY c.name ASC
    `);
    res.json({ countries: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/countries/:code
 * Get single country details, profile (economy_gdp, military_expenditure), and sources.
 */
router.get('/:code', async (req, res, next) => {
  try {
    await ensureSyncTables();
    const code = String(req.params.code || '').trim().toUpperCase();
    const [countries] = await pool.query(
      `SELECT
         c.id,
         c.iso_alpha3 AS code,
         c.iso_alpha2 AS code_alpha2,
         c.name,
         c.official_name,
         c.region,
         c.subregion,
         c.capital,
         c.population,
         c.area_km2,
         c.flag_path AS flag_url,
         cp.economy_gdp,
         cp.military_expenditure,
         cp.imports_exports,
         cp.sanctions,
         cp.last_synced_at
       FROM countries c
       LEFT JOIN country_profiles cp ON cp.country_code = c.iso_alpha3
       WHERE c.iso_alpha3 = ? OR c.iso3 = ?
       LIMIT 1`,
      [code, code]
    );

    if (countries.length === 0) {
      return res.status(404).json({ error: `Country not found: ${code}` });
    }

    const [sources] = await pool.query(
      `SELECT field_name, source_name, source_url, fetched_at
       FROM country_sources
       WHERE country_code = ?
       ORDER BY field_name ASC`,
      [code]
    );

    const [organizations] = await pool.query(
      `SELECT id, org_name, member_since
       FROM country_organizations
       WHERE country_code = ?
       ORDER BY org_name ASC`,
      [code]
    );

    res.json({
      country: countries[0],
      sources,
      organizations,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/countries/:code/news?limit=10
 * Latest news tagged with this country's ISO3 code.
 */
router.get('/:code/news', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10) || 10, 1), 50);

    const [rows] = await pool.query(
      `SELECT id, title, excerpt AS summary, published_at, original_url AS url, slug
       FROM posts
       WHERE FIND_IN_SET(?, country_tags)
       ORDER BY published_at DESC
       LIMIT ?`,
      [code, limit]
    );

    res.json({ code, news: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/countries/:code/history
 * Historical events timeline for this country.
 */
router.get('/:code/history', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const [rows] = await pool.query(
      `SELECT id, country_code, year, event_title, description
       FROM country_historical_events
       WHERE country_code = ?
       ORDER BY year ASC`,
      [code]
    );
    res.json({ code, events: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/countries/:code/relationships?limit=6
 */
router.get('/:code/relationships', getCountryRelationships);

/**
 * POST /api/countries/:code/resync
 * Enqueue a single-country sync job.
 */
router.post('/:code/resync', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code || code.length !== 3) {
      return res.status(400).json({ error: 'Valid 3-letter ISO3 country code is required' });
    }

    // Enqueue single-country job in background
    setImmediate(() => {
      syncSingleCountry(code).catch((err) => {
        console.error(`[country-resync] Failed for ${code}:`, err.message);
      });
    });

    res.status(202).json({
      queued: true,
      code,
      message: `Single-country sync enqueued for ${code}`,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/countries/:code/organizations
 * Add an organization membership for a country.
 */
router.post('/:code/organizations', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const orgName = String(req.body?.org_name || '').trim();
    const memberSince = req.body?.member_since ? Number(req.body.member_since) : null;

    if (!code || code.length !== 3) {
      return res.status(400).json({ error: 'Valid 3-letter ISO3 country code is required' });
    }
    if (!orgName) {
      return res.status(400).json({ error: 'org_name is required' });
    }

    const [result] = await pool.query(
      `INSERT INTO country_organizations (country_code, org_name, member_since)
       VALUES (?, ?, ?)`,
      [code, orgName, Number.isFinite(memberSince) ? memberSince : null]
    );

    res.status(201).json({
      id: result.insertId,
      country_code: code,
      org_name: orgName,
      member_since: Number.isFinite(memberSince) ? memberSince : null,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/countries/:code/organizations/:orgId
 * Remove an organization membership row.
 */
router.delete('/:code/organizations/:orgId', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const orgId = Number(req.params.orgId);
    if (!Number.isFinite(orgId)) {
      return res.status(400).json({ error: 'Invalid organization row id' });
    }

    await pool.query(
      `DELETE FROM country_organizations WHERE id = ? AND country_code = ?`,
      [orgId, code]
    );

    res.json({ deleted: true, id: orgId });
  } catch (err) {
    next(err);
  }
});

export default router;
