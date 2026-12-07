import { pool } from '../../db/pool.js';
import { evaluateFields, recomputeAndPersistSummitCompleteness } from '../completeness/completeness.service.js';
import { SUMMIT_FIELDS } from '../completeness/fieldDefinitions.js';

function withSummitCompleteness(rows) {
  return rows.map((row) => ({
    ...row,
    data_completeness:
      row.data_completeness !== null && row.data_completeness !== undefined
        ? Number(row.data_completeness)
        : evaluateFields(row, SUMMIT_FIELDS).score,
  }));
}

export const SUMMIT_TYPES = [
  'bilateral',
  'multilateral',
  'g7',
  'g20',
  'brics',
  'un',
  'nato',
  'asean',
  'au',
  'other',
];

export const SUMMIT_STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];

export async function listSummits({
  country,
  status = 'upcoming',
  from_date,
  limit = 5,
  summit_type,
} = {}) {
  const conditions = [];
  const params = [];

  if (country) {
    const code = String(country).trim().toUpperCase();
    conditions.push('(UPPER(host_country) = ? OR FIND_IN_SET(?, REPLACE(UPPER(participating_countries), " ", "")) > 0 OR UPPER(participating_countries) LIKE ?)');
    params.push(code, code, `%${code}%`);
  }

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (summit_type) {
    conditions.push('summit_type = ?');
    params.push(summit_type);
  }

  if (from_date) {
    conditions.push('start_date >= ?');
    params.push(from_date);
  } else if (status === 'upcoming') {
    conditions.push('start_date >= CURDATE()');
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 5, 1), 200);

  const [rows] = await pool.query(
    `SELECT id, name, summit_type, host_country, location, start_date, end_date,
            participating_countries, description, source_url, status, data_completeness, created_at, updated_at
     FROM summits
     ${where}
     ORDER BY start_date ASC
     LIMIT ?`,
    [...params, safeLimit]
  );

  return withSummitCompleteness(rows);
}

export async function listAllSummits({ upcoming, summit_type, status, country } = {}) {
  const conditions = [];
  const params = [];

  if (upcoming === true || upcoming === 'true') {
    conditions.push("status = 'upcoming' AND start_date >= CURDATE()");
  } else if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (summit_type) {
    conditions.push('summit_type = ?');
    params.push(summit_type);
  }

  if (country) {
    const code = String(country).trim().toUpperCase();
    conditions.push('(UPPER(host_country) = ? OR UPPER(participating_countries) LIKE ?)');
    params.push(code, `%${code}%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const order = upcoming === true || upcoming === 'true' ? 'ORDER BY start_date ASC' : 'ORDER BY start_date DESC, id DESC';

  const [rows] = await pool.query(
    `SELECT id, name, summit_type, host_country, location, start_date, end_date,
            participating_countries, description, source_url, status, data_completeness, created_at, updated_at
     FROM summits
     ${where}
     ${order}
     LIMIT 200`,
    params
  );

  return withSummitCompleteness(rows);
}

export async function getSummitById(id) {
  const [rows] = await pool.query(
    `SELECT id, name, summit_type, host_country, location, start_date, end_date,
            participating_countries, description, source_url, status, created_at, updated_at
     FROM summits
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function createSummit(data) {
  const {
    name,
    summit_type = 'multilateral',
    host_country = null,
    location = null,
    start_date,
    end_date = null,
    participating_countries = null,
    description = null,
    source_url = null,
    status = 'upcoming',
  } = data;

  const conn = await pool.getConnection();
  let insertId;
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO summits
         (name, summit_type, host_country, location, start_date, end_date, participating_countries, description, source_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        summit_type,
        host_country ? String(host_country).trim().toUpperCase().slice(0, 3) : null,
        location || null,
        start_date,
        end_date || null,
        participating_countries || null,
        description || null,
        source_url || null,
        status,
      ]
    );
    insertId = result.insertId;
    await recomputeAndPersistSummitCompleteness(insertId, conn);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return getSummitById(insertId);
}

export async function updateSummit(id, data) {
  const existing = await getSummitById(id);
  if (!existing) return null;

  const fields = {
    name: data.name ?? existing.name,
    summit_type: data.summit_type ?? existing.summit_type,
    host_country:
      data.host_country !== undefined
        ? (data.host_country ? String(data.host_country).trim().toUpperCase().slice(0, 3) : null)
        : existing.host_country,
    location: data.location !== undefined ? (data.location || null) : existing.location,
    start_date: data.start_date ?? existing.start_date,
    end_date: data.end_date !== undefined ? (data.end_date || null) : existing.end_date,
    participating_countries:
      data.participating_countries !== undefined
        ? (data.participating_countries || null)
        : existing.participating_countries,
    description: data.description !== undefined ? (data.description || null) : existing.description,
    source_url: data.source_url !== undefined ? (data.source_url || null) : existing.source_url,
    status: data.status ?? existing.status,
  };

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `UPDATE summits
       SET name = ?, summit_type = ?, host_country = ?, location = ?,
           start_date = ?, end_date = ?, participating_countries = ?,
           description = ?, source_url = ?, status = ?
       WHERE id = ?`,
      [
        fields.name,
        fields.summit_type,
        fields.host_country,
        fields.location,
        fields.start_date,
        fields.end_date,
        fields.participating_countries,
        fields.description,
        fields.source_url,
        fields.status,
        id,
      ]
    );
    await recomputeAndPersistSummitCompleteness(id, conn);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return getSummitById(id);
}

export async function deleteSummit(id) {
  const [result] = await pool.query('DELETE FROM summits WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
