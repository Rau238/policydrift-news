import { Router } from 'express';
import { pool } from '../../db/pool.js';

const router = Router();

// GET /api/security/global?days=7&limit=20&region=&event_type=
router.get('/global', async (req, res, next) => {
  try {
    const days = Math.min(Math.max(Number(req.query.days) || 7, 1), 365);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 200);
    const region = req.query.region ? String(req.query.region).trim() : '';
    const eventType = req.query.event_type ? String(req.query.event_type).trim() : '';

    const conditions = ['event_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)'];
    const params = [days];

    if (region) {
      conditions.push('region = ?');
      params.push(region);
    }
    if (eventType) {
      conditions.push('event_type = ?');
      params.push(eventType);
    }

    const [rows] = await pool.query(
      `SELECT id, source, event_date, country_code, region, event_type,
              actor1, actor2, fatalities, description, source_url, created_at
       FROM security_events
       WHERE ${conditions.join(' AND ')}
       ORDER BY event_date DESC, id DESC
       LIMIT ?`,
      [...params, limit]
    );

    res.json({ items: rows, total: rows.length, days });
  } catch (err) {
    next(err);
  }
});

// GET /api/security/country/:code?days=30
router.get('/country/:code', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 365);

    const [rows] = await pool.query(
      `SELECT id, source, event_date, country_code, region, event_type,
              actor1, actor2, fatalities, description, source_url, created_at
       FROM security_events
       WHERE UPPER(country_code) = ?
         AND event_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       ORDER BY event_date DESC, id DESC
       LIMIT 50`,
      [code, days]
    );

    res.json({ items: rows, total: rows.length, country_code: code, days });
  } catch (err) {
    next(err);
  }
});

export default router;
