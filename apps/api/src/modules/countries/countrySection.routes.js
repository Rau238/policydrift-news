import { Router } from 'express';
import { pool } from '../../db/pool.js';
import { requireRole } from '../../middleware/auth.middleware.js';
import { validateDescription } from './descriptionValidator.js';

const router = Router();

const VALID_CONFIDENCE = new Set(['verified', 'reported', 'estimated']);
const VALID_STATUS = new Set(['draft', 'published']);

function validateEntryBody(body) {
  const errors = [];
  if (!body || typeof body !== 'object') {
    return ['Request body must be a JSON object'];
  }
  if (!body.source_name || !String(body.source_name).trim()) {
    errors.push('source_name is required');
  }
  if (!body.source_url || !String(body.source_url).trim()) {
    errors.push('source_url is required');
  }
  const confidence = String(body.confidence || 'reported').toLowerCase();
  if (!VALID_CONFIDENCE.has(confidence)) {
    errors.push('confidence must be verified, reported, or estimated');
  }
  if (!body.last_verified || !/^\d{4}-\d{2}-\d{2}/.test(String(body.last_verified))) {
    errors.push('last_verified (YYYY-MM-DD) is required');
  }
  if (!body.payload || typeof body.payload !== 'object') {
    errors.push('payload object is required');
  }
  return errors;
}

/**
 * GET /api/countries/:code/sections/:sectionKey
 * Public: returns published entries (or all if ?includeDrafts=1)
 */
router.get('/countries/:code/sections/:sectionKey', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const sectionKey = String(req.params.sectionKey || '').trim();
    const includeDrafts = req.query.includeDrafts === '1';

    const whereStatus = includeDrafts ? '' : "AND status = 'published'";
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, source_name, source_url,
              confidence, DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified,
              status, created_by, created_at, updated_at
       FROM country_section_entries
       WHERE country_code = ? AND section_key = ? ${whereStatus}
       ORDER BY id DESC`,
      [code, sectionKey]
    );

    const entries = rows.map((r) => ({
      ...r,
      payload: typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload,
    }));

    res.json({ code, sectionKey, entries });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/countries/:code/sections/:sectionKey
 */
router.post(
  '/admin/countries/:code/sections/:sectionKey',
  requireRole('admin', 'editor'),
  async (req, res, next) => {
    try {
      const code = String(req.params.code || '').trim().toUpperCase();
      const sectionKey = String(req.params.sectionKey || '').trim();
      const errors = validateEntryBody(req.body);
      if (errors.length > 0) {
        return res.status(400).json({ error: errors.join('; ') });
      }

      const descCheck = validateDescription(req.body.payload);
      if (!descCheck.ok) {
        return res.status(422).json({ error: 'Validation failed', errors: descCheck.errors });
      }

      const cleanPayload = { ...req.body.payload };
      delete cleanPayload.verification_history;

      const confidence = String(req.body.confidence || 'reported').toLowerCase();
      const status = VALID_STATUS.has(String(req.body.status || 'published').toLowerCase())
        ? String(req.body.status || 'published').toLowerCase()
        : 'published';
      const lastVerified = String(req.body.last_verified).slice(0, 10);
      const rawUserId = req.user?.id;
      const userId = rawUserId !== undefined && rawUserId !== null && Number.isFinite(Number(rawUserId))
        ? Number(rawUserId)
        : null;

      const [result] = await pool.query(
        `INSERT INTO country_section_entries
          (country_code, section_key, payload, payload_schema_version, validation_errors, source_name, source_url, confidence, last_verified, status, created_by)
         VALUES (?, ?, ?, 1, NULL, ?, ?, ?, ?, ?, ?)`,
        [
          code,
          sectionKey,
          JSON.stringify(cleanPayload),
          String(req.body.source_name).trim(),
          String(req.body.source_url).trim(),
          confidence,
          lastVerified,
          status,
          userId,
        ]
      );

      await pool.query(
        `INSERT INTO audit_logs (actor_id, action, entity, entity_id, diff)
         VALUES (?, 'create', 'country_section_entries', ?, ?)`,
        [
          String(userId ?? req.user?.email ?? 'system').slice(0, 64),
          String(result.insertId),
          JSON.stringify({ created: cleanPayload, confidence, status }),
        ]
      );

      await syncEntryRelations(id, req.body.payload);
    const [rows] = await pool.query(
        `SELECT id, country_code, section_key, payload, source_name, source_url,
                confidence, DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified,
                status, created_by, created_at, updated_at
         FROM country_section_entries WHERE id = ?`,
        [result.insertId]
      );

      await syncEntryRelations(result.insertId, req.body.payload);
      const entry = rows[0];
      entry.payload = typeof entry.payload === 'string' ? JSON.parse(entry.payload) : entry.payload;
      res.status(201).json({ entry });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PUT /api/admin/sections/:id
 */
router.put('/admin/sections/:id', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const errors = validateEntryBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join('; ') });
    }

    const descCheck = validateDescription(req.body.payload);
    if (!descCheck.ok) {
      return res.status(422).json({ error: 'Validation failed', errors: descCheck.errors });
    }

    const [existingRows] = await pool.query(
      `SELECT id, country_code, section_key, payload, source_name, source_url,
              confidence, DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified, status
       FROM country_section_entries WHERE id = ?`,
      [id]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Section entry not found' });
    }
    const existing = existingRows[0];
    const oldPayload =
      typeof existing.payload === 'string' ? JSON.parse(existing.payload) : existing.payload || {};

    const confidence = String(req.body.confidence || 'reported').toLowerCase();
    const status = VALID_STATUS.has(String(req.body.status || 'published').toLowerCase())
      ? String(req.body.status || 'published').toLowerCase()
      : 'published';
    const lastVerified = String(req.body.last_verified).slice(0, 10);
    const sourceName = String(req.body.source_name).trim();
    const sourceUrl = String(req.body.source_url).trim();

    const newPayload = { ...req.body.payload };
    const existingHistory = Array.isArray(oldPayload.verification_history)
      ? [...oldPayload.verification_history]
      : [];

    if (confidence !== existing.confidence) {
      existingHistory.push({
        date: new Date().toISOString().slice(0, 10),
        from: existing.confidence,
        to: confidence,
        by: req.user?.email || req.user?.name || String(req.user?.id || 'admin'),
      });
    }
    if (existingHistory.length > 0) {
      newPayload.verification_history = existingHistory;
    } else {
      delete newPayload.verification_history;
    }

    const changes = {};
    const allKeys = new Set([...Object.keys(oldPayload), ...Object.keys(newPayload)]);
    for (const k of allKeys) {
      if (JSON.stringify(oldPayload[k]) !== JSON.stringify(newPayload[k])) {
        changes[k] = { from: oldPayload[k] ?? null, to: newPayload[k] ?? null };
      }
    }
    if (confidence !== existing.confidence) changes.confidence = { from: existing.confidence, to: confidence };
    if (status !== existing.status) changes.status = { from: existing.status, to: status };
    if (sourceName !== existing.source_name) changes.source_name = { from: existing.source_name, to: sourceName };
    if (sourceUrl !== existing.source_url) changes.source_url = { from: existing.source_url, to: sourceUrl };
    if (lastVerified !== existing.last_verified) changes.last_verified = { from: existing.last_verified, to: lastVerified };

    await pool.query(
      `UPDATE country_section_entries
       SET payload = ?, payload_schema_version = 1, validation_errors = NULL,
           source_name = ?, source_url = ?, confidence = ?, last_verified = ?, status = ?
       WHERE id = ?`,
      [
        JSON.stringify(newPayload),
        sourceName,
        sourceUrl,
        confidence,
        lastVerified,
        status,
        id,
      ]
    );

    const actorId = String(req.user?.id ?? req.user?.email ?? 'system').slice(0, 64);
    await pool.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id, diff)
       VALUES (?, 'update', 'country_section_entries', ?, ?)`,
      [actorId, String(id), JSON.stringify(changes)]
    );

    await syncEntryRelations(id, req.body.payload);
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, source_name, source_url,
              confidence, DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified,
              status, created_by, created_at, updated_at
       FROM country_section_entries WHERE id = ?`,
      [id]
    );

    const entry = rows[0];
    entry.payload = typeof entry.payload === 'string' ? JSON.parse(entry.payload) : entry.payload;
    res.json({ entry });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/admin/sections/:id
 */
router.delete('/admin/sections/:id', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [existingRows] = await pool.query(
      `SELECT id, country_code, section_key FROM country_section_entries WHERE id = ?`,
      [id]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Section entry not found' });
    }
    const [result] = await pool.query(`DELETE FROM country_section_entries WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Section entry not found' });
    }
    const actorId = String(req.user?.id ?? req.user?.email ?? 'system').slice(0, 64);
    await pool.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id, diff)
       VALUES (?, 'delete', 'country_section_entries', ?, ?)`,
      [
        actorId,
        String(id),
        JSON.stringify({
          deleted: true,
          country_code: existingRows[0].country_code,
          section_key: existingRows[0].section_key,
        }),
      ]
    );
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/countries/:code/freshness
 * Public: returns MAX(updated_at) across all published sections for this country
 */
router.get('/countries/:code/freshness', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    await syncEntryRelations(id, req.body.payload);
    const [rows] = await pool.query(
      `SELECT MAX(updated_at) AS last_updated
       FROM country_section_entries
       WHERE country_code = ? AND status = 'published'`,
      [code]
    );
    const lastUpdated = rows[0]?.last_updated || null;
    const daysAgo = lastUpdated
      ? Math.max(0, Math.floor((Date.now() - new Date(lastUpdated).getTime()) / 86400000))
      : null;
    res.json({ code, last_updated: lastUpdated, days_ago: daysAgo });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/countries/:code/dossier
 * Aggregate endpoint: returns all published sections in one payload + last_updated
 */
router.get('/countries/:code/dossier', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    await syncEntryRelations(id, req.body.payload);
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, source_name, source_url,
              confidence, DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified,
              status, updated_at
       FROM country_section_entries
       WHERE country_code = ? AND status = 'published'
       ORDER BY id DESC`,
      [code]
    );

    const sections = {};
    let lastUpdated = null;
    for (const r of rows) {
      const entry = {
        ...r,
        payload: typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload,
      };
      if (!sections[r.section_key]) sections[r.section_key] = [];
      sections[r.section_key].push(entry);
      if (r.updated_at && (!lastUpdated || new Date(r.updated_at) > new Date(lastUpdated))) {
        lastUpdated = r.updated_at;
      }
    }

    const daysAgo = lastUpdated
      ? Math.max(0, Math.floor((Date.now() - new Date(lastUpdated).getTime()) / 86400000))
      : null;

    res.json({
      code,
      last_updated: lastUpdated,
      days_ago: daysAgo,
      sections,
    });
  } catch (err) {
    console.error('[countrySection.dossier] failed:', err?.message || err);
    next(err);
  }
});

/**
 * GET /api/countries/:code/export?format=json|csv
 * Export all published sections for a country
 */
router.get('/countries/:code/export', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    const format = String(req.query.format || 'json').toLowerCase();
    await syncEntryRelations(id, req.body.payload);
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, source_name, source_url,
              confidence, DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified,
              updated_at
       FROM country_section_entries
       WHERE country_code = ? AND status = 'published'
       ORDER BY section_key ASC, id DESC`,
      [code]
    );

    const entries = rows.map((r) => ({
      ...r,
      payload: typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload,
    }));

    if (format === 'csv') {
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const header = ['id', 'country_code', 'section_key', 'source_name', 'source_url', 'confidence', 'last_verified', 'payload'];
      const lines = [
        header.join(','),
        ...entries.map((e) =>
          [
            esc(e.id),
            esc(e.country_code),
            esc(e.section_key),
            esc(e.source_name),
            esc(e.source_url),
            esc(e.confidence),
            esc(e.last_verified),
            esc(JSON.stringify(e.payload)),
          ].join(',')
        ),
      ];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${code}_dossier.csv"`);
      return res.send(lines.join('\n'));
    }

    res.setHeader('Content-Disposition', `attachment; filename="${code}_dossier.json"`);
    return res.json({ code, exported_at: new Date().toISOString(), count: entries.length, entries });
  } catch (err) {
    console.error('[countrySection.export] failed:', err?.message || err);
    next(err);
  }
});

/**
 * Sync entry_relations table and auto-create reverse mirror links on target entries
 * (never overwrites an existing explicit relation on target).
 */
export async function syncEntryRelations(entryId, payload) {
  const relEvents = Array.isArray(payload?.related_events) ? payload.related_events : [];
  const crossLinks = Array.isArray(payload?.cross_links) ? payload.cross_links : [];

  await pool.query('DELETE FROM entry_relations WHERE entry_id = ?', [entryId]);

  const [[sourceRow]] = await pool.query(
    'SELECT id, section_key FROM country_section_entries WHERE id = ? LIMIT 1',
    [entryId]
  );
  if (!sourceRow) return;

  for (const item of relEvents) {
    const targetId = Number(item?.entry_id);
    if (!Number.isFinite(targetId) || targetId === entryId) continue;
    const relation = String(item?.relation || 'related');
    await pool.query(
      'INSERT IGNORE INTO entry_relations (entry_id, related_entry_id, relation, link_type) VALUES (?, ?, ?, ?)',
      [entryId, targetId, relation, 'related_event']
    );
    // Auto reverse-link on target B unless B already links A
    const [[targetRow]] = await pool.query(
      'SELECT id, payload FROM country_section_entries WHERE id = ? LIMIT 1',
      [targetId]
    );
    if (targetRow) {
      const targetPayload =
        typeof targetRow.payload === 'string' ? JSON.parse(targetRow.payload || '{}') : (targetRow.payload || {});
      const targetRels = Array.isArray(targetPayload.related_events) ? targetPayload.related_events : [];
      if (!targetRels.some((r) => Number(r?.entry_id) === entryId)) {
        targetPayload.related_events = [...targetRels, { entry_id: entryId, relation: 'related' }];
        await pool.query('UPDATE country_section_entries SET payload = ? WHERE id = ?', [
          JSON.stringify(targetPayload),
          targetId,
        ]);
        await pool.query(
          'INSERT IGNORE INTO entry_relations (entry_id, related_entry_id, relation, link_type) VALUES (?, ?, ?, ?)',
          [targetId, entryId, 'related', 'related_event']
        );
      }
    }
  }

  for (const item of crossLinks) {
    const targetId = Number(item?.entry_id);
    if (!Number.isFinite(targetId) || targetId === entryId) continue;
    await pool.query(
      'INSERT IGNORE INTO entry_relations (entry_id, related_entry_id, relation, link_type) VALUES (?, ?, ?, ?)',
      [entryId, targetId, 'related', 'cross_link']
    );
    const [[targetRow]] = await pool.query(
      'SELECT id, payload FROM country_section_entries WHERE id = ? LIMIT 1',
      [targetId]
    );
    if (targetRow) {
      const targetPayload =
        typeof targetRow.payload === 'string' ? JSON.parse(targetRow.payload || '{}') : (targetRow.payload || {});
      const targetCross = Array.isArray(targetPayload.cross_links) ? targetPayload.cross_links : [];
      if (!targetCross.some((c) => Number(c?.entry_id) === entryId)) {
        targetPayload.cross_links = [...targetCross, { section: sourceRow.section_key, entry_id: entryId }];
        await pool.query('UPDATE country_section_entries SET payload = ? WHERE id = ?', [
          JSON.stringify(targetPayload),
          targetId,
        ]);
        await pool.query(
          'INSERT IGNORE INTO entry_relations (entry_id, related_entry_id, relation, link_type) VALUES (?, ?, ?, ?)',
          [targetId, entryId, 'related', 'cross_link']
        );
      }
    }
  }
}

/**
 * GET /api/entries/:id/related
 * Public: resolves related_events[] and cross_links[] without leaking draft/restricted entries.
 */
router.get('/entries/:id/related', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[entry]] = await pool.query(
      `SELECT id, country_code, section_key, payload, status FROM country_section_entries WHERE id = ? LIMIT 1`,
      [id]
    );
    if (!entry || entry.status !== 'published') {
      return res.status(404).json({ error: 'Entry not found' });
    }
    const payload = typeof entry.payload === 'string' ? JSON.parse(entry.payload || '{}') : (entry.payload || {});
    if (payload.classification === 'restricted') {
      return res.status(404).json({ error: 'Entry not found' });
    }

    const relEvents = Array.isArray(payload.related_events) ? payload.related_events : [];
    const crossLinks = Array.isArray(payload.cross_links) ? payload.cross_links : [];
    const ids = [...new Set([...relEvents.map((r) => Number(r.entry_id)), ...crossLinks.map((c) => Number(c.entry_id))])].filter(
      (n) => Number.isFinite(n)
    );

    const targetMap = new Map();
    if (ids.length > 0) {
      await syncEntryRelations(id, req.body.payload);
    const [rows] = await pool.query(
        `SELECT id, country_code, section_key, payload, status FROM country_section_entries WHERE id IN (?) AND status = 'published'`,
        [ids]
      );
      for (const r of rows) {
        const tp = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
        if (tp.classification === 'restricted') continue;
        targetMap.set(r.id, {
          entry_id: r.id,
          headline: tp.headline || tp.title || tp.treaty_name || tp.campaign || `Entry #${r.id}`,
          country_code: r.country_code,
          section_key: r.section_key,
          status: r.status,
          url: `/countries/${r.country_code}#section-${r.section_key}-${r.id}`,
        });
      }
    }

    res.json({
      entry_id: entry.id,
      related_events: relEvents
        .map((r) => {
          const t = targetMap.get(Number(r.entry_id));
          return t ? { ...t, relation: r.relation || 'related' } : null;
        })
        .filter(Boolean),
      cross_links: crossLinks
        .map((c) => {
          const t = targetMap.get(Number(c.entry_id));
          return t ? { ...t, section: c.section || t.section_key } : null;
        })
        .filter(Boolean),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/entries/search?q=...&country=IND&includeOtherCountries=false
 */
router.get('/admin/entries/search', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    const country = String(req.query.country || '').trim().toUpperCase();
    const includeOther = String(req.query.includeOtherCountries || 'false') === 'true';

    let sql = `SELECT id, country_code, section_key, payload, status FROM country_section_entries WHERE 1=1`;
    const params = [];
    if (country && !includeOther) {
      sql += ` AND country_code = ?`;
      params.push(country);
    }
    sql += ` ORDER BY id DESC LIMIT 100`;

    await syncEntryRelations(id, req.body.payload);
    const [rows] = await pool.query(sql, params);
    const results = rows
      .map((r) => {
        const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
        const headline = p.headline || p.title || p.treaty_name || p.campaign || `Entry #${r.id}`;
        return {
          id: r.id,
          country_code: r.country_code,
          section_key: r.section_key,
          headline: String(headline),
          status: r.status,
        };
      })
      .filter((item) => !q || String(item.id).includes(q) || item.headline.toLowerCase().includes(q))
      .slice(0, 20);

    res.json({ results });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/entries/:id/links-integrity
 */
router.get('/admin/entries/:id/links-integrity', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[entry]] = await pool.query(
      `SELECT id, payload FROM country_section_entries WHERE id = ? LIMIT 1`,
      [id]
    );
    if (!entry) return res.status(404).json({ error: 'Entry not found' });

    const payload = typeof entry.payload === 'string' ? JSON.parse(entry.payload || '{}') : (entry.payload || {});
    const allLinks = [
      ...(Array.isArray(payload.related_events) ? payload.related_events : []),
      ...(Array.isArray(payload.cross_links) ? payload.cross_links : []),
    ];
    const targetIds = [...new Set(allLinks.map((l) => Number(l?.entry_id)).filter((n) => Number.isFinite(n)))];

    const self_links = targetIds.filter((tid) => tid === id);
    const missing_entry_ids = [];
    const circular_links = [];

    if (targetIds.length > 0) {
      const [targets] = await pool.query(
        `SELECT id, payload FROM country_section_entries WHERE id IN (?)`,
        [targetIds]
      );
      const foundMap = new Map(targets.map((t) => [t.id, t]));
      for (const tid of targetIds) {
        if (!foundMap.has(tid)) {
          missing_entry_ids.push(tid);
        } else {
          const tp =
            typeof foundMap.get(tid).payload === 'string'
              ? JSON.parse(foundMap.get(tid).payload || '{}')
              : (foundMap.get(tid).payload || {});
          const backLinks = [
            ...(Array.isArray(tp.related_events) ? tp.related_events : []),
            ...(Array.isArray(tp.cross_links) ? tp.cross_links : []),
          ];
          if (backLinks.some((b) => Number(b?.entry_id) === id)) {
            circular_links.push(tid);
          }
        }
      }
    }

    res.json({ entry_id: id, missing_entry_ids, self_links, circular_links });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/sections/:id/publish
 * Quality gate: validates against STANDARD_DESCRIPTION_FIELDS before publishing.
 */
router.post('/admin/sections/:id/publish', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[entry]] = await pool.query(
      `SELECT id, payload, status, as_of, source_published_at, source_type FROM country_section_entries WHERE id = ? LIMIT 1`,
      [id]
    );
    if (!entry) return res.status(404).json({ error: 'Entry not found' });

    const payload = typeof entry.payload === 'string' ? JSON.parse(entry.payload || '{}') : (entry.payload || {});
    const asOf = entry.as_of || payload.as_of;
    const sourcePublishedAt = entry.source_published_at || payload.source_published_at;
    const sourceType = entry.source_type || payload.source_type;

    const check = validateDescription({
      ...payload,
      as_of: asOf,
      source_published_at: sourcePublishedAt,
      source_type: sourceType,
    });
    if (!check.ok) {
      await pool.query(
        `UPDATE country_section_entries SET validation_errors = ? WHERE id = ?`,
        [JSON.stringify(check.errors), id]
      );
      return res.status(422).json({ error: 'Publish blocked: description incomplete', errors: check.errors });
    }

    const warnings = [];
    if (asOf) {
      const ageDays = Math.max(0, Math.floor((Date.now() - new Date(asOf).getTime()) / 86400000));
      if (ageDays > 730) {
        const justification = String(payload.stale_justification || payload.allow_stale_justification || '').trim();
        if (payload.allow_stale !== true || justification.length < 100) {
          return res.status(422).json({
            error: 'Publish blocked: data is older than 730 days (stale). Set payload.allow_stale = true with a 100+ char justification.',
            data_age_days: ageDays,
          });
        }
        warnings.push(`Published stale data (${ageDays} days old) with admin justification.`);
      } else if (ageDays > 365) {
        warnings.push(`Data is older than 1 year (${ageDays} days old).`);
      }
    }

    await pool.query(
      `UPDATE country_section_entries SET status = 'published', payload_schema_version = 1, validation_errors = NULL WHERE id = ?`,
      [id]
    );
    res.json({ ok: true, id, status: 'published', warnings });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/coverage
 * Returns summary stats + per-(country, section) coverage breakdown.
 */
router.get('/admin/coverage', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, payload_schema_version,
              DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified, status
       FROM country_section_entries`
    );

    const nowMs = Date.now();
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
    let total = 0;
    let rich = 0;
    let thin = 0;
    let stale = 0;
    let contested = 0;
    const map = new Map();

    for (const r of rows) {
      total++;
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      const isLegacy = (r.payload_schema_version ?? 1) === 1 && !('headline' in p || 'summary' in p || 'body' in p);
      const check = validateDescription(p);
      const isThin = !check.ok;
      const isRich = !isLegacy && check.ok;
      const isContested = Array.isArray(p.contradicting_sources) && p.contradicting_sources.length > 0;
      const verifiedMs = r.last_verified ? Date.parse(r.last_verified) : 0;
      const isStale = !verifiedMs || nowMs - verifiedMs > ninetyDaysMs;

      if (isRich) rich++;
      if (isThin) thin++;
      if (isStale) stale++;
      if (isContested) contested++;

      const key = `${r.country_code}::${r.section_key}`;
      if (!map.has(key)) {
        map.set(key, {
          country_code: r.country_code,
          section_key: r.section_key,
          published: 0,
          draft: 0,
          legacy: 0,
          thin: 0,
          contested: 0,
          stale: 0,
        });
      }
      const bucket = map.get(key);
      if (r.status === 'published') bucket.published++;
      else bucket.draft++;
      if (isLegacy) bucket.legacy++;
      if (isThin) bucket.thin++;
      if (isContested) bucket.contested++;
      if (isStale) bucket.stale++;
    }

    const pct = (n) => (total === 0 ? 0 : Math.round((n / total) * 100));
    res.json({
      summary: {
        total,
        pct_rich: pct(rich),
        pct_thin: pct(thin),
        pct_stale: pct(stale),
        pct_contested: pct(contested),
      },
      rows: Array.from(map.values()),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/backfill
 * Lists legacy entries grouped by section_key.
 */
router.get('/admin/backfill', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, payload_schema_version, status
       FROM country_section_entries ORDER BY section_key, id`
    );
    const grouped = {};
    for (const r of rows) {
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      const isLegacy = (r.payload_schema_version ?? 1) === 1 && !('headline' in p || 'summary' in p || 'body' in p);
      if (!isLegacy) continue;
      if (!grouped[r.section_key]) grouped[r.section_key] = [];
      grouped[r.section_key].push({ id: r.id, country_code: r.country_code, status: r.status, payload: p });
    }
    res.json({ grouped });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/backfill/:sectionKey
 * Idempotent: creates rich skeleton drafts for legacy rows without overwriting manual edits.
 */
router.post('/admin/backfill/:sectionKey', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const sectionKey = String(req.params.sectionKey || '').trim();
    const analyst = String(req.user?.name || req.user?.email || 'Admin');
    const today = new Date().toISOString().slice(0, 10);

    const [rows] = await pool.query(
      `SELECT id, payload, payload_schema_version FROM country_section_entries WHERE section_key = ?`,
      [sectionKey]
    );

    let updated = 0;
    let skipped = 0;
    for (const r of rows) {
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      if ('headline' in p || 'summary' in p || 'body' in p) {
        skipped++;
        continue;
      }
      const title = p.title || p.treaty_name || p.campaign || p.diplomatic_footprint || `${sectionKey} update`;
      const narrative = p.narrative || p.description || p.summary || '';
      const skeleton = {
        ...p,
        headline: String(title).slice(0, 120),
        summary: String(narrative || title).slice(0, 500),
        body: String(narrative || ''),
        as_of: today,
        source_type: 'official',
        analyst,
      };
      await pool.query(
        `UPDATE country_section_entries SET payload = ?, status = 'draft' WHERE id = ?`,
        [JSON.stringify(skeleton), r.id]
      );
      updated++;
    }

    res.json({ ok: true, section_key: sectionKey, updated, skipped });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/sections/:id/publish
 * Quality gate: validates against STANDARD_DESCRIPTION_FIELDS before publishing.
 */
router.post('/admin/sections/:id/publish', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[entry]] = await pool.query(
      `SELECT id, payload, status, as_of, source_published_at, source_type FROM country_section_entries WHERE id = ? LIMIT 1`,
      [id]
    );
    if (!entry) return res.status(404).json({ error: 'Entry not found' });

    const payload = typeof entry.payload === 'string' ? JSON.parse(entry.payload || '{}') : (entry.payload || {});
    const asOf = entry.as_of || payload.as_of;
    const sourcePublishedAt = entry.source_published_at || payload.source_published_at;
    const sourceType = entry.source_type || payload.source_type;

    const check = validateDescription({
      ...payload,
      as_of: asOf,
      source_published_at: sourcePublishedAt,
      source_type: sourceType,
    });
    if (!check.ok) {
      await pool.query(
        `UPDATE country_section_entries SET validation_errors = ? WHERE id = ?`,
        [JSON.stringify(check.errors), id]
      );
      return res.status(422).json({ error: 'Publish blocked: description incomplete', errors: check.errors });
    }

    const warnings = [];
    if (asOf) {
      const ageDays = Math.max(0, Math.floor((Date.now() - new Date(asOf).getTime()) / 86400000));
      if (ageDays > 730) {
        const justification = String(payload.stale_justification || payload.allow_stale_justification || '').trim();
        if (payload.allow_stale !== true || justification.length < 100) {
          return res.status(422).json({
            error: 'Publish blocked: data is older than 730 days (stale). Set payload.allow_stale = true with a 100+ char justification.',
            data_age_days: ageDays,
          });
        }
        warnings.push(`Published stale data (${ageDays} days old) with admin justification.`);
      } else if (ageDays > 365) {
        warnings.push(`Data is older than 1 year (${ageDays} days old).`);
      }
    }

    await pool.query(
      `UPDATE country_section_entries SET status = 'published', payload_schema_version = 1, validation_errors = NULL WHERE id = ?`,
      [id]
    );
    res.json({ ok: true, id, status: 'published', warnings });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/coverage
 * Returns summary stats + per-(country, section) coverage breakdown.
 */
router.get('/admin/coverage', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, payload_schema_version,
              DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified, status
       FROM country_section_entries`
    );

    const nowMs = Date.now();
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
    let total = 0;
    let rich = 0;
    let thin = 0;
    let stale = 0;
    let contested = 0;
    const map = new Map();

    for (const r of rows) {
      total++;
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      const isLegacy = (r.payload_schema_version ?? 1) === 1 && !('headline' in p || 'summary' in p || 'body' in p);
      const check = validateDescription(p);
      const isThin = !check.ok;
      const isRich = !isLegacy && check.ok;
      const isContested = Array.isArray(p.contradicting_sources) && p.contradicting_sources.length > 0;
      const verifiedMs = r.last_verified ? Date.parse(r.last_verified) : 0;
      const isStale = !verifiedMs || nowMs - verifiedMs > ninetyDaysMs;

      if (isRich) rich++;
      if (isThin) thin++;
      if (isStale) stale++;
      if (isContested) contested++;

      const key = `${r.country_code}::${r.section_key}`;
      if (!map.has(key)) {
        map.set(key, {
          country_code: r.country_code,
          section_key: r.section_key,
          published: 0,
          draft: 0,
          legacy: 0,
          thin: 0,
          contested: 0,
          stale: 0,
        });
      }
      const bucket = map.get(key);
      if (r.status === 'published') bucket.published++;
      else bucket.draft++;
      if (isLegacy) bucket.legacy++;
      if (isThin) bucket.thin++;
      if (isContested) bucket.contested++;
      if (isStale) bucket.stale++;
    }

    const pct = (n) => (total === 0 ? 0 : Math.round((n / total) * 100));
    res.json({
      summary: {
        total,
        pct_rich: pct(rich),
        pct_thin: pct(thin),
        pct_stale: pct(stale),
        pct_contested: pct(contested),
      },
      rows: Array.from(map.values()),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/backfill
 * Lists legacy entries grouped by section_key.
 */
router.get('/admin/backfill', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, payload_schema_version, status
       FROM country_section_entries ORDER BY section_key, id`
    );
    const grouped = {};
    for (const r of rows) {
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      const isLegacy = (r.payload_schema_version ?? 1) === 1 && !('headline' in p || 'summary' in p || 'body' in p);
      if (!isLegacy) continue;
      if (!grouped[r.section_key]) grouped[r.section_key] = [];
      grouped[r.section_key].push({ id: r.id, country_code: r.country_code, status: r.status, payload: p });
    }
    res.json({ grouped });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/backfill/:sectionKey
 * Idempotent: creates rich skeleton drafts for legacy rows without overwriting manual edits.
 */
router.post('/admin/backfill/:sectionKey', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const sectionKey = String(req.params.sectionKey || '').trim();
    const analyst = String(req.user?.name || req.user?.email || 'Admin');
    const today = new Date().toISOString().slice(0, 10);

    const [rows] = await pool.query(
      `SELECT id, payload, payload_schema_version FROM country_section_entries WHERE section_key = ?`,
      [sectionKey]
    );

    let updated = 0;
    let skipped = 0;
    for (const r of rows) {
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      if ('headline' in p || 'summary' in p || 'body' in p) {
        skipped++;
        continue;
      }
      const title = p.title || p.treaty_name || p.campaign || p.diplomatic_footprint || `${sectionKey} update`;
      const narrative = p.narrative || p.description || p.summary || '';
      const skeleton = {
        ...p,
        headline: String(title).slice(0, 120),
        summary: String(narrative || title).slice(0, 500),
        body: String(narrative || ''),
        as_of: today,
        source_type: 'official',
        analyst,
      };
      await pool.query(
        `UPDATE country_section_entries SET payload = ?, status = 'draft' WHERE id = ?`,
        [JSON.stringify(skeleton), r.id]
      );
      updated++;
    }

    res.json({ ok: true, section_key: sectionKey, updated, skipped });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/sections/contested
 * Returns count of contested entries per country and top 20 contested entries across the site.
 */
router.get('/admin/sections/contested', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, updated_at
       FROM country_section_entries
       WHERE JSON_LENGTH(JSON_EXTRACT(payload, '$.contradicting_sources')) > 0
       ORDER BY updated_at DESC`
    );

    const countryCounts = new Map();
    const entries = [];
    for (const r of rows) {
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      const list = Array.isArray(p.contradicting_sources) ? p.contradicting_sources : [];
      if (list.length === 0) continue;
      countryCounts.set(r.country_code, (countryCounts.get(r.country_code) || 0) + 1);
      if (entries.length < 20) {
        entries.push({
          id: r.id,
          country_code: r.country_code,
          section_key: r.section_key,
          headline: p.headline || p.title || p.name || p.summary || `Entry #${r.id}`,
          contradicting_count: list.length,
          updated_at: r.updated_at,
        });
      }
    }

    const byCountry = Array.from(countryCounts.entries())
      .map(([country_code, count]) => ({ country_code, count }))
      .sort((a, b) => b.count - a.count);

    res.json({ byCountry, topEntries: entries, total: rows.length });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/entries/:id/history
 * Returns full verification_history + paginated audit_logs for an entry.
 */
router.get('/admin/entries/:id/history', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;

    const [entryRows] = await pool.query(
      `SELECT id, payload FROM country_section_entries WHERE id = ?`,
      [id]
    );
    if (entryRows.length === 0) {
      return res.status(404).json({ error: 'Section entry not found' });
    }
    const p =
      typeof entryRows[0].payload === 'string'
        ? JSON.parse(entryRows[0].payload || '{}')
        : (entryRows[0].payload || {});
    const verificationHistory = Array.isArray(p.verification_history) ? p.verification_history : [];

    const [[countRow]] = await pool.query(
      `SELECT COUNT(*) AS total FROM audit_logs WHERE entity = 'country_section_entries' AND entity_id = ?`,
      [String(id)]
    );
    const [auditRows] = await pool.query(
      `SELECT id, actor_id, action, entity, entity_id, diff, created_at
       FROM audit_logs
       WHERE entity = 'country_section_entries' AND entity_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [String(id), limit, offset]
    );

    const audit_logs = auditRows.map((row) => ({
      ...row,
      diff:
        typeof row.diff === 'string'
          ? (() => {
              try {
                return JSON.parse(row.diff);
              } catch {
                return row.diff;
              }
            })()
          : row.diff,
    }));

    res.json({
      id,
      verification_history: verificationHistory,
      audit_logs,
      pagination: { page, limit, total: Number(countRow?.total || 0) },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/sections/:id/publish
 * Quality gate: validates against STANDARD_DESCRIPTION_FIELDS before publishing.
 */
router.post('/admin/sections/:id/publish', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[entry]] = await pool.query(
      `SELECT id, payload, status, as_of, source_published_at, source_type FROM country_section_entries WHERE id = ? LIMIT 1`,
      [id]
    );
    if (!entry) return res.status(404).json({ error: 'Entry not found' });

    const payload = typeof entry.payload === 'string' ? JSON.parse(entry.payload || '{}') : (entry.payload || {});
    const asOf = entry.as_of || payload.as_of;
    const sourcePublishedAt = entry.source_published_at || payload.source_published_at;
    const sourceType = entry.source_type || payload.source_type;

    const check = validateDescription({
      ...payload,
      as_of: asOf,
      source_published_at: sourcePublishedAt,
      source_type: sourceType,
    });
    if (!check.ok) {
      await pool.query(
        `UPDATE country_section_entries SET validation_errors = ? WHERE id = ?`,
        [JSON.stringify(check.errors), id]
      );
      return res.status(422).json({ error: 'Publish blocked: description incomplete', errors: check.errors });
    }

    const warnings = [];
    if (asOf) {
      const ageDays = Math.max(0, Math.floor((Date.now() - new Date(asOf).getTime()) / 86400000));
      if (ageDays > 730) {
        const justification = String(payload.stale_justification || payload.allow_stale_justification || '').trim();
        if (payload.allow_stale !== true || justification.length < 100) {
          return res.status(422).json({
            error: 'Publish blocked: data is older than 730 days (stale). Set payload.allow_stale = true with a 100+ char justification.',
            data_age_days: ageDays,
          });
        }
        warnings.push(`Published stale data (${ageDays} days old) with admin justification.`);
      } else if (ageDays > 365) {
        warnings.push(`Data is older than 1 year (${ageDays} days old).`);
      }
    }

    await pool.query(
      `UPDATE country_section_entries SET status = 'published', payload_schema_version = 1, validation_errors = NULL WHERE id = ?`,
      [id]
    );
    res.json({ ok: true, id, status: 'published', warnings });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/coverage
 * Returns summary stats + per-(country, section) coverage breakdown.
 */
router.get('/admin/coverage', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, payload_schema_version,
              DATE_FORMAT(last_verified, '%Y-%m-%d') AS last_verified, status
       FROM country_section_entries`
    );

    const nowMs = Date.now();
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
    let total = 0;
    let rich = 0;
    let thin = 0;
    let stale = 0;
    let contested = 0;
    const map = new Map();

    for (const r of rows) {
      total++;
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      const isLegacy = (r.payload_schema_version ?? 1) === 1 && !('headline' in p || 'summary' in p || 'body' in p);
      const check = validateDescription(p);
      const isThin = !check.ok;
      const isRich = !isLegacy && check.ok;
      const isContested = Array.isArray(p.contradicting_sources) && p.contradicting_sources.length > 0;
      const verifiedMs = r.last_verified ? Date.parse(r.last_verified) : 0;
      const isStale = !verifiedMs || nowMs - verifiedMs > ninetyDaysMs;

      if (isRich) rich++;
      if (isThin) thin++;
      if (isStale) stale++;
      if (isContested) contested++;

      const key = `${r.country_code}::${r.section_key}`;
      if (!map.has(key)) {
        map.set(key, {
          country_code: r.country_code,
          section_key: r.section_key,
          published: 0,
          draft: 0,
          legacy: 0,
          thin: 0,
          contested: 0,
          stale: 0,
        });
      }
      const bucket = map.get(key);
      if (r.status === 'published') bucket.published++;
      else bucket.draft++;
      if (isLegacy) bucket.legacy++;
      if (isThin) bucket.thin++;
      if (isContested) bucket.contested++;
      if (isStale) bucket.stale++;
    }

    const pct = (n) => (total === 0 ? 0 : Math.round((n / total) * 100));
    res.json({
      summary: {
        total,
        pct_rich: pct(rich),
        pct_thin: pct(thin),
        pct_stale: pct(stale),
        pct_contested: pct(contested),
      },
      rows: Array.from(map.values()),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/backfill
 * Lists legacy entries grouped by section_key.
 */
router.get('/admin/backfill', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, payload_schema_version, status
       FROM country_section_entries ORDER BY section_key, id`
    );
    const grouped = {};
    for (const r of rows) {
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      const isLegacy = (r.payload_schema_version ?? 1) === 1 && !('headline' in p || 'summary' in p || 'body' in p);
      if (!isLegacy) continue;
      if (!grouped[r.section_key]) grouped[r.section_key] = [];
      grouped[r.section_key].push({ id: r.id, country_code: r.country_code, status: r.status, payload: p });
    }
    res.json({ grouped });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/backfill/:sectionKey
 * Idempotent: creates rich skeleton drafts for legacy rows without overwriting manual edits.
 */
router.post('/admin/backfill/:sectionKey', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const sectionKey = String(req.params.sectionKey || '').trim();
    const analyst = String(req.user?.name || req.user?.email || 'Admin');
    const today = new Date().toISOString().slice(0, 10);

    const [rows] = await pool.query(
      `SELECT id, payload, payload_schema_version FROM country_section_entries WHERE section_key = ?`,
      [sectionKey]
    );

    let updated = 0;
    let skipped = 0;
    for (const r of rows) {
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      if ('headline' in p || 'summary' in p || 'body' in p) {
        skipped++;
        continue;
      }
      const title = p.title || p.treaty_name || p.campaign || p.diplomatic_footprint || `${sectionKey} update`;
      const narrative = p.narrative || p.description || p.summary || '';
      const skeleton = {
        ...p,
        headline: String(title).slice(0, 120),
        summary: String(narrative || title).slice(0, 500),
        body: String(narrative || ''),
        as_of: today,
        source_type: 'official',
        analyst,
      };
      await pool.query(
        `UPDATE country_section_entries SET payload = ?, status = 'draft' WHERE id = ?`,
        [JSON.stringify(skeleton), r.id]
      );
      updated++;
    }

    res.json({ ok: true, section_key: sectionKey, updated, skipped });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/sections/contested
 * Returns count of contested entries per country and top 20 contested entries across the site.
 */
router.get('/admin/sections/contested', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, country_code, section_key, payload, updated_at
       FROM country_section_entries
       WHERE JSON_LENGTH(JSON_EXTRACT(payload, '$.contradicting_sources')) > 0
       ORDER BY updated_at DESC`
    );

    const countryCounts = new Map();
    const entries = [];
    for (const r of rows) {
      const p = typeof r.payload === 'string' ? JSON.parse(r.payload || '{}') : (r.payload || {});
      const list = Array.isArray(p.contradicting_sources) ? p.contradicting_sources : [];
      if (list.length === 0) continue;
      countryCounts.set(r.country_code, (countryCounts.get(r.country_code) || 0) + 1);
      if (entries.length < 20) {
        entries.push({
          id: r.id,
          country_code: r.country_code,
          section_key: r.section_key,
          headline: p.headline || p.title || p.name || p.summary || `Entry #${r.id}`,
          contradicting_count: list.length,
          updated_at: r.updated_at,
        });
      }
    }

    const byCountry = Array.from(countryCounts.entries())
      .map(([country_code, count]) => ({ country_code, count }))
      .sort((a, b) => b.count - a.count);

    res.json({ byCountry, topEntries: entries, total: rows.length });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/entries/:id/history
 * Returns full verification_history + paginated audit_logs for an entry.
 */
router.get('/admin/entries/:id/history', requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;

    const [entryRows] = await pool.query(
      `SELECT id, payload FROM country_section_entries WHERE id = ?`,
      [id]
    );
    if (entryRows.length === 0) {
      return res.status(404).json({ error: 'Section entry not found' });
    }
    const p =
      typeof entryRows[0].payload === 'string'
        ? JSON.parse(entryRows[0].payload || '{}')
        : (entryRows[0].payload || {});
    const verificationHistory = Array.isArray(p.verification_history) ? p.verification_history : [];

    const [[countRow]] = await pool.query(
      `SELECT COUNT(*) AS total FROM audit_logs WHERE entity = 'country_section_entries' AND entity_id = ?`,
      [String(id)]
    );
    const [auditRows] = await pool.query(
      `SELECT id, actor_id, action, entity, entity_id, diff, created_at
       FROM audit_logs
       WHERE entity = 'country_section_entries' AND entity_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [String(id), limit, offset]
    );

    const audit_logs = auditRows.map((row) => ({
      ...row,
      diff:
        typeof row.diff === 'string'
          ? (() => {
              try {
                return JSON.parse(row.diff);
              } catch {
                return row.diff;
              }
            })()
          : row.diff,
    }));

    res.json({
      id,
      verification_history: verificationHistory,
      audit_logs,
      pagination: { page, limit, total: Number(countRow?.total || 0) },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
