import { pool } from '../../db/pool.js';

export async function listCountryRelations(req, res, next) {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const includeInactive = req.query.include_inactive === 'true' || req.query.include_inactive === '1';
    const activeFilter = includeInactive ? '' : 'AND ca.is_published = 1 AND c.is_published = 1';
    const [rows] = await pool.query(
      `SELECT r.*, c.name AS counterparty_name, c.iso_alpha2 AS counterparty_alpha2, c.flag_path AS counterparty_flag
       FROM country_bilateral_relations r
       INNER JOIN countries ca ON ca.iso_alpha3 = r.country_a_code AND ca.deleted_at IS NULL
       INNER JOIN countries c ON c.iso_alpha3 = r.country_b_code AND c.deleted_at IS NULL
       WHERE r.country_a_code = ? ${activeFilter}
       ORDER BY FIELD(r.relation_status, 'hostile', 'tense', 'neutral', 'partner', 'ally'), r.country_b_code ASC`,
      [code]
    );
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
}

export async function createRelation(req, res, next) {
  try {
    const {
      country_a_code,
      country_b_code,
      relation_status = 'neutral',
      key_disputes = null,
      recent_visits = null,
      embassy_presence = true,
      notes = null,
      source_name = null,
      source_url = null,
      confidence = 'medium',
      mirror = false,
    } = req.body || {};

    const a = String(country_a_code || '').toUpperCase().trim();
    const b = String(country_b_code || '').toUpperCase().trim();
    if (!a || !b || a === b) {
      return res.status(400).json({ error: 'Valid distinct country_a_code and country_b_code are required' });
    }

    await pool.query(
      `INSERT INTO country_bilateral_relations (
         country_a_code, country_b_code, relation_status, key_disputes, recent_visits,
         embassy_presence, notes, source_name, source_url, confidence, last_verified
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE
         relation_status = VALUES(relation_status),
         key_disputes = VALUES(key_disputes),
         recent_visits = VALUES(recent_visits),
         embassy_presence = VALUES(embassy_presence),
         notes = VALUES(notes),
         source_name = VALUES(source_name),
         source_url = VALUES(source_url),
         confidence = VALUES(confidence),
         last_verified = NOW()`,
      [a, b, relation_status, key_disputes, recent_visits, embassy_presence ? 1 : 0, notes, source_name, source_url, confidence]
    );

    if (mirror) {
      await pool.query(
        `INSERT INTO country_bilateral_relations (
           country_a_code, country_b_code, relation_status, key_disputes, recent_visits,
           embassy_presence, notes, source_name, source_url, confidence, last_verified
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
           relation_status = VALUES(relation_status),
           last_verified = NOW()`,
        [b, a, relation_status, key_disputes, recent_visits, embassy_presence ? 1 : 0, notes, source_name, source_url, confidence]
      );
    }

    const [[created]] = await pool.query(
      `SELECT * FROM country_bilateral_relations WHERE country_a_code = ? AND country_b_code = ?`,
      [a, b]
    );
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function updateRelation(req, res, next) {
  try {
    const id = Number(req.params.id);
    const {
      relation_status,
      key_disputes,
      recent_visits,
      embassy_presence,
      notes,
      source_name,
      source_url,
      confidence,
    } = req.body || {};

    await pool.query(
      `UPDATE country_bilateral_relations
       SET relation_status = COALESCE(?, relation_status),
           key_disputes = ?,
           recent_visits = ?,
           embassy_presence = COALESCE(?, embassy_presence),
           notes = ?,
           source_name = ?,
           source_url = ?,
           confidence = COALESCE(?, confidence),
           last_verified = NOW()
       WHERE id = ?`,
      [
        relation_status ?? null,
        key_disputes ?? null,
        recent_visits ?? null,
        embassy_presence !== undefined ? (embassy_presence ? 1 : 0) : null,
        notes ?? null,
        source_name ?? null,
        source_url ?? null,
        confidence ?? null,
        id,
      ]
    );

    const [[updated]] = await pool.query(`SELECT * FROM country_bilateral_relations WHERE id = ?`, [id]);
    if (!updated) return res.status(404).json({ error: 'Relation not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteRelation(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [result] = await pool.query(`DELETE FROM country_bilateral_relations WHERE id = ?`, [id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Relation not found' });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}
