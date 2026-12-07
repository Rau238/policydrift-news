import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();

/**
 * GET /api/relationships/health
 * Completeness dashboard for all country_relationships, sorted by lowest completeness first.
 */
router.get('/health', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        CONCAT(cr.country_a, '-', cr.country_b) AS pair,
        cr.country_a,
        cr.country_b,
        cr.status,
        CASE WHEN cr.diplomatic_relations IS NOT NULL AND JSON_LENGTH(cr.diplomatic_relations) > 0 THEN 1 ELSE 0 END AS has_diplomatic,
        CASE WHEN cr.strategic_partnership IS NOT NULL AND JSON_LENGTH(cr.strategic_partnership) > 0 THEN 1 ELSE 0 END AS has_strategic,
        CASE WHEN cr.defence_cooperation IS NOT NULL AND JSON_LENGTH(cr.defence_cooperation) > 0 THEN 1 ELSE 0 END AS has_defence,
        CASE WHEN cr.trade_relations IS NOT NULL AND JSON_LENGTH(cr.trade_relations) > 0 THEN 1 ELSE 0 END AS has_trade,
        CASE WHEN cr.border_disputes IS NOT NULL AND JSON_LENGTH(cr.border_disputes) > 0 THEN 1 ELSE 0 END AS has_border,
        CASE WHEN cr.political_tensions IS NOT NULL AND JSON_LENGTH(cr.political_tensions) > 0 THEN 1 ELSE 0 END AS has_tensions,
        CASE WHEN cr.treaties IS NOT NULL AND JSON_LENGTH(cr.treaties) > 0 THEN 1 ELSE 0 END AS has_treaties,
        CASE WHEN cr.historical_developments IS NOT NULL AND JSON_LENGTH(cr.historical_developments) > 0 THEN 1 ELSE 0 END AS has_history,
        (SELECT COUNT(*) FROM relationship_events re WHERE re.country_a = cr.country_a AND re.country_b = cr.country_b) AS timeline_count,
        0 AS news_24h,
        COALESCE(cr.data_completeness, 0) AS completeness
      FROM country_relationships cr
      ORDER BY completeness ASC, pair ASC
    `);
    res.json({ relationships: rows, total: rows.length });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/relationships/audit
 * Read-only audit log filtered to entity='relationship'.
 */
router.get('/audit', async (req, res, next) => {
  try {
    const pair = String(req.query.pair || '').trim().toUpperCase();
    const actor = String(req.query.actor || '').trim();
    const from = String(req.query.from || '').trim();
    const to = String(req.query.to || '').trim();

    const where = [`entity = 'relationship'`];
    const params = [];

    if (pair) {
      where.push(`(entity_id = ? OR country_code = ?)`);
      params.push(pair, pair);
    }
    if (actor) {
      where.push(`actor LIKE ?`);
      params.push(`%${actor}%`);
    }
    if (from) {
      where.push(`created_at >= ?`);
      params.push(from);
    }
    if (to) {
      where.push(`created_at <= ?`);
      params.push(`${to} 23:59:59`);
    }

    const [rows] = await pool.query(
      `SELECT id, created_at, actor, COALESCE(entity_id, country_code) AS pair, field_name, old_value, new_value
       FROM audit_logs
       WHERE ${where.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT 200`,
      params
    );
    res.json({ logs: rows });
  } catch (err) {
    next(err);
  }
});

export default router;
