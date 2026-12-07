/* eslint-disable no-console */
const path = require('path');
const { pathToFileURL } = require('url');

function formatPreview(val, isJson = false) {
  if (val === null || val === undefined) return '[null]';
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed === '') return '[empty]';
    if (isJson) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed) && parsed.length === 0) return '[]';
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length === 0) return '{}';
      } catch {
        // fall through
      }
    }
    const singleLine = trimmed.replace(/\s+/g, ' ');
    return singleLine.length > 40 ? `${singleLine.slice(0, 40)}...` : singleLine;
  }
  if (val instanceof Date) {
    return val.toISOString().slice(0, 10);
  }
  if (typeof val === 'object') {
    if (Array.isArray(val) && val.length === 0) return '[]';
    if (Object.keys(val).length === 0) return '{}';
    const str = JSON.stringify(val);
    return str.length > 40 ? `${str.slice(0, 40)}...` : str;
  }
  const str = String(val);
  return str.length > 40 ? `${str.slice(0, 40)}...` : str;
}

function computeStats(rows) {
  const distribution = { 100: 0, '80-99': 0, '40-79': 0, '0-39': 0 };
  let sum = 0;
  for (const r of rows) {
    sum += r.score;
    if (r.score === 100) distribution[100] += 1;
    else if (r.score >= 80) distribution['80-99'] += 1;
    else if (r.score >= 40) distribution['40-79'] += 1;
    else distribution['0-39'] += 1;
  }
  const avg = rows.length > 0 ? Number((sum / rows.length).toFixed(2)) : 0;
  return { total: rows.length, distribution, avg };
}

function sampleRows(rows) {
  const sortedAsc = [...rows].sort((a, b) => a.score - b.score || String(a.id).localeCompare(String(b.id)));
  const sortedDesc = [...rows].sort((a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id)));
  const lowest5 = sortedAsc.slice(0, 5);
  const highest5 = sortedDesc.slice(0, 5);
  return { lowest5, highest5 };
}

function runIntegrityChecks(tableName, rows, expectedTotalFields) {
  const issues = [];
  for (const r of rows) {
    if (r.score === 100 && r.filledCount < r.totalFields) {
      issues.push(`[${tableName}] Row ${r.id} has score=100 but filledCount=${r.filledCount}/${r.totalFields}`);
    }
    if (r.score === 0 && r.filledCount > 0) {
      issues.push(`[${tableName}] Row ${r.id} has score=0 but filledCount=${r.filledCount}/${r.totalFields}`);
    }
    if (expectedTotalFields && r.totalFields !== expectedTotalFields) {
      issues.push(`[${tableName}] Row ${r.id} has totalFields=${r.totalFields}, expected=${expectedTotalFields}`);
    }
    if (r.storedScore !== undefined && r.storedScore !== null && Number(r.storedScore) !== r.score) {
      issues.push(`[${tableName}] Row ${r.id} stored data_completeness=${r.storedScore} !== computed score=${r.score}`);
    }
  }
  return issues;
}

function printTableReport(tableName, rows, expectedTotalFields) {
  const stats = computeStats(rows);
  const { lowest5, highest5 } = sampleRows(rows);
  const issues = runIntegrityChecks(tableName, rows, expectedTotalFields);

  console.log(`\n============================================================`);
  console.log(`TABLE: ${tableName}`);
  console.log(`============================================================`);
  console.log(`Total rows: ${stats.total}`);
  console.log(`Average score: ${stats.avg}%`);
  console.log(`Distribution: 100=${stats.distribution[100]}, 80-99=${stats.distribution['80-99']}, 40-79=${stats.distribution['40-79']}, 0-39=${stats.distribution['0-39']}`);
  console.log(`Integrity checks: ${issues.length === 0 ? 'PASS (0 issues)' : `FAIL (${issues.length} issues)`}`);
  for (const iss of issues) {
    console.log(`  - ${iss}`);
  }

  const printSample = (label, list) => {
    console.log(`\n--- ${label} ---`);
    for (const r of list) {
      console.log(`\nID: ${r.id} | Score: ${r.score}% (${r.filledCount}/${r.totalFields})${r.storedScore !== undefined ? ` | Stored: ${r.storedScore}%` : ''}`);
      console.log(`  field key | filled? | preview`);
      for (const f of r.breakdown) {
        console.log(`  ${f.key} | ${f.filled ? 'YES' : 'NO'} | ${f.preview}`);
      }
    }
  };

  printSample('Lowest 5 Scores', lowest5);
  printSample('Highest 5 Scores', highest5);

  return { stats, lowest5, highest5, issues };
}

async function main() {
  const rootDir = path.resolve(__dirname, '..');
  const poolMod = await import(pathToFileURL(path.join(rootDir, 'apps/api/src/db/pool.js')).href);
  const fieldsMod = await import(pathToFileURL(path.join(rootDir, 'apps/api/src/modules/completeness/fieldDefinitions.js')).href);
  const serviceMod = await import(pathToFileURL(path.join(rootDir, 'apps/api/src/modules/completeness/completeness.service.js')).href);

  const { pool } = poolMod;
  const { COUNTRY_FIELDS, RELATIONSHIP_FIELDS } = fieldsMod;
  const { isEmptyValue } = serviceMod;

  try {
    // 1. countries
    const [countryRows] = await pool.query(
      `SELECT c.iso_alpha3 AS code, c.name AS name_en, c.name_official AS name_local, c.region, c.subregion, c.flag_path AS flag_url,
              p.overview, p.capital, p.geography, p.head_of_state,
              p.head_of_government, p.political_system, p.political_parties,
              p.elections, p.international_relations, p.economy_gdp,
              p.military_expenditure, p.imports_exports, p.sanctions,
              p.historical_developments, p.data_completeness,
              (SELECT COUNT(*) FROM country_organizations o WHERE o.country_code = c.iso_alpha3) AS org_count,
              (SELECT COUNT(*) FROM country_historical_events e WHERE e.country_code = c.iso_alpha3) AS event_count
       FROM countries c
       LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3
       ORDER BY c.iso_alpha3 ASC`
    );

    const countriesScored = countryRows.map((row) => {
      const collectionCounts = {
        country_organizations: Number(row.org_count || 0),
        country_historical_events: Number(row.event_count || 0),
      };
      const breakdown = COUNTRY_FIELDS.map((def) => {
        const rawVal = def.collection ? collectionCounts[def.table] : row[def.column];
        const filled = def.collection ? rawVal > 0 : !isEmptyValue(rawVal, def.json);
        const preview = def.collection ? `${rawVal} rows` : formatPreview(rawVal, def.json);
        return { key: def.key, filled, preview };
      });
      const filledCount = breakdown.filter((b) => b.filled).length;
      const totalFields = breakdown.length;
      const score = Math.round((filledCount / totalFields) * 100);
      return {
        id: `${row.code} (${row.name_en || ''})`,
        code: row.code,
        score,
        storedScore: row.data_completeness,
        filledCount,
        totalFields,
        breakdown,
      };
    });

    // 2. country_relationships
    const [relRows] = await pool.query(
      `SELECT * FROM country_relationships ORDER BY country_a ASC, country_b ASC`
    );

    const relsScored = relRows.map((row) => {
      const breakdown = RELATIONSHIP_FIELDS.map((def) => {
        const rawVal = row[def.column];
        const filled = !isEmptyValue(rawVal, def.json);
        const preview = formatPreview(rawVal, def.json);
        return { key: def.key, filled, preview };
      });
      const filledCount = breakdown.filter((b) => b.filled).length;
      const totalFields = breakdown.length;
      const score = Math.round((filledCount / totalFields) * 100);
      return {
        id: `${row.country_a}-${row.country_b} (id=${row.id})`,
        pair: `${row.country_a}-${row.country_b}`,
        score,
        storedScore: row.data_completeness,
        filledCount,
        totalFields,
        breakdown,
      };
    });

    // 3. summits
    const SUMMIT_FIELDS = [
      { key: 'name', column: 'name', json: false },
      { key: 'summit_type', column: 'summit_type', json: false },
      { key: 'host_country', column: 'host_country', json: false },
      { key: 'location', column: 'location', json: false },
      { key: 'start_date', column: 'start_date', json: false },
      { key: 'end_date', column: 'end_date', json: false },
      { key: 'participating_countries', column: 'participating_countries', json: false },
      { key: 'description', column: 'description', json: false },
      { key: 'source_url', column: 'source_url', json: false },
      { key: 'status', column: 'status', json: false },
    ];
    const [summitRows] = await pool.query(`SELECT * FROM summits ORDER BY id ASC`);
    const summitsScored = summitRows.map((row) => {
      const breakdown = SUMMIT_FIELDS.map((def) => {
        const rawVal = row[def.column];
        const filled = !isEmptyValue(rawVal, def.json);
        const preview = formatPreview(rawVal, def.json);
        return { key: def.key, filled, preview };
      });
      const filledCount = breakdown.filter((b) => b.filled).length;
      const totalFields = breakdown.length;
      const score = Math.round((filledCount / totalFields) * 100);
      return {
        id: `id=${row.id} (${row.name || 'unnamed'})`,
        rawId: row.id,
        score,
        filledCount,
        totalFields,
        breakdown,
      };
    });

    // 4. security_events
    const SECURITY_EVENT_FIELDS = [
      { key: 'source', column: 'source', json: false },
      { key: 'event_date', column: 'event_date', json: false },
      { key: 'country_code', column: 'country_code', json: false },
      { key: 'region', column: 'region', json: false },
      { key: 'event_type', column: 'event_type', json: false },
      { key: 'actor1', column: 'actor1', json: false },
      { key: 'actor2', column: 'actor2', json: false },
      { key: 'fatalities', column: 'fatalities', json: false },
      { key: 'description', column: 'description', json: false },
      { key: 'source_url', column: 'source_url', json: false },
    ];
    const [secRows] = await pool.query(`SELECT * FROM security_events ORDER BY id ASC`);
    const secScored = secRows.map((row) => {
      const breakdown = SECURITY_EVENT_FIELDS.map((def) => {
        const rawVal = row[def.column];
        const filled = !isEmptyValue(rawVal, def.json);
        const preview = formatPreview(rawVal, def.json);
        return { key: def.key, filled, preview };
      });
      const filledCount = breakdown.filter((b) => b.filled).length;
      const totalFields = breakdown.length;
      const score = Math.round((filledCount / totalFields) * 100);
      return {
        id: `id=${row.id} (${row.source || ''}, ${row.country_code || ''})`,
        rawId: row.id,
        score,
        filledCount,
        totalFields,
        breakdown,
      };
    });

    printTableReport('countries', countriesScored, 21);
    printTableReport('country_relationships', relsScored, RELATIONSHIP_FIELDS.length);
    printTableReport('summits', summitsScored, SUMMIT_FIELDS.length);
    printTableReport('security_events', secScored, SECURITY_EVENT_FIELDS.length);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
