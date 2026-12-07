import { pool } from '../db/pool.js';

let tableEnsured = false;

async function ensureErrorLogsTable() {
  if (tableEnsured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS error_logs (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      request_id VARCHAR(64) NULL,
      method VARCHAR(16) NOT NULL DEFAULT 'GET',
      endpoint VARCHAR(512) NOT NULL,
      status_code INT NOT NULL DEFAULT 500,
      error_code VARCHAR(128) NULL,
      message TEXT NULL,
      stack MEDIUMTEXT NULL,
      request_body TEXT NULL,
      user_id VARCHAR(128) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_error_logs_created_at (created_at),
      INDEX idx_error_logs_error_code (error_code),
      INDEX idx_error_logs_user_id (user_id)
    )
  `);
  tableEnsured = true;
}

export async function listErrorLogs(req, res, next) {
  try {
    await ensureErrorLogsTable();

    const { from, to, errorCode, userId, endpoint } = req.query;
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '25'), 10) || 25));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (from) {
      conditions.push('created_at >= ?');
      params.push(String(from));
    }
    if (to) {
      conditions.push('created_at <= ?');
      params.push(String(to));
    }
    if (errorCode) {
      conditions.push('error_code = ?');
      params.push(String(errorCode));
    }
    if (userId) {
      conditions.push('user_id = ?');
      params.push(String(userId));
    }
    if (endpoint) {
      conditions.push('endpoint LIKE ?');
      params.push(`%${String(endpoint)}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM error_logs ${whereClause}`,
      params
    );
    const total = Number(countRows[0]?.total || 0);

    const [rows] = await pool.query(
      `SELECT id, request_id, method, endpoint, status_code, error_code, message, user_id, created_at
       FROM error_logs
       ${whereClause}
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res.json({
      ok: true,
      items: rows,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    next(err);
  }
}

export async function getErrorLogStats(_req, res, next) {
  try {
    await ensureErrorLogsTable();

    const [[counts]] = await pool.query(`
      SELECT
        SUM(CASE WHEN created_at >= NOW() - INTERVAL 1 DAY THEN 1 ELSE 0 END) AS last24h,
        SUM(CASE WHEN created_at >= NOW() - INTERVAL 7 DAY THEN 1 ELSE 0 END) AS last7d
      FROM error_logs
    `);

    const [topCodeRows] = await pool.query(`
      SELECT error_code, COUNT(*) AS cnt
      FROM error_logs
      WHERE created_at >= NOW() - INTERVAL 7 DAY AND error_code IS NOT NULL
      GROUP BY error_code
      ORDER BY cnt DESC
      LIMIT 1
    `);

    const [topEndpointRows] = await pool.query(`
      SELECT endpoint, COUNT(*) AS cnt
      FROM error_logs
      WHERE created_at >= NOW() - INTERVAL 7 DAY
      GROUP BY endpoint
      ORDER BY cnt DESC
      LIMIT 1
    `);

    return res.json({
      ok: true,
      last24h: Number(counts?.last24h || 0),
      last7d: Number(counts?.last7d || 0),
      topErrorCode: topCodeRows[0]?.error_code || null,
      topEndpoint: topEndpointRows[0]?.endpoint || null,
    });
  } catch (err) {
    next(err);
  }
}

export async function getErrorLogById(req, res, next) {
  try {
    await ensureErrorLogsTable();

    const id = parseInt(String(req.params.id), 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ ok: false, error: { code: 'invalid_id', message: 'Invalid error log ID' } });
    }

    const [rows] = await pool.query(
      `SELECT id, request_id, method, endpoint, status_code, error_code, message, stack, request_body, user_id, created_at
       FROM error_logs
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ ok: false, error: { code: 'not_found', message: 'Error log not found' } });
    }

    return res.json({ ok: true, item: rows[0] });
  } catch (err) {
    next(err);
  }
}
