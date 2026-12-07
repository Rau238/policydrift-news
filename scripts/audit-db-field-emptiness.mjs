import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../apps/api/src/db/pool.js';
import { isEmptyValue } from '../apps/api/src/modules/completeness/completeness.service.js';
import {
  COUNTRY_FIELDS,
  RELATIONSHIP_FIELDS,
  SUMMIT_FIELDS,
  SECURITY_EVENT_FIELDS,
  NEWS_FIELDS,
} from '../apps/api/src/modules/completeness/fieldDefinitions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function buildSqlForField(tableKey, def) {
  if (tableKey === 'countries') {
    if (def.collection) {
      return {
        label: `countries.${def.key} (${def.table} collection)`,
        sql: `SELECT COUNT(*) AS total_rows, SUM(CASE WHEN COALESCE(cnt, 0) = 0 THEN 1 ELSE 0 END) AS empty_count FROM (SELECT c.iso_alpha3, COUNT(rel.country_code) AS cnt FROM countries c LEFT JOIN ${def.table} rel ON rel.${def.fk} = c.iso_alpha3 GROUP BY c.iso_alpha3) t;`,
      };
    }
    const alias = def.table === 'countries' ? 'c' : 'p';
    const colMap = {
      name_en: 'name',
      name_local: 'name_official',
      flag_url: 'flag_path',
    };
    const dbCol = def.table === 'countries' ? (colMap[def.column] || def.column) : def.column;
    const cond = def.json
      ? `(${alias}.${dbCol} IS NULL OR TRIM(${alias}.${dbCol}) = '' OR JSON_LENGTH(${alias}.${dbCol}) = 0 OR ${alias}.${dbCol} IN ('{}', '[]', 'null'))`
      : `(${alias}.${dbCol} IS NULL OR TRIM(${alias}.${dbCol}) = '')`;
    return {
      label: `countries.${def.key} (${def.table}.${dbCol})`,
      sql: `SELECT COUNT(*) AS total_rows, SUM(CASE WHEN ${cond} THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;`,
    };
  }

  if (tableKey === 'country_relationships') {
    const cond = def.json
      ? `(${def.column} IS NULL OR TRIM(${def.column}) = '' OR JSON_LENGTH(${def.column}) = 0 OR ${def.column} IN ('{}', '[]', 'null'))`
      : `(${def.column} IS NULL OR TRIM(${def.column}) = '')`;
    return {
      label: `country_relationships.${def.key}`,
      sql: `SELECT COUNT(*) AS total_rows, SUM(CASE WHEN ${cond} THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;`,
    };
  }

  if (tableKey === 'summits') {
    const cond = def.json
      ? `(${def.column} IS NULL OR TRIM(${def.column}) = '' OR JSON_LENGTH(${def.column}) = 0 OR ${def.column} IN ('{}', '[]', 'null'))`
      : `(${def.column} IS NULL OR TRIM(CAST(${def.column} AS CHAR)) = '')`;
    return {
      label: `summits.${def.key}`,
      sql: `SELECT COUNT(*) AS total_rows, SUM(CASE WHEN ${cond} THEN 1 ELSE 0 END) AS empty_count FROM summits;`,
    };
  }

  if (tableKey === 'security_events') {
    let cond;
    if (def.column === 'fatalities') {
      cond = `(fatalities IS NULL)`;
    } else {
      cond = `(${def.column} IS NULL OR TRIM(CAST(${def.column} AS CHAR)) = '')`;
    }
    return {
      label: `security_events.${def.key}`,
      sql: `SELECT COUNT(*) AS total_rows, SUM(CASE WHEN ${cond} THEN 1 ELSE 0 END) AS empty_count FROM security_events;`,
    };
  }

  if (tableKey === 'posts') {
    const colMap = {
      summary: 'excerpt',
      relationship_tags: 'tags',
      url: 'original_url',
    };
    const dbCol = colMap[def.column] || def.column;
    const cond = `(${dbCol} IS NULL OR TRIM(CAST(${dbCol} AS CHAR)) = '')`;
    return {
      label: `posts.${def.key} (posts.${dbCol})`,
      sql: `SELECT COUNT(*) AS total_rows, SUM(CASE WHEN ${cond} THEN 1 ELSE 0 END) AS empty_count FROM posts;`,
    };
  }

  throw new Error(`Unknown tableKey: ${tableKey}`);
}

async function getJsMissingCounts() {
  const results = {};

  // 1. countries
  const [countries] = await pool.query(
    `SELECT c.iso_alpha3 AS code, c.name AS name_en, c.name_official AS name_local, c.region, c.subregion, c.flag_path AS flag_url,
            p.overview, p.capital, p.geography, p.head_of_state,
            p.head_of_government, p.political_system, p.political_parties,
            p.elections, p.international_relations, p.economy_gdp,
            p.military_expenditure, p.imports_exports, p.sanctions,
            p.historical_developments,
            (SELECT COUNT(*) FROM country_organizations co WHERE co.country_code = c.iso_alpha3) AS org_count,
            (SELECT COUNT(*) FROM country_historical_events che WHERE che.country_code = c.iso_alpha3) AS event_count
     FROM countries c
     LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3`
  );
  results.countries = {};
  for (const def of COUNTRY_FIELDS) {
    let missing = 0;
    for (const row of countries) {
      let filled;
      if (def.collection) {
        const cnt = def.table === 'country_organizations' ? Number(row.org_count || 0) : Number(row.event_count || 0);
        filled = cnt > 0;
      } else {
        filled = !isEmptyValue(row[def.column], def.json);
      }
      if (!filled) missing += 1;
    }
    results.countries[def.key] = { total: countries.length, missing };
  }

  // 2. country_relationships
  const [rels] = await pool.query(`SELECT * FROM country_relationships`);
  results.country_relationships = {};
  for (const def of RELATIONSHIP_FIELDS) {
    let missing = 0;
    for (const row of rels) {
      if (isEmptyValue(row[def.column], def.json)) missing += 1;
    }
    results.country_relationships[def.key] = { total: rels.length, missing };
  }

  // 3. summits
  const [summits] = await pool.query(`SELECT * FROM summits`);
  results.summits = {};
  for (const def of SUMMIT_FIELDS) {
    let missing = 0;
    for (const row of summits) {
      if (isEmptyValue(row[def.column], def.json)) missing += 1;
    }
    results.summits[def.key] = { total: summits.length, missing };
  }

  // 4. security_events
  const [secEvents] = await pool.query(`SELECT * FROM security_events`);
  results.security_events = {};
  for (const def of SECURITY_EVENT_FIELDS) {
    let missing = 0;
    for (const row of secEvents) {
      let filled;
      if (def.column === 'fatalities') {
        const val = row[def.column];
        filled = val !== null && val !== undefined && val !== '' && Number(val) >= 0;
      } else {
        filled = !isEmptyValue(row[def.column], def.json);
      }
      if (!filled) missing += 1;
    }
    results.security_events[def.key] = { total: secEvents.length, missing };
  }

  // 5. posts (NEWS_FIELDS)
  const [posts] = await pool.query(`SELECT title, excerpt AS summary, published_at, country_tags, tags AS relationship_tags, original_url AS url FROM posts`);
  results.posts = {};
  for (const def of NEWS_FIELDS) {
    let missing = 0;
    for (const row of posts) {
      if (isEmptyValue(row[def.column], def.json)) missing += 1;
    }
    results.posts[def.key] = { total: posts.length, missing };
  }

  return results;
}

async function main() {
  const tables = [
    { key: 'countries', fields: COUNTRY_FIELDS },
    { key: 'country_relationships', fields: RELATIONSHIP_FIELDS },
    { key: 'summits', fields: SUMMIT_FIELDS },
    { key: 'security_events', fields: SECURITY_EVENT_FIELDS },
    { key: 'posts', fields: NEWS_FIELDS },
  ];

  const jsCounts = await getJsMissingCounts();
  const sqlLines = [
    '-- SQL-level Field Emptiness Audit',
    `-- Generated: ${new Date().toISOString()}`,
    '-- Target: MariaDB 10.11+',
    '',
  ];
  const mdRows = [];
  let mismatchCount = 0;

  for (const t of tables) {
    sqlLines.push(`-- ============================================================`);
    sqlLines.push(`-- TABLE: ${t.key}`);
    sqlLines.push(`-- ============================================================`);

    for (const def of t.fields) {
      const { label, sql } = buildSqlForField(t.key, def);
      const [[sqlRes]] = await pool.query(sql);
      const totalRows = Number(sqlRes.total_rows || 0);
      const emptyCount = Number(sqlRes.empty_count || 0);
      const jsInfo = jsCounts[t.key][def.key];
      const matches = emptyCount === jsInfo.missing && totalRows === jsInfo.total;
      if (!matches) mismatchCount += 1;

      const emptyPct = totalRows > 0 ? ((emptyCount / totalRows) * 100).toFixed(2) + '%' : '0.00%';

      sqlLines.push(`-- ${label} | Expected: total=${totalRows}, empty=${emptyCount} (JS missing=${jsInfo.missing})`);
      sqlLines.push(sql);
      sqlLines.push('');

      mdRows.push({
        table: t.key,
        field: def.key,
        totalRows,
        emptyCount,
        emptyPct,
        jsMissing: jsInfo.missing,
        matches,
      });
    }
  }

  const sqlPath = path.join(rootDir, 'reports', 'db_field_emptiness.sql');
  fs.writeFileSync(sqlPath, sqlLines.join('\n'), 'utf8');

  const mdLines = [
    '# Database Field Emptiness Audit',
    '',
    `Generated: ${new Date().toISOString()}`,
    `Total Fields Audited: ${mdRows.length}`,
    `Mismatches: ${mismatchCount}`,
    '',
    '| Table | Field | Total Rows | Empty Count | Empty % | Matches JS? |',
    '| --- | --- | ---: | ---: | ---: | --- |',
  ];

  for (const r of mdRows) {
    const matchStr = r.matches ? 'YES' : `NO (JS: ${r.jsMissing})`;
    mdLines.push(`| \`${r.table}\` | \`${r.field}\` | ${r.totalRows} | ${r.emptyCount} | ${r.emptyPct} | ${matchStr} |`);
  }

  const mdPath = path.join(rootDir, 'reports', 'db_field_emptiness.md');
  fs.writeFileSync(mdPath, mdLines.join('\n') + '\n', 'utf8');

  console.log(`Audited ${mdRows.length} fields. Mismatches: ${mismatchCount}`);
  if (mismatchCount > 0) {
    console.log('Mismatched fields:');
    for (const r of mdRows.filter((x) => !x.matches)) {
      console.log(`  ${r.table}.${r.field}: SQL=${r.emptyCount}, JS=${r.jsMissing}`);
    }
  }

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
