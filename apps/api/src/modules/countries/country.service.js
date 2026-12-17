import * as repo from './country.repository.js';
import { pool } from '../../db/pool.js';
import {
  computeCountriesCompletenessBatch,
  computeCountryCompleteness,
} from '../completeness/completeness.service.js';

const MAJOR_PROFILE_FIELDS = [
  'overview',
  'capital',
  'head_of_state',
  'political_system',
  'economy_gdp',
  'military_expenditure',
  'imports_exports',
  'sanctions',
  'international_relations',
];

function isNonEmpty(val) {
  if (val === null || val === undefined) return false;
  if (typeof val === 'string') return val.trim().length > 0;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'object') return Object.keys(val).length > 0;
  return true;
}

export function computeCompleteness(profile) {
  if (!profile) return 0;
  let filled = 0;
  for (const field of MAJOR_PROFILE_FIELDS) {
    if (isNonEmpty(profile[field])) filled++;
  }
  return Math.round((filled / MAJOR_PROFILE_FIELDS.length) * 100);
}

export async function listCountries(query) {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(250, Math.max(1, parseInt(query.limit || '50', 10)));
  const region = (query.region || '').trim();
  const search = (query.search || '').trim();
  const sortByCompleteness = query.sort === 'data_completeness';
  const order = String(query.order || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';
  const includeInactive = query.include_inactive === 'true' || query.include_inactive === '1';

  const result = await repo.findAll({
    page: sortByCompleteness ? 1 : page,
    limit: sortByCompleteness ? 250 : limit,
    region,
    search,
    includeInactive,
    sort: sortByCompleteness ? '' : (query.sort || '').trim(),
    order,
  });

  const rows = result.items || result.rows || result.countries || [];
  const codes = rows.map((r) => r.code).filter(Boolean);
  const compMap = await computeCountriesCompletenessBatch(codes);

  let enriched = rows.map((row) => {
    const comp = compMap.get(row.code);
    if (!comp) return row;
    return {
      ...row,
      data_completeness: comp.score,
      is_complete: comp.isComplete,
      completeness: {
        filledCount: comp.filledCount,
        total: comp.total,
        missing: comp.missing,
        byGroup: comp.byGroup,
      },
    };
  });

  if (enriched.length > 0) {
    const cases = [];
    const caseParams = [];
    const inCodes = [];
    for (const item of enriched) {
      if (typeof item.data_completeness === 'number') {
        cases.push('WHEN ? THEN ?');
        caseParams.push(item.code, item.data_completeness);
        inCodes.push(item.code);
      }
    }
    if (inCodes.length > 0) {
      const inPlaceholders = inCodes.map(() => '?').join(',');
      await pool.query(
        `UPDATE country_profiles
         SET data_completeness = CASE country_code ${cases.join(' ')} ELSE data_completeness END
         WHERE country_code IN (${inPlaceholders})`,
        [...caseParams, ...inCodes]
      );
    }
  }

  if (sortByCompleteness) {
    enriched.sort((a, b) =>
      order === 'asc'
        ? (a.data_completeness ?? 0) - (b.data_completeness ?? 0)
        : (b.data_completeness ?? 0) - (a.data_completeness ?? 0)
    );
    const start = (page - 1) * limit;
    enriched = enriched.slice(start, start + limit);
  }

  if (Array.isArray(result.items)) return { ...result, items: enriched, page, limit };
  if (Array.isArray(result.rows)) return { ...result, rows: enriched, page, limit };
  if (Array.isArray(result.countries)) return { ...result, countries: enriched, page, limit };
  return result;
}

export async function getCountry(code) {
  const country = await repo.findByCode(code);
  if (!country) {
    const err = new Error('Country not found');
    err.statusCode = 404;
    throw err;
  }
  const completeness = await computeCountryCompleteness(code);
  return {
    ...country,
    data_completeness: completeness.score,
    is_complete: completeness.isComplete,
    completeness,
  };
}

export async function createCountry(data) {
  if (!data?.code || String(data.code).trim().length !== 3) {
    const err = new Error('Valid 3-letter ISO code is required');
    err.statusCode = 400;
    throw err;
  }
  if (!data?.name_en || !String(data.name_en).trim()) {
    const err = new Error('name_en is required');
    err.statusCode = 400;
    throw err;
  }
  const existing = await repo.findByCode(data.code);
  if (existing) {
    const err = new Error('Country already exists');
    err.statusCode = 409;
    throw err;
  }
  return repo.createCountry(data);
}

export async function updateCountry(code, data) {
  const updated = await repo.updateCountry(code, data);
  if (!updated) {
    const err = new Error('Country not found');
    err.statusCode = 404;
    throw err;
  }
  return updated;
}

export async function deleteCountry(code) {
  const deleted = await repo.deleteCountry(code);
  if (!deleted) {
    const err = new Error('Country not found');
    err.statusCode = 404;
    throw err;
  }
  return { deleted: true };
}

export async function updateProfile(code, profileData, userId = null) {
  const existing = await repo.findByCode(code);
  if (!existing) {
    const err = new Error('Country not found');
    err.statusCode = 404;
    throw err;
  }
  const merged = { ...(existing.profile || {}), ...profileData };
  await repo.upsertProfile(code, merged, 0, userId);
  const comp = await computeCountryCompleteness(code);
  const updated = await repo.upsertProfile(code, merged, comp.score, userId);
  return { ...updated, data_completeness: comp.score, isComplete: comp.isComplete };
}

export async function addOrganization(code, body) {
  if (!body?.org_name || !String(body.org_name).trim()) {
    const err = new Error('org_name is required');
    err.statusCode = 400;
    throw err;
  }
  const existing = await repo.findByCode(code);
  if (!existing) {
    const err = new Error('Country not found');
    err.statusCode = 404;
    throw err;
  }
  return repo.addOrganization(code, body);
}

export async function removeOrganization(code, id) {
  const removed = await repo.removeOrganization(code, id);
  if (!removed) {
    const err = new Error('Organization not found');
    err.statusCode = 404;
    throw err;
  }
  return { deleted: true };
}

export async function addEvent(code, body) {
  if (!body?.event_title || !String(body.event_title).trim()) {
    const err = new Error('event_title is required');
    err.statusCode = 400;
    throw err;
  }
  const existing = await repo.findByCode(code);
  if (!existing) {
    const err = new Error('Country not found');
    err.statusCode = 404;
    throw err;
  }
  return repo.addEvent(code, body);
}

export async function removeEvent(code, id) {
  const removed = await repo.removeEvent(code, id);
  if (!removed) {
    const err = new Error('Event not found');
    err.statusCode = 404;
    throw err;
  }
  return { deleted: true };
}

export function parseCsvText(csvText) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitCsvLine = (line) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const obj = {};
    headers.forEach((h, idx) => {
      if (cols[idx] !== undefined && cols[idx] !== '') {
        obj[h] = cols[idx];
      }
    });
    if (obj.code && obj.name_en) rows.push(obj);
  }
  return rows;
}

export async function importCsv(csvText) {
  const rows = parseCsvText(csvText);
  if (!rows.length) {
    const err = new Error('No valid rows found in CSV (requires code, name_en)');
    err.statusCode = 400;
    throw err;
  }
  return repo.upsertManyFromCsv(rows);
}
