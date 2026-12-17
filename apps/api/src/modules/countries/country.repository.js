import { pool } from '../../db/pool.js';
import { COUNTRY_FIELDS } from '../completeness/fieldDefinitions.js';
import { isEmptyValue, recomputeAndPersistCountryCompleteness } from '../completeness/completeness.service.js';

function slugifyName(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'country';
}

export async function findAll({ page = 1, limit = 50, region = '', search = '', includeInactive = false, sort = '', order = 'asc' }) {
  const offset = (page - 1) * limit;
  const conditions = ['c.iso_alpha3 IS NOT NULL', 'c.deleted_at IS NULL'];
  const params = [];

  if (!includeInactive) {
    conditions.push('c.is_published = 1');
  }

  if (region) {
    conditions.push('c.region = ?');
    params.push(region);
  }
  if (search) {
    conditions.push('(c.name LIKE ? OR c.iso_alpha3 LIKE ? OR c.iso_alpha2 LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM countries c ${where}`,
    params
  );
  const total = Number(countRows[0]?.total || 0);

  const sortColumns = {
    code: 'c.iso_alpha3',
    name_en: 'c.name',
    region: 'c.region',
    subregion: 'c.subregion',
    is_active: 'c.is_published',
  };
  const sortCol = sortColumns[sort];
  const sortDir = String(order || '').toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  const orderBy = sortCol ? `${sortCol} ${sortDir}, c.name ASC` : 'c.is_published DESC, c.name ASC';

  const [rows] = await pool.query(
    `SELECT
       c.iso_alpha3 AS code,
       c.iso_alpha2 AS code_alpha2,
       c.name AS name_en,
       c.name_official AS name_local,
       c.region,
       c.subregion,
       c.flag_path AS flag_url,
       c.is_published AS is_active,
       c.created_at,
       c.updated_at,
       cp.overview,
       cp.capital,
       cp.geography,
       cp.head_of_state,
       cp.head_of_government,
       cp.political_system,
       cp.political_parties,
       cp.elections,
       cp.international_relations,
       cp.economy_gdp,
       cp.military_expenditure,
       cp.imports_exports,
       cp.sanctions,
       cp.historical_developments
     FROM countries c
     LEFT JOIN country_profiles cp ON cp.country_code = c.iso_alpha3
     ${where}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), Number(offset)]
  );

  if (rows.length === 0) {
    return { items: [], total, page: Number(page), limit: Number(limit) };
  }

  const codes = rows.map((r) => r.code);
  const placeholders = codes.map(() => '?').join(',');

  const [[orgRows], [eventRows]] = await Promise.all([
    pool.query(
      `SELECT country_code, COUNT(*) AS n FROM country_organizations WHERE country_code IN (${placeholders}) GROUP BY country_code`,
      codes
    ),
    pool.query(
      `SELECT country_code, COUNT(*) AS n FROM country_historical_events WHERE country_code IN (${placeholders}) GROUP BY country_code`,
      codes
    ),
  ]);

  const orgMap = Object.fromEntries(orgRows.map((r) => [r.country_code, Number(r.n || 0)]));
  const eventMap = Object.fromEntries(eventRows.map((r) => [r.country_code, Number(r.n || 0)]));

  const items = rows.map((row) => {
    const collectionCounts = {
      country_organizations: orgMap[row.code] || 0,
      country_historical_events: eventMap[row.code] || 0,
    };

    const missing = [];
    let filledCount = 0;

    for (const def of COUNTRY_FIELDS) {
      const filled = def.collection
        ? collectionCounts[def.table] > 0
        : !isEmptyValue(row[def.column], def.json);
      if (filled) {
        filledCount += 1;
      } else {
        missing.push(def.label);
      }
    }

    const totalFields = COUNTRY_FIELDS.length;
    const score = Math.round((filledCount / totalFields) * 100);
    const isComplete = filledCount === totalFields;

    return {
      code: row.code,
      code_alpha2: row.code_alpha2,
      name_en: row.name_en,
      name_local: row.name_local,
      region: row.region,
      subregion: row.subregion,
      flag_url: row.flag_url,
      is_active: row.is_active,
      created_at: row.created_at,
      updated_at: row.updated_at,
      data_completeness: score,
      is_complete: isComplete,
      completeness: {
        filledCount,
        total: totalFields,
        missing,
      },
    };
  });

  // Batch-persist computed scores into country_profiles.data_completeness
  if (items.length > 0) {
    const caseClauses = items.map(() => 'WHEN ? THEN ?').join(' ');
    const caseParams = items.flatMap((it) => [it.code, it.data_completeness]);
    pool
      .query(
        `UPDATE country_profiles SET data_completeness = CASE country_code ${caseClauses} END WHERE country_code IN (${placeholders})`,
        [...caseParams, ...codes]
      )
      .catch(() => { });
  }

  return { items, total, page: Number(page), limit: Number(limit) };
}

export async function findByCode(code) {
  const upper = String(code || '').toUpperCase();
  const [countryRows] = await pool.query(
    `SELECT
       iso_alpha3 AS code,
       iso_alpha2 AS code_alpha2,
       name AS name_en,
       name_official AS name_local,
       region,
       subregion,
       flag_path AS flag_url,
       is_published AS is_active,
       created_at,
       updated_at
     FROM countries
     WHERE iso_alpha3 = ? AND deleted_at IS NULL
     LIMIT 1`,
    [upper]
  );

  if (!countryRows.length) return null;
  const country = countryRows[0];

  const [profileRows] = await pool.query(
    `SELECT * FROM country_profiles WHERE country_code = ? LIMIT 1`,
    [upper]
  );
  const [orgs] = await pool.query(
    `SELECT * FROM country_organizations WHERE country_code = ? ORDER BY org_name ASC`,
    [upper]
  );
  const [events] = await pool.query(
    `SELECT * FROM country_historical_events WHERE country_code = ? ORDER BY year DESC, id DESC`,
    [upper]
  );
  const [sources] = await pool.query(
    `SELECT * FROM country_sources WHERE country_code = ? ORDER BY fetched_at DESC, id DESC`,
    [upper]
  );

  return {
    ...country,
    profile: profileRows[0] || {},
    organizations: orgs,
    events,
    sources,
  };
}

export async function createCountry(data) {
  const code = String(data.code || '').toUpperCase();
  const codeAlpha2 = data.code_alpha2 ? String(data.code_alpha2).toUpperCase() : null;
  const nameEn = data.name_en;
  const slug = `${slugifyName(nameEn)}-${code.toLowerCase()}`;

  await pool.query(
    `INSERT INTO countries (iso_alpha3, iso_alpha2, name, name_official, slug, region, subregion, flag_path, is_published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      code,
      codeAlpha2,
      nameEn,
      data.name_local || null,
      slug,
      data.region || null,
      data.subregion || null,
      data.flag_url || null,
      data.is_active !== undefined ? (data.is_active ? 1 : 0) : 1,
    ]
  );
  return findByCode(code);
}

export async function updateCountry(code, data) {
  const upper = String(code || '').toUpperCase();
  const fields = [];
  const params = [];

  const map = {
    code_alpha2: 'iso_alpha2',
    name_en: 'name',
    name_local: 'name_official',
    region: 'region',
    subregion: 'subregion',
    flag_url: 'flag_path',
    is_active: 'is_published',
  };

  for (const [key, col] of Object.entries(map)) {
    if (data[key] !== undefined) {
      fields.push(`${col} = ?`);
      params.push(key === 'is_active' ? (data[key] ? 1 : 0) : data[key]);
    }
  }

  if (!fields.length) return findByCode(upper);

  params.push(upper);
  const [res] = await pool.query(
    `UPDATE countries SET ${fields.join(', ')} WHERE iso_alpha3 = ? AND deleted_at IS NULL`,
    params
  );
  if (res.affectedRows === 0) return null;
  return findByCode(upper);
}

export async function deleteCountry(code) {
  const upper = String(code || '').toUpperCase();
  const [res] = await pool.query(
    `DELETE FROM countries WHERE iso_alpha3 = ?`,
    [upper]
  );
  return res.affectedRows > 0;
}

export async function upsertProfile(code, profileData, completeness, updatedBy = null) {
  const upper = String(code || '').toUpperCase();
  const jsonFields = [
    'economy_gdp',
    'military_expenditure',
    'imports_exports',
    'sanctions',
    'historical_developments',
  ];

  const serialize = (val) => {
    if (val === undefined || val === null || val === '') return null;
    if (typeof val === 'string') {
      try {
        JSON.parse(val);
        return val;
      } catch {
        return JSON.stringify(val);
      }
    }
    return JSON.stringify(val);
  };

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `INSERT INTO country_profiles (
         country_code, overview, capital, geography, head_of_state, head_of_government,
         political_system, political_parties, elections, economy_gdp, military_expenditure,
         imports_exports, international_relations, sanctions, historical_developments,
         risk_outlook, demographics_society, resources_environment, energy_minerals, tech_cyber_space,
         human_rights_governance, bilateral_relations_matrix, infrastructure_connectivity, calendar_events, alerts_watchlist,
         finance_investment, legal_treaties, culture_soft_power, disinformation_influence, health_pandemic, sources_methodology,
         data_completeness, updated_by
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)
       ON DUPLICATE KEY UPDATE
         overview = VALUES(overview),
         capital = VALUES(capital),
         geography = VALUES(geography),
         head_of_state = VALUES(head_of_state),
         head_of_government = VALUES(head_of_government),
         political_system = VALUES(political_system),
         political_parties = VALUES(political_parties),
         elections = VALUES(elections),
         economy_gdp = VALUES(economy_gdp),
         military_expenditure = VALUES(military_expenditure),
         imports_exports = VALUES(imports_exports),
         international_relations = VALUES(international_relations),
         sanctions = VALUES(sanctions),
         historical_developments = VALUES(historical_developments),
         risk_outlook = VALUES(risk_outlook),
         demographics_society = VALUES(demographics_society),
         resources_environment = VALUES(resources_environment),
         energy_minerals = VALUES(energy_minerals),
         tech_cyber_space = VALUES(tech_cyber_space),
         human_rights_governance = VALUES(human_rights_governance),
         bilateral_relations_matrix = VALUES(bilateral_relations_matrix),
         infrastructure_connectivity = VALUES(infrastructure_connectivity),
         calendar_events = VALUES(calendar_events),
         alerts_watchlist = VALUES(alerts_watchlist),
         finance_investment = VALUES(finance_investment),
         legal_treaties = VALUES(legal_treaties),
         culture_soft_power = VALUES(culture_soft_power),
         disinformation_influence = VALUES(disinformation_influence),
         health_pandemic = VALUES(health_pandemic),
         sources_methodology = VALUES(sources_methodology),
         data_completeness = NULL,
         updated_by = VALUES(updated_by)`,
      [
        upper,
        profileData.overview || null,
        profileData.capital || null,
        profileData.geography || null,
        profileData.head_of_state || null,
        profileData.head_of_government || null,
        profileData.political_system || null,
        profileData.political_parties || null,
        profileData.elections || null,
        serialize(profileData.economy_gdp),
        serialize(profileData.military_expenditure),
        serialize(profileData.imports_exports),
        profileData.international_relations || null,
        serialize(profileData.sanctions),
        serialize(profileData.historical_developments),
        serialize(profileData.risk_outlook),
        serialize(profileData.demographics_society),
        serialize(profileData.resources_environment),
        serialize(profileData.energy_minerals),
        serialize(profileData.tech_cyber_space),
        serialize(profileData.human_rights_governance),
        serialize(profileData.bilateral_relations_matrix),
        serialize(profileData.infrastructure_connectivity),
        serialize(profileData.calendar_events),
        serialize(profileData.alerts_watchlist),
        serialize(profileData.finance_investment),
        serialize(profileData.legal_treaties),
        serialize(profileData.culture_soft_power),
        serialize(profileData.disinformation_influence),
        serialize(profileData.health_pandemic),
        serialize(profileData.sources_methodology),
        updatedBy,
      ]
    );
    await recomputeAndPersistCountryCompleteness(upper, conn);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return findByCode(upper);
}

export async function addOrganization(code, { org_name, member_since }) {
  const upper = String(code || '').toUpperCase();
  const [res] = await pool.query(
    `INSERT INTO country_organizations (country_code, org_name, member_since) VALUES (?, ?, ?)`,
    [upper, org_name, member_since || null]
  );
  return { id: res.insertId, country_code: upper, org_name, member_since: member_since || null };
}

export async function removeOrganization(code, id) {
  const upper = String(code || '').toUpperCase();
  const [res] = await pool.query(
    `DELETE FROM country_organizations WHERE id = ? AND country_code = ?`,
    [Number(id), upper]
  );
  return res.affectedRows > 0;
}

export async function addEvent(code, { year, event_title, description }) {
  const upper = String(code || '').toUpperCase();
  const [res] = await pool.query(
    `INSERT INTO country_historical_events (country_code, year, event_title, description) VALUES (?, ?, ?, ?)`,
    [upper, year || null, event_title, description || null]
  );
  return { id: res.insertId, country_code: upper, year: year || null, event_title, description: description || null };
}

export async function removeEvent(code, id) {
  const upper = String(code || '').toUpperCase();
  const [res] = await pool.query(
    `DELETE FROM country_historical_events WHERE id = ? AND country_code = ?`,
    [Number(id), upper]
  );
  return res.affectedRows > 0;
}

export async function upsertManyFromCsv(rows) {
  let created = 0;
  let updated = 0;
  for (const row of rows) {
    const code = String(row.code || '').trim().toUpperCase();
    if (!code || code.length !== 3 || !row.name_en) continue;
    const existing = await findByCode(code);
    if (existing) {
      await updateCountry(code, row);
      updated++;
    } else {
      await createCountry({ ...row, code });
      created++;
    }
  }
  return { created, updated, total: created + updated };
}

export async function bulkUpdateStatus(codes, isActive) {
  const normalized = Array.from(
    new Set(
      (Array.isArray(codes) ? codes : [])
        .map((c) => String(c || '').trim().toUpperCase())
        .filter((c) => /^[A-Z]{2,3}$/.test(c))
    )
  );
  if (normalized.length === 0) {
    return { updated: 0, codes: [] };
  }
  const placeholders = normalized.map(() => '?').join(', ');
  const activeVal = isActive ? 1 : 0;
  const [result] = await pool.query(
    `UPDATE countries SET is_published = ?, updated_at = NOW() WHERE iso_alpha3 IN (${placeholders}) AND deleted_at IS NULL`,
    [activeVal, ...normalized]
  );
  return { updated: Number(result?.affectedRows || 0), codes: normalized };
}
