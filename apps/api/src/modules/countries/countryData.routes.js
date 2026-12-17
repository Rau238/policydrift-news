const express = require('express');
const { sortCountries, sortSections, sortEntries } = require('./lib/sort');
const { SECTIONS, getSectionMeta } = require('./lib/sections');
const { validateEntry } = require('./lib/validation');

function createCountryDataRouter({ db, requireAdmin }) {
  const router = express.Router();

  const isAdminCaller = (req) => Boolean(req.user && (req.user.role === 'admin' || req.user.isAdmin));

  // 1. GET /api/countries
  router.get('/countries', async (_req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT c.*,
                MAX(cse.updated_at) AS last_updated,
                SUM(CASE WHEN cse.status = 'published' THEN 1 ELSE 0 END) AS published_count,
                MAX(CASE WHEN cse.section_key = 'risk' AND cse.status = 'published'
                    THEN JSON_UNQUOTE(JSON_EXTRACT(cse.payload, '$.overall_risk')) END) AS risk_tier
         FROM countries c
         LEFT JOIN country_section_entries cse ON cse.country_code = c.code
         GROUP BY c.code`
      );
      return res.json({ items: sortCountries(rows) });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Failed to load countries' });
    }
  });

  // 2. GET /api/countries/:code
  router.get('/countries/:code', async (req, res) => {
    try {
      const code = String(req.params.code || '').toUpperCase();
      const [[country]] = await db.query(`SELECT * FROM countries WHERE code = ?`, [code]);
      if (!country) return res.status(404).json({ error: 'Country not found' });

      const admin = isAdminCaller(req);
      const [entries] = await db.query(
        `SELECT * FROM country_section_entries
         WHERE country_code = ? ${admin ? "AND status != 'archived'" : "AND status = 'published'"}`,
        [code]
      );

      const grouped = SECTIONS.map((meta) => ({
        meta,
        entries: sortEntries(entries.filter((e) => e.section_key === meta.key)),
      }));

      return res.json({ country, sections: sortSections(grouped) });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Failed to load country' });
    }
  });

  // 3. GET /api/countries/:code/:section
  router.get('/countries/:code/:section', async (req, res) => {
    try {
      const code = String(req.params.code || '').toUpperCase();
      const meta = getSectionMeta(req.params.section);
      if (!meta) return res.status(404).json({ error: 'Invalid section key' });

      const admin = isAdminCaller(req);
      const [entries] = await db.query(
        `SELECT * FROM country_section_entries
         WHERE country_code = ? AND section_key = ?
         ${admin ? "AND status != 'archived'" : "AND status = 'published'"}`,
        [code, meta.key]
      );

      return res.json({ meta, entries: sortEntries(entries) });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Failed to load section' });
    }
  });

  // 4. POST /api/admin/data
  router.post('/admin/data', requireAdmin, async (req, res) => {
    try {
      const check = validateEntry(req.body);
      if (!check.ok) {
        return res.status(422).json({ error: 'Validation failed', fields: check.fields });
      }

      const {
        country_code,
        section_key,
        payload = {},
        source_name = null,
        source_url = null,
        confidence = 'reported',
        as_of = null,
        status = 'draft',
      } = req.body;

      const [result] = await db.query(
        `INSERT INTO country_section_entries
         (country_code, section_key, payload, source_name, source_url, confidence, as_of, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(country_code).toUpperCase(),
          section_key,
          JSON.stringify(payload),
          source_name,
          source_url,
          confidence,
          as_of,
          status,
        ]
      );

      const [[entry]] = await db.query(`SELECT * FROM country_section_entries WHERE id = ?`, [
        result.insertId,
      ]);

      await db.query(
        `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, diff)
         VALUES (?, 'CREATE', 'country_section_entry', ?, ?)`,
        [req.user?.id || 'admin', result.insertId, JSON.stringify(req.body)]
      );

      return res.status(201).json({ entry });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Failed to create entry' });
    }
  });

  // 5. PUT /api/admin/data/:id
  router.put('/admin/data/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const [[existing]] = await db.query(`SELECT * FROM country_section_entries WHERE id = ?`, [id]);
      if (!existing) return res.status(404).json({ error: 'Entry not found' });

      const check = validateEntry({ ...existing, ...req.body });
      if (!check.ok) {
        return res.status(422).json({ error: 'Validation failed', fields: check.fields });
      }

      const oldPayload =
        typeof existing.payload === 'string' ? JSON.parse(existing.payload) : existing.payload || {};
      const newPayload = req.body.payload ?? oldPayload;

      const changed = {};
      for (const key of new Set([...Object.keys(oldPayload), ...Object.keys(newPayload)])) {
        if (JSON.stringify(oldPayload[key]) !== JSON.stringify(newPayload[key])) {
          changed[key] = { from: oldPayload[key] ?? null, to: newPayload[key] ?? null };
        }
      }

      await db.query(
        `UPDATE country_section_entries
         SET payload = ?, source_name = ?, source_url = ?, confidence = ?, as_of = ?, status = ?
         WHERE id = ?`,
        [
          JSON.stringify(newPayload),
          req.body.source_name ?? existing.source_name,
          req.body.source_url ?? existing.source_url,
          req.body.confidence ?? existing.confidence,
          req.body.as_of ?? existing.as_of,
          req.body.status ?? existing.status,
          id,
        ]
      );

      const [[entry]] = await db.query(`SELECT * FROM country_section_entries WHERE id = ?`, [id]);

      await db.query(
        `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, diff)
         VALUES (?, 'UPDATE', 'country_section_entry', ?, ?)`,
        [req.user?.id || 'admin', id, JSON.stringify(changed)]
      );

      return res.json({ entry });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Failed to update entry' });
    }
  });

  // 6. DELETE /api/admin/data/:id
  router.delete('/admin/data/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const [[existing]] = await db.query(`SELECT id FROM country_section_entries WHERE id = ?`, [id]);
      if (!existing) return res.status(404).json({ error: 'Entry not found' });

      await db.query(`UPDATE country_section_entries SET status = 'archived' WHERE id = ?`, [id]);

      await db.query(
        `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, diff)
         VALUES (?, 'ARCHIVE', 'country_section_entry', ?, ?)`,
        [req.user?.id || 'admin', id, JSON.stringify({ status: { from: 'active', to: 'archived' } })]
      );

      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: err?.message || 'Failed to archive entry' });
    }
  });

  return router;
}

module.exports = { createCountryDataRouter };
