import { pool } from '../../db/pool.js';
import { recomputeAndPersistRelationshipCompleteness } from '../completeness/completeness.service.js';

export const DIMENSION_FIELDS = [
  'diplomatic_relations',
  'strategic_partnership',
  'defence_cooperation',
  'trade_relations',
  'border_disputes',
  'political_tensions',
  'treaties',
  'historical_developments',
];

export const VALID_STATUSES = [
  'allied',
  'friendly',
  'strategic_partner',
  'neutral',
  'competitive',
  'strained',
  'hostile',
  'unknown',
];

export const VALID_EVENT_CATEGORIES = [
  'diplomatic',
  'trade',
  'military',
  'treaty',
  'crisis',
  'summit',
  'sanctions',
  'other',
];

/**
 * Ensure supporting Phase 6.2 tables exist (idempotent).
 */
export async function ensureRelationshipTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS relationship_metrics (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      country_a CHAR(3) NOT NULL,
      country_b CHAR(3) NOT NULL,
      year INT NOT NULL,
      bilateral_trade_usd DECIMAL(18,2) NULL,
      arms_transfers_usd DECIMAL(18,2) NULL,
      UN_vote_alignment_pct DECIMAL(5,2) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_pair_year (country_a, country_b, year),
      INDEX idx_pair (country_a, country_b)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS relationship_events (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      country_a CHAR(3) NOT NULL,
      country_b CHAR(3) NOT NULL,
      event_date DATE NULL,
      year INT NOT NULL,
      category VARCHAR(64) NOT NULL DEFAULT 'other',
      title VARCHAR(240) NOT NULL,
      description TEXT NULL,
      source_url VARCHAR(512) NULL,
      created_by VARCHAR(64) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_rel_events_pair (country_a, country_b)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      actor_id VARCHAR(64) NULL,
      action VARCHAR(64) NOT NULL,
      entity VARCHAR(64) NOT NULL,
      entity_id VARCHAR(128) NOT NULL,
      diff JSON NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_audit_entity (entity, entity_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

export async function countryExists(code) {
  const [rows] = await pool.query(
    `SELECT iso_alpha3 FROM countries WHERE iso_alpha3 = ? OR iso3 = ? LIMIT 1`,
    [code, code]
  );
  return rows.length > 0;
}

export async function findAll({ country = '', status = '', q = '', region = '', page = 1, limit = 20 }) {
  await ensureRelationshipTables();
  const offset = (page - 1) * limit;
  const conditions = [];
  const params = [];

  if (country) {
    const code = country.toUpperCase();
    conditions.push('(r.country_a = ? OR r.country_b = ?)');
    params.push(code, code);
  }
  if (status) {
    conditions.push('r.status = ?');
    params.push(status);
  }
  if (q) {
    const like = `%${q}%`;
    conditions.push('(r.country_a LIKE ? OR r.country_b LIKE ? OR ca.name LIKE ? OR cb.name LIKE ?)');
    params.push(like, like, like, like);
  }
  if (region) {
    conditions.push('(ca.region = ? OR cb.region = ?)');
    params.push(region, region);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM country_relationships r
     LEFT JOIN countries ca ON ca.iso_alpha3 = r.country_a
     LEFT JOIN countries cb ON cb.iso_alpha3 = r.country_b
     ${where}`,
    params
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.query(
    `SELECT
       r.*,
       ca.name AS country_a_name_en,
       ca.flag_path AS country_a_flag_url,
       cb.name AS country_b_name_en,
       cb.flag_path AS country_b_flag_url,
       (
         SELECT rm.bilateral_trade_usd
         FROM relationship_metrics rm
         WHERE rm.country_a = r.country_a AND rm.country_b = r.country_b
         ORDER BY rm.year DESC
         LIMIT 1
       ) AS bilateral_trade_usd
     FROM country_relationships r
     LEFT JOIN countries ca ON ca.iso_alpha3 = r.country_a
     LEFT JOIN countries cb ON cb.iso_alpha3 = r.country_b
     ${where}
     ORDER BY r.updated_at DESC, r.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return { rows, total };
}

export async function findPair(a, b) {
  await ensureRelationshipTables();
  const [rows] = await pool.query(
    `SELECT
       r.*,
       ca.name AS country_a_name_en,
       ca.flag_path AS country_a_flag_url,
       ca.region AS country_a_region,
       ca.population AS country_a_population,
       cb.name AS country_b_name_en,
       cb.flag_path AS country_b_flag_url,
       cb.region AS country_b_region,
       cb.population AS country_b_population
     FROM country_relationships r
     LEFT JOIN countries ca ON ca.iso_alpha3 = r.country_a
     LEFT JOIN countries cb ON cb.iso_alpha3 = r.country_b
     WHERE r.country_a = ? AND r.country_b = ?
     LIMIT 1`,
    [a, b]
  );
  if (rows.length === 0) return null;

  const [metrics] = await pool.query(
    `SELECT * FROM relationship_metrics
     WHERE country_a = ? AND country_b = ?
     ORDER BY year DESC
     LIMIT 1`,
    [a, b]
  );

  return {
    ...rows[0],
    latest_metrics: metrics[0] || null,
  };
}

export async function findTimeline(a, b) {
  await ensureRelationshipTables();
  const [rows] = await pool.query(
    `SELECT id, country_a, country_b, event_date, year, category, title, description, source_url, created_at
     FROM relationship_events
     WHERE country_a = ? AND country_b = ?
     ORDER BY event_date DESC, year DESC, id DESC`,
    [a, b]
  );
  return rows;
}

export async function findMetrics(a, b) {
  await ensureRelationshipTables();
  const [rows] = await pool.query(
    `SELECT year, bilateral_trade_usd, arms_transfers_usd, UN_vote_alignment_pct
     FROM relationship_metrics
     WHERE country_a = ? AND country_b = ?
     ORDER BY year DESC`,
    [a, b]
  );
  return rows;
}

export async function findCountryComparisonStats(code) {
  const [rows] = await pool.query(
    `SELECT
       c.iso_alpha3 AS code,
       c.region,
       c.population,
       cp.economy_gdp,
       cp.military_expenditure
     FROM countries c
     LEFT JOIN country_profiles cp ON cp.country_code = c.iso_alpha3
     WHERE c.iso_alpha3 = ? OR c.iso3 = ?
     LIMIT 1`,
    [code, code]
  );
  const row = rows[0];
  if (!row) return { gdp_usd: null, military_usd: null, population: null, region: null };

  const econ = typeof row.economy_gdp === 'string' ? JSON.parse(row.economy_gdp) : row.economy_gdp;
  const mil =
    typeof row.military_expenditure === 'string'
      ? JSON.parse(row.military_expenditure)
      : row.military_expenditure;

  return {
    gdp_usd: econ?.gdp_usd ?? null,
    military_usd: mil?.usd ?? null,
    population: row.population != null ? Number(row.population) : null,
    region: row.region ?? null,
  };
}

export async function findNewsForPair(pairTag, limit = 10) {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, excerpt AS summary, published_at, original_url AS url
       FROM posts
       WHERE FIND_IN_SET(?, relationship_tags)
       ORDER BY published_at DESC
       LIMIT ?`,
      [pairTag, limit]
    );
    return rows;
  } catch (err) {
    // If relationship_tags column does not exist yet, return empty array gracefully
    if (err.code === 'ER_BAD_FIELD_ERROR') return [];
    throw err;
  }
}

export async function findByCountry(code, limit = 6) {
  await ensureRelationshipTables();
  const [rows] = await pool.query(
    `SELECT
       r.*,
       ca.name AS country_a_name_en,
       ca.flag_path AS country_a_flag_url,
       cb.name AS country_b_name_en,
       cb.flag_path AS country_b_flag_url,
       (
         SELECT rm.bilateral_trade_usd
         FROM relationship_metrics rm
         WHERE rm.country_a = r.country_a AND rm.country_b = r.country_b
         ORDER BY rm.year DESC
         LIMIT 1
       ) AS bilateral_trade_usd
     FROM country_relationships r
     LEFT JOIN countries ca ON ca.iso_alpha3 = r.country_a
     LEFT JOIN countries cb ON cb.iso_alpha3 = r.country_b
     WHERE r.country_a = ? OR r.country_b = ?
     ORDER BY bilateral_trade_usd DESC, r.updated_at DESC
     LIMIT ?`,
    [code, code, limit]
  );
  return rows;
}

function toActorInt(actorId) {
  if (actorId === null || actorId === undefined || actorId === '') return null;
  const n = Number(actorId);
  return Number.isInteger(n) ? n : null;
}

export async function insertRelationship(a, b, fields, actorId) {
  await ensureRelationshipTables();
  const payload = {
    country_a: a,
    country_b: b,
    status: fields.status || 'neutral',
    relationship_summary: fields.relationship_summary || null,
    diplomatic_relations: fields.diplomatic_relations ? JSON.stringify(fields.diplomatic_relations) : null,
    strategic_partnership: fields.strategic_partnership ? JSON.stringify(fields.strategic_partnership) : null,
    defence_cooperation: fields.defence_cooperation ? JSON.stringify(fields.defence_cooperation) : null,
    trade_relations: fields.trade_relations ? JSON.stringify(fields.trade_relations) : null,
    border_disputes: fields.border_disputes ? JSON.stringify(fields.border_disputes) : null,
    political_tensions: fields.political_tensions ? JSON.stringify(fields.political_tensions) : null,
    treaties: fields.treaties ? JSON.stringify(fields.treaties) : null,
    historical_developments: fields.historical_developments
      ? JSON.stringify(fields.historical_developments)
      : null,
    updated_by: toActorInt(actorId),
  };

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO country_relationships (
         country_a, country_b, status, relationship_summary,
         diplomatic_relations, strategic_partnership, defence_cooperation,
         trade_relations, border_disputes, political_tensions,
         treaties, historical_developments, data_completeness, updated_by
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)`,
      [
        payload.country_a,
        payload.country_b,
        payload.status,
        payload.relationship_summary,
        payload.diplomatic_relations,
        payload.strategic_partnership,
        payload.defence_cooperation,
        payload.trade_relations,
        payload.border_disputes,
        payload.political_tensions,
        payload.treaties,
        payload.historical_developments,
        payload.updated_by,
      ]
    );
    await recomputeAndPersistRelationshipCompleteness(a, b, conn);
    await conn.commit();
    return result.insertId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function updateRelationship(a, b, updates, actorId) {
  await ensureRelationshipTables();
  const setClauses = [];
  const params = [];

  for (const [key, val] of Object.entries(updates)) {
    if (key === 'data_completeness') continue;
    setClauses.push(`${key} = ?`);
    if (DIMENSION_FIELDS.includes(key) && val !== null && typeof val === 'object') {
      params.push(JSON.stringify(val));
    } else {
      params.push(val);
    }
  }

  setClauses.push('updated_by = ?');
  params.push(toActorInt(actorId));
  params.push(a, b);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `UPDATE country_relationships SET ${setClauses.join(', ')} WHERE country_a = ? AND country_b = ?`,
      params
    );
    await recomputeAndPersistRelationshipCompleteness(a, b, conn);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function insertEvent(a, b, eventData, actorId) {
  await ensureRelationshipTables();
  const [result] = await pool.query(
    `INSERT INTO relationship_events (
       country_a, country_b, event_date, year, category, title, description, source_url, created_by
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      a,
      b,
      eventData.event_date || null,
      eventData.year,
      eventData.category || 'other',
      eventData.title,
      eventData.description || null,
      eventData.source_url || null,
      actorId || null,
    ]
  );
  return result.insertId;
}

export async function deleteEvent(a, b, eventId) {
  await ensureRelationshipTables();
  const [result] = await pool.query(
    `DELETE FROM relationship_events WHERE id = ? AND country_a = ? AND country_b = ?`,
    [eventId, a, b]
  );
  return result.affectedRows > 0;
}

export async function writeAuditLog({ actorId, action, entityId, diff }) {
  await ensureRelationshipTables();
  await pool.query(
    `INSERT INTO audit_logs (actor_id, action, entity, entity_id, diff)
     VALUES (?, ?, 'relationship', ?, ?)`,
    [actorId || null, action, entityId, JSON.stringify(diff || {})]
  );
}
