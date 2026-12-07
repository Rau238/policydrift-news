import { pool } from '../../db/pool.js';
import {
  COUNTRY_FIELDS,
  RELATIONSHIP_FIELDS,
  SUMMIT_FIELDS,
  SECURITY_EVENT_FIELDS,
  NEWS_FIELDS,
} from './fieldDefinitions.js';

function canonical(a, b) {
  const A = String(a || '').toUpperCase();
  const B = String(b || '').toUpperCase();
  return A < B ? [A, B] : [B, A];
}

export function isEmptyValue(value, isJson = false) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string' && value.replace(/[\u200B-\u200F\uFEFF]/g, '').trim() === '') return true;
  if (isJson) {
    let parsed = value;
    if (typeof value === 'string') {
      try {
        parsed = JSON.parse(value);
      } catch {
        return true;
      }
    }
    if (Array.isArray(parsed)) return parsed.length === 0;
    if (parsed && typeof parsed === 'object') {
      const meaningfulKeys = Object.keys(parsed).filter((k) => {
        if (k === 'last_checked') return false;
        const v = parsed[k];
        if (v === null || v === undefined) return false;
        if (Array.isArray(v)) return v.length > 0;
        if (typeof v === 'string') return v.trim().length > 0;
        if (typeof v === 'object') return Object.keys(v).length > 0;
        return true;
      });
      return meaningfulKeys.length === 0;
    }
    return true;
  }
  return false;
}

function buildCompletenessSummary(fields) {
  const filledCount = fields.filter((f) => f.filled).length;
  const total = fields.length;
  const score = total > 0 ? Math.round((filledCount / total) * 100) : 0;
  const missing = fields.filter((f) => !f.filled).map((f) => f.label);
  const byGroup = {};
  for (const f of fields) {
    if (!byGroup[f.group]) {
      byGroup[f.group] = { filled: 0, total: 0 };
    }
    byGroup[f.group].total += 1;
    if (f.filled) byGroup[f.group].filled += 1;
  }
  return {
    score,
    filledCount,
    total,
    isComplete: total > 0 && filledCount === total,
    missing,
    byGroup,
    fields,
  };
}

export function evaluateFields(row, fieldDefs, collectionCounts = {}) {
  const fields = fieldDefs.map((def) => {
    let filled;
    if (def.collection) {
      filled = (collectionCounts[def.table] || 0) > 0;
    } else if (def.column === 'fatalities') {
      const val = row[def.column];
      filled = val !== null && val !== undefined && val !== '' && Number(val) >= 0;
    } else {
      filled = !isEmptyValue(row[def.column], def.json);
    }
    return { field: def.column, label: def.label, group: def.group, filled };
  });
  return buildCompletenessSummary(fields);
}

export async function computeCountryCompleteness(code, db = pool) {
  const upperCode = String(code || '').toUpperCase();
  const [[country]] = await db.query(
    `SELECT c.iso_alpha3 AS code, c.name AS name_en, c.name_official AS name_local, c.region, c.subregion, c.flag_path AS flag_url,
            p.overview, p.capital, p.geography, p.head_of_state,
            p.head_of_government, p.political_system, p.political_parties,
            p.elections, p.international_relations, p.economy_gdp,
            p.military_expenditure, p.imports_exports, p.sanctions,
            p.historical_developments
     FROM countries c
     LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3
     WHERE c.iso_alpha3 = ?`,
    [upperCode]
  );

  if (!country) {
    const err = new Error('Country not found');
    err.statusCode = 404;
    throw err;
  }

  const [[orgRow]] = await db.query(
    'SELECT COUNT(*) AS n FROM country_organizations WHERE country_code = ?',
    [upperCode]
  );
  const [[eventRow]] = await db.query(
    'SELECT COUNT(*) AS n FROM country_historical_events WHERE country_code = ?',
    [upperCode]
  );

  const collectionCounts = {
    country_organizations: Number(orgRow?.n || 0),
    country_historical_events: Number(eventRow?.n || 0),
  };

  const fields = COUNTRY_FIELDS.map((def) => {
    const filled = def.collection
      ? collectionCounts[def.table] > 0
      : !isEmptyValue(country[def.column], def.json);
    return { field: def.column, label: def.label, group: def.group, filled };
  });

  return {
    entity: 'country',
    code: upperCode,
    ...buildCompletenessSummary(fields),
  };
}

export async function computeRelationshipCompleteness(a, b, db = pool) {
  const [A, B] = canonical(a, b);
  const [[rel]] = await db.query(
    `SELECT * FROM country_relationships WHERE country_a = ? AND country_b = ?`,
    [A, B]
  );

  if (!rel) {
    const err = new Error('Relationship not found');
    err.statusCode = 404;
    throw err;
  }

  const fields = RELATIONSHIP_FIELDS.map((def) => ({
    field: def.column,
    label: def.label,
    group: def.group,
    filled: !isEmptyValue(rel[def.column], def.json),
  }));

  return {
    entity: 'relationship',
    pair: `${A}-${B}`,
    ...buildCompletenessSummary(fields),
  };
}

export async function computeCountriesCompletenessBatch(codes = []) {
  const upperCodes = [...new Set(codes.map((c) => String(c || '').toUpperCase()).filter(Boolean))];
  const map = new Map();
  if (upperCodes.length === 0) return map;

  const placeholders = upperCodes.map(() => '?').join(',');
  const [rows] = await pool.query(
    `SELECT c.code, c.name_en, c.name_local, c.region, c.subregion, c.flag_url,
            p.overview, p.capital, p.geography, p.head_of_state,
            p.head_of_government, p.political_system, p.political_parties,
            p.elections, p.international_relations, p.economy_gdp,
            p.military_expenditure, p.imports_exports, p.sanctions,
            p.historical_developments,
            (SELECT COUNT(*) FROM country_organizations o WHERE o.country_code = c.code) AS org_count,
            (SELECT COUNT(*) FROM country_historical_events e WHERE e.country_code = c.code) AS event_count
     FROM countries c
     LEFT JOIN country_profiles p ON p.country_code = c.code
     WHERE c.code IN (${placeholders})`,
    upperCodes
  );

  for (const row of rows) {
    const collectionCounts = {
      country_organizations: Number(row.org_count || 0),
      country_historical_events: Number(row.event_count || 0),
    };
    const fields = COUNTRY_FIELDS.map((def) => {
      const filled = def.collection
        ? collectionCounts[def.table] > 0
        : !isEmptyValue(row[def.column], def.json);
      return { field: def.column, label: def.label, group: def.group, filled };
    });
    map.set(row.code, {
      entity: 'country',
      code: row.code,
      ...buildCompletenessSummary(fields),
    });
  }
  return map;
}

export async function computeRelationshipsCompletenessBatch(pairs = []) {
  const canonicalPairs = pairs
    .map((p) => (Array.isArray(p) ? canonical(p[0], p[1]) : canonical(p.country_a, p.country_b)))
    .filter(([a, b]) => a && b);
  const map = new Map();
  if (canonicalPairs.length === 0) return map;

  const tuplePlaceholders = canonicalPairs.map(() => '(?, ?)').join(',');
  const params = canonicalPairs.flat();
  const [rows] = await pool.query(
    `SELECT * FROM country_relationships WHERE (country_a, country_b) IN (${tuplePlaceholders})`,
    params
  );

  for (const rel of rows) {
    const fields = RELATIONSHIP_FIELDS.map((def) => ({
      field: def.column,
      label: def.label,
      group: def.group,
      filled: !isEmptyValue(rel[def.column], def.json),
    }));
    const key = `${rel.country_a}-${rel.country_b}`;
    map.set(key, {
      entity: 'relationship',
      pair: key,
      ...buildCompletenessSummary(fields),
    });
  }
  return map;
}

export async function listCountryCompleteness({ limit = 50, offset = 0 } = {}) {
  const safeLimit = Math.min(250, Math.max(1, Number(limit) || 50));
  const safeOffset = Math.max(0, Number(offset) || 0);

  const [rows] = await pool.query(
    `SELECT c.iso_alpha3 AS code, c.name AS name_en, c.name_official AS name_local, c.region, c.subregion, c.flag_path AS flag_url,
            p.overview, p.capital, p.geography, p.head_of_state,
            p.head_of_government, p.political_system, p.political_parties,
            p.elections, p.international_relations, p.economy_gdp,
            p.military_expenditure, p.imports_exports, p.sanctions,
            p.historical_developments,
            (SELECT COUNT(*) FROM country_organizations co WHERE co.country_code = c.iso_alpha3) AS org_count,
            (SELECT COUNT(*) FROM country_historical_events che WHERE che.country_code = c.iso_alpha3) AS event_count
     FROM countries c
     LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3
     ORDER BY c.name ASC
     LIMIT ? OFFSET ?`,
    [safeLimit, safeOffset]
  );

  return rows.map((row) => {
    const collectionCounts = {
      country_organizations: Number(row.org_count || 0),
      country_historical_events: Number(row.event_count || 0),
    };
    const filledCount = COUNTRY_FIELDS.filter((def) =>
      def.collection
        ? collectionCounts[def.table] > 0
        : !isEmptyValue(row[def.column], def.json)
    ).length;
    const score = Math.round((filledCount / COUNTRY_FIELDS.length) * 100);
    return {
      code: row.code,
      name: row.name_en,
      score,
      filledCount,
      total: COUNTRY_FIELDS.length,
      isComplete: filledCount === COUNTRY_FIELDS.length,
    };
  });
}

export async function listRelationshipCompleteness({ limit = 50, offset = 0 } = {}) {
  const safeLimit = Math.min(250, Math.max(1, Number(limit) || 50));
  const safeOffset = Math.max(0, Number(offset) || 0);

  const [rows] = await pool.query(
    `SELECT * FROM country_relationships ORDER BY updated_at DESC LIMIT ? OFFSET ?`,
    [safeLimit, safeOffset]
  );

  return rows.map((row) => {
    const filledCount = RELATIONSHIP_FIELDS.filter(
      (def) => !isEmptyValue(row[def.column], def.json)
    ).length;
    const score = Math.round((filledCount / RELATIONSHIP_FIELDS.length) * 100);
    return {
      pair: `${row.country_a}-${row.country_b}`,
      score,
      filledCount,
      total: RELATIONSHIP_FIELDS.length,
      isComplete: filledCount === RELATIONSHIP_FIELDS.length,
    };
  });
}

async function computeSingleTableCompleteness(table, id, fieldDefs, entityName, db = pool) {
  const [[row]] = await db.query(`SELECT * FROM \`${table}\` WHERE id = ?`, [id]);
  if (!row) {
    const err = new Error(`${entityName} not found`);
    err.statusCode = 404;
    throw err;
  }
  return {
    entity: entityName,
    id: row.id,
    ...evaluateFields(row, fieldDefs),
  };
}

export async function computeSummitCompleteness(id, db = pool) {
  return computeSingleTableCompleteness('summits', id, SUMMIT_FIELDS, 'summit', db);
}

export async function computeSecurityEventCompleteness(id, db = pool) {
  return computeSingleTableCompleteness('security_events', id, SECURITY_EVENT_FIELDS, 'security_event', db);
}

export async function computeNewsCompleteness(id, db = pool) {
  return computeSingleTableCompleteness('news', id, NEWS_FIELDS, 'news', db);
}

export async function recomputeAndPersistCountryCompleteness(code, db = pool) {
  const upperCode = String(code || '').toUpperCase();
  const result = await computeCountryCompleteness(upperCode, db);
  await db.query(
    `UPDATE country_profiles SET data_completeness = ? WHERE country_code = ?`,
    [result.score, upperCode]
  );
  return result.score;
}

export async function recomputeAndPersistRelationshipCompleteness(a, b, db = pool) {
  const [A, B] = canonical(a, b);
  const result = await computeRelationshipCompleteness(A, B, db);
  await db.query(
    `UPDATE country_relationships SET data_completeness = ? WHERE country_a = ? AND country_b = ?`,
    [result.score, A, B]
  );
  return result.score;
}

export async function recomputeAndPersistSummitCompleteness(id, db = pool) {
  const result = await computeSummitCompleteness(id, db);
  await db.query(`UPDATE summits SET data_completeness = ? WHERE id = ?`, [result.score, id]);
  return result.score;
}

export async function recomputeAndPersistSecurityEventCompleteness(id, db = pool) {
  const result = await computeSecurityEventCompleteness(id, db);
  await db.query(`UPDATE security_events SET data_completeness = ? WHERE id = ?`, [result.score, id]);
  return result.score;
}

export async function recomputeAndPersistNewsCompleteness(id, db = pool) {
  const result = await computeNewsCompleteness(id, db);
  await db.query(`UPDATE news SET data_completeness = ? WHERE id = ?`, [result.score, id]);
  return result.score;
}
