import { pool } from '../apps/api/src/db/pool.js';
import { evaluateFields } from '../apps/api/src/modules/completeness/completeness.service.js';
import {
  COUNTRY_FIELDS,
  RELATIONSHIP_FIELDS,
  SUMMIT_FIELDS,
  SECURITY_EVENT_FIELDS,
  NEWS_FIELDS,
} from '../apps/api/src/modules/completeness/fieldDefinitions.js';

const BATCH_SIZE = 200;

async function ensureDataCompletenessColumn(tableName) {
  const [cols] = await pool.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = 'data_completeness'`,
    [tableName]
  );
  if (cols.length === 0) {
    console.log(`[migration] Adding data_completeness column to ${tableName}...`);
    await pool.query(
      `ALTER TABLE \`${tableName}\` ADD COLUMN data_completeness TINYINT DEFAULT 0`
    );
  }
}

async function getBeforeAverage(tableName) {
  const [[row]] = await pool.query(
    `SELECT AVG(data_completeness) AS avgScore, COUNT(*) AS total FROM \`${tableName}\``
  );
  return {
    avg: row?.avgScore !== null && row?.avgScore !== undefined ? Number(row.avgScore) : 0,
    total: Number(row?.total || 0),
  };
}

async function fetchCountryCollectionCounts(codes) {
  if (codes.length === 0) return {};
  const placeholders = codes.map(() => '?').join(',');
  const [orgRows] = await pool.query(
    `SELECT country_code, COUNT(*) AS n FROM country_organizations WHERE country_code IN (${placeholders}) GROUP BY country_code`,
    codes
  );
  const [eventRows] = await pool.query(
    `SELECT country_code, COUNT(*) AS n FROM country_historical_events WHERE country_code IN (${placeholders}) GROUP BY country_code`,
    codes
  );
  const map = {};
  for (const code of codes) {
    map[code] = { country_organizations: 0, country_historical_events: 0 };
  }
  for (const r of orgRows) {
    if (map[r.country_code]) map[r.country_code].country_organizations = Number(r.n || 0);
  }
  for (const r of eventRows) {
    if (map[r.country_code]) map[r.country_code].country_historical_events = Number(r.n || 0);
  }
  return map;
}

async function processTable(config) {
  const {
    name,
    targetTable,
    pkColumn,
    initialCursor,
    fieldSet,
    fetchBatch,
    getCollectionCounts,
    updateSql,
    getUpdateParams,
  } = config;

  console.log(`\n=== Processing ${name} ===`);
  await ensureDataCompletenessColumn(targetTable);
  const before = await getBeforeAverage(targetTable);

  let cursor = initialCursor;
  let processed = 0;
  let scoreSum = 0;
  let completeCount = 0;

  while (true) {
    const rows = await fetchBatch(cursor, BATCH_SIZE);
    if (rows.length === 0) break;

    const countsByKey = getCollectionCounts ? await getCollectionCounts(rows) : null;
    const updates = [];

    for (const row of rows) {
      const counts = countsByKey ? (countsByKey[row[pkColumn]] || {}) : {};
      const result = evaluateFields(row, fieldSet, counts);
      scoreSum += result.score;
      if (result.isComplete) completeCount += 1;
      updates.push(getUpdateParams(row, result.score));
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const params of updates) {
        await conn.query(updateSql, params);
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    processed += rows.length;
    cursor = rows[rows.length - 1][pkColumn];
    const runningAvg = (scoreSum / processed).toFixed(2);
    console.log(`[${name}] processed=${processed} avg_score=${runningAvg}`);
  }

  const afterAvg = processed > 0 ? scoreSum / processed : 0;
  console.log(
    `[${name}] DONE: rows=${processed}, complete=${completeCount}, before_avg=${before.avg.toFixed(2)}, after_avg=${afterAvg.toFixed(2)}`
  );
  return {
    table: name,
    processed,
    completeCount,
    beforeAvg: before.avg,
    afterAvg,
  };
}

const TABLE_CONFIGS = [
  {
    name: 'countries',
    targetTable: 'country_profiles',
    pkColumn: 'code',
    initialCursor: '',
    fieldSet: COUNTRY_FIELDS,
    fetchBatch: async (cursor, limit) => {
      const [rows] = await pool.query(
        `SELECT c.iso_alpha3 AS code, c.name AS name_en, c.name_official AS name_local,
                c.region, c.subregion, c.flag_path AS flag_url,
                p.overview, p.capital, p.geography, p.head_of_state,
                p.head_of_government, p.political_system, p.political_parties,
                p.elections, p.international_relations, p.economy_gdp,
                p.military_expenditure, p.imports_exports, p.sanctions,
                p.historical_developments
         FROM countries c
         LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3
         WHERE c.iso_alpha3 > ?
         ORDER BY c.iso_alpha3 ASC
         LIMIT ?`,
        [cursor, limit]
      );
      return rows;
    },
    getCollectionCounts: async (rows) => {
      const codes = rows.map((r) => r.code);
      return fetchCountryCollectionCounts(codes);
    },
    updateSql: 'UPDATE country_profiles SET data_completeness = ? WHERE country_code = ?',
    getUpdateParams: (row, score) => [score, row.code],
  },
  {
    name: 'country_relationships',
    targetTable: 'country_relationships',
    pkColumn: 'id',
    initialCursor: 0,
    fieldSet: RELATIONSHIP_FIELDS,
    fetchBatch: async (cursor, limit) => {
      const [rows] = await pool.query(
        `SELECT * FROM country_relationships WHERE id > ? ORDER BY id ASC LIMIT ?`,
        [cursor, limit]
      );
      return rows;
    },
    updateSql: 'UPDATE country_relationships SET data_completeness = ? WHERE id = ?',
    getUpdateParams: (row, score) => [score, row.id],
  },
  {
    name: 'summits',
    targetTable: 'summits',
    pkColumn: 'id',
    initialCursor: 0,
    fieldSet: SUMMIT_FIELDS,
    fetchBatch: async (cursor, limit) => {
      const [rows] = await pool.query(
        `SELECT * FROM summits WHERE id > ? ORDER BY id ASC LIMIT ?`,
        [cursor, limit]
      );
      return rows;
    },
    updateSql: 'UPDATE summits SET data_completeness = ? WHERE id = ?',
    getUpdateParams: (row, score) => [score, row.id],
  },
  {
    name: 'security_events',
    targetTable: 'security_events',
    pkColumn: 'id',
    initialCursor: 0,
    fieldSet: SECURITY_EVENT_FIELDS,
    fetchBatch: async (cursor, limit) => {
      const [rows] = await pool.query(
        `SELECT * FROM security_events WHERE id > ? ORDER BY id ASC LIMIT ?`,
        [cursor, limit]
      );
      return rows;
    },
    updateSql: 'UPDATE security_events SET data_completeness = ? WHERE id = ?',
    getUpdateParams: (row, score) => [score, row.id],
  },
  {
    name: 'news',
    targetTable: 'news',
    pkColumn: 'id',
    initialCursor: 0,
    fieldSet: NEWS_FIELDS,
    fetchBatch: async (cursor, limit) => {
      const [rows] = await pool.query(
        `SELECT id, title, summary, published_at, country_tags, relationship_tags, url
         FROM news WHERE id > ? ORDER BY id ASC LIMIT ?`,
        [cursor, limit]
      );
      return rows;
    },
    updateSql: 'UPDATE news SET data_completeness = ? WHERE id = ?',
    getUpdateParams: (row, score) => [score, row.id],
  },
];

async function main() {
  const summaries = [];
  for (const cfg of TABLE_CONFIGS) {
    try {
      const summary = await processTable(cfg);
      summaries.push(summary);
    } catch (err) {
      console.error(`[${cfg.name}] ERROR: ${err.message}`);
      summaries.push({ table: cfg.name, error: err.message });
    }
  }

  console.log('\n=== SUMMARY ===');
  for (const s of summaries) {
    if (s.error) {
      console.log(`${s.table}: FAILED (${s.error})`);
    } else {
      console.log(
        `${s.table}: processed=${s.processed}, complete=${s.completeCount}, before=${s.beforeAvg.toFixed(2)}%, after=${s.afterAvg.toFixed(2)}%`
      );
    }
  }
  await pool.end();
}

main().catch(async (err) => {
  console.error('Fatal error:', err);
  await pool.end();
  process.exit(1);
});
