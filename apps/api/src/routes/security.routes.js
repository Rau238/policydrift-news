import { Router } from 'express';
import { pool } from '../db/pool.js';
import { recomputeAndPersistSecurityEventCompleteness } from '../modules/completeness/completeness.service.js';

const router = Router();

// GET /api/security/global?days=7&limit=20&region=&event_type=
router.get('/global', async (req, res, next) => {
  try {
    const days = Math.min(Math.max(parseInt(req.query.days, 10) || 7, 1), 365);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 200);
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

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT id, source, event_date, country_code, region, event_type,
              actor1, actor2, fatalities, description, source_url, created_at
       FROM security_events
       ${whereClause}
       ORDER BY event_date DESC, fatalities DESC, id DESC
       LIMIT ?`,
      [...params, limit]
    );

    res.json({ events: Array.isArray(rows) ? rows : [], days, limit });
  } catch (err) {
    next(err);
  }
});

// GET /api/security/country/:code?days=30
router.get('/country/:code', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase().slice(0, 3);
    const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365);

    const [rows] = await pool.query(
      `SELECT id, source, event_date, country_code, region, event_type,
              actor1, actor2, fatalities, description, source_url, created_at
       FROM security_events
       WHERE country_code = ?
         AND event_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       ORDER BY event_date DESC, fatalities DESC, id DESC
       LIMIT 50`,
      [code, days]
    );

    res.json({ country_code: code, days, events: Array.isArray(rows) ? rows : [] });
  } catch (err) {
    next(err);
  }
});

// POST /api/security
router.post('/', async (req, res, next) => {
  try {
    const {
      source = 'manual',
      event_date,
      country_code,
      region,
      event_type,
      actor1,
      actor2,
      fatalities = 0,
      description,
      source_url,
    } = req.body || {};

    if (!event_date) {
      return res.status(400).json({ error: 'event_date is required (YYYY-MM-DD)' });
    }

    const conn = await pool.getConnection();
    let insertId;
    try {
      await conn.beginTransaction();
      const [result] = await conn.query(
        `INSERT INTO security_events
           (source, event_date, country_code, region, event_type, actor1, actor2, fatalities, description, source_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ['acled', 'gdelt', 'manual'].includes(source) ? source : 'manual',
          String(event_date).slice(0, 10),
          country_code ? String(country_code).toUpperCase().slice(0, 3) : null,
          region ? String(region).slice(0, 100) : null,
          event_type ? String(event_type).slice(0, 100) : null,
          actor1 ? String(actor1).slice(0, 200) : null,
          actor2 ? String(actor2).slice(0, 200) : null,
          Number(fatalities) || 0,
          description ? String(description) : null,
          source_url ? String(source_url).slice(0, 500) : null,
        ]
      );
      insertId = result.insertId;
      await recomputeAndPersistSecurityEventCompleteness(insertId, conn);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    const [rows] = await pool.query('SELECT * FROM security_events WHERE id = ?', [
      insertId,
    ]);
    res.status(201).json({ event: rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/security/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'Invalid event id' });
    }

    const {
      source,
      event_date,
      country_code,
      region,
      event_type,
      actor1,
      actor2,
      fatalities = 0,
      description,
      source_url,
    } = req.body || {};

    if (!event_date) {
      return res.status(400).json({ error: 'event_date is required (YYYY-MM-DD)' });
    }

    const [existingRows] = await pool.query('SELECT * FROM security_events WHERE id = ?', [id]);
    if (!existingRows.length) {
      return res.status(404).json({ error: 'Security event not found' });
    }

    const validSource =
      source && ['acled', 'gdelt', 'manual'].includes(source)
        ? source
        : existingRows[0].source || 'manual';

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        `UPDATE security_events
           SET source = ?,
               event_date = ?,
               country_code = ?,
               region = ?,
               event_type = ?,
               actor1 = ?,
               actor2 = ?,
               fatalities = ?,
               description = ?,
               source_url = ?
         WHERE id = ?`,
        [
          validSource,
          String(event_date).slice(0, 10),
          country_code ? String(country_code).toUpperCase().slice(0, 3) : null,
          region ? String(region).slice(0, 100) : null,
          event_type ? String(event_type).slice(0, 100) : null,
          actor1 ? String(actor1).slice(0, 200) : null,
          actor2 ? String(actor2).slice(0, 200) : null,
          Number(fatalities) || 0,
          description ? String(description) : null,
          source_url ? String(source_url).slice(0, 500) : null,
          id,
        ]
      );
      await recomputeAndPersistSecurityEventCompleteness(id, conn);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    const [rows] = await pool.query('SELECT * FROM security_events WHERE id = ?', [id]);
    res.json({ event: rows[0] });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/security/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'Invalid event id' });
    }
    await pool.query('DELETE FROM security_events WHERE id = ?', [id]);
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

export default router;
