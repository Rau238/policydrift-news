/**
 * Phase 2 — Automated Country Data Sync Worker
 *
 * Runs once and exits (PM2 cron-friendly).
 * Also exports `syncSingleCountry(iso3)` for on-demand single-country resyncs.
 *
 * SIPRI Fallback URL documented:
 *   Primary: env.SIPRI_BASE (OWID SIPRI Military Expenditure CSV on jsDelivr CDN)
 *   Fallback: World Bank SIPRI-sourced indicators MS.MIL.XPND.CD & MS.MIL.XPND.GD.ZS
 */

import { fileURLToPath } from 'node:url';
import slugify from 'slugify';
import { pool } from '../db/pool.js';
import { env } from '../config/env.js';
import { createConcurrencyLimiter, fetchWithRetry } from '../utils/httpClient.js';
import { getM49Code } from '../utils/iso3ToM49.js';

const WORKER_NAME = 'country-data-sync';
const MAX_CONCURRENT = 5;

const WB_ECONOMY_INDICATORS = {
  gdp_usd: 'NY.GDP.MKTP.CD',
  gdp_growth_pct: 'NY.GDP.MKTP.KD.ZG',
  gdp_per_capita_usd: 'NY.GDP.PCAP.CD',
};

const WB_MILITARY_INDICATORS = {
  usd: 'MS.MIL.XPND.CD',
  pct_gdp: 'MS.MIL.XPND.GD.ZS',
};

/**
 * Ensure required Phase 2 tables exist (idempotent).
 */
export async function ensureSyncTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS country_profiles (
      country_code CHAR(3) NOT NULL PRIMARY KEY,
      economy_gdp JSON NULL,
      military_expenditure JSON NULL,
      imports_exports JSON NULL,
      sanctions JSON NULL,
      last_synced_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(
    `ALTER TABLE country_profiles ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMP NULL`
  ).catch(() => { });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS country_sources (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      country_code CHAR(3) NOT NULL,
      field_name VARCHAR(64) NOT NULL,
      source_name VARCHAR(120) NOT NULL,
      source_url VARCHAR(512) NOT NULL,
      fetched_at TIMESTAMP NOT NULL,
      UNIQUE KEY uq_country_field (country_code, field_name),
      INDEX idx_country_code (country_code)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sync_failures (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      worker_name VARCHAR(80) NOT NULL,
      country_code CHAR(3) NULL,
      step VARCHAR(64) NOT NULL,
      error_message TEXT NOT NULL,
      attempts INT UNSIGNED NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_worker_created (worker_name, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function logSyncFailure(countryCode, step, err, attempts = 3) {
  const msg = err?.message || String(err);
  console.error(`[${WORKER_NAME}] FAIL (${countryCode || 'ALL'} / ${step}): ${msg}`);
  try {
    await pool.query(
      `INSERT INTO sync_failures (worker_name, country_code, step, error_message, attempts)
       VALUES (?, ?, ?, ?, ?)`,
      [WORKER_NAME, countryCode || null, step, msg.slice(0, 2000), attempts]
    );
  } catch (dbErr) {
    console.error(`[${WORKER_NAME}] Failed to write sync_failures:`, dbErr.message);
  }
}

async function upsertCountrySource(countryCode, fieldName, sourceName, sourceUrl) {
  await pool.query(
    `INSERT INTO country_sources (country_code, field_name, source_name, source_url, fetched_at)
     VALUES (?, ?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE
       source_name = VALUES(source_name),
       source_url = VALUES(source_url),
       fetched_at = VALUES(fetched_at)`,
    [countryCode, fieldName, sourceName, sourceUrl.slice(0, 512)]
  );
}

/**
 * Step (a): Upsert basic geo/pop from RestCountries into `countries`.
 */
async function upsertRestCountry(entry, sourceUrl) {
  const cca3 = entry?.cca3?.trim()?.toUpperCase();
  if (!cca3) return null;

  const cca2 = entry?.cca2?.trim()?.toUpperCase() || null;
  const nameCommon = entry?.name?.common?.trim() || cca3;
  const nameOfficial = entry?.name?.official?.trim() || nameCommon;
  const region = entry?.region?.trim() || null;
  const subregion = entry?.subregion?.trim() || null;
  const capital = Array.isArray(entry?.capital) ? entry.capital[0]?.trim() || null : null;
  const area = Number.isFinite(Number(entry?.area)) ? Number(entry.area) : null;
  const population = Number.isFinite(Number(entry?.population)) ? Math.round(Number(entry.population)) : null;
  const flagUrl = entry?.flags?.svg || entry?.flags?.png || null;
  const slug = slugify(nameCommon, { lower: true, strict: true }) || cca3.toLowerCase();

  const [existing] = await pool.query(
    `SELECT id FROM countries WHERE iso_alpha3 = ? OR iso3 = ? LIMIT 1`,
    [cca3, cca3]
  );

  if (existing.length > 0) {
    await pool.query(
      `UPDATE countries SET
         iso_alpha2 = COALESCE(?, iso_alpha2),
         iso2 = COALESCE(?, iso2),
         iso_alpha3 = ?,
         iso3 = ?,
         name = ?,
         name_common = ?,
         name_official = ?,
         official_name = ?,
         region = COALESCE(?, region),
         subregion = COALESCE(?, subregion),
         capital = COALESCE(?, capital),
         area_km2 = COALESCE(?, area_km2),
         population = COALESCE(?, population),
         flag_path = COALESCE(?, flag_path),
         source_name = 'RestCountries',
         source_url = ?,
         collected_at = NOW()
       WHERE id = ?`,
      [
        cca2,
        cca2,
        cca3,
        cca3,
        nameCommon,
        nameCommon,
        nameOfficial,
        nameOfficial,
        region,
        subregion,
        capital,
        area,
        population,
        flagUrl,
        sourceUrl,
        existing[0].id,
      ]
    );
  } else {
    await pool.query(
      `INSERT INTO countries (
         name, official_name, slug, iso_alpha2, iso_alpha3, iso2, iso3,
         name_common, name_official, region, subregion, capital,
         population, area_km2, flag_path, source_name, source_url, collected_at, is_published
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RestCountries', ?, NOW(), 1)`,
      [
        nameCommon,
        nameOfficial,
        slug,
        cca2,
        cca3,
        cca2,
        cca3,
        nameCommon,
        nameOfficial,
        region,
        subregion,
        capital,
        population,
        area,
        flagUrl,
        sourceUrl,
      ]
    );
  }

  await upsertCountrySource(cca3, 'geo_pop', 'RestCountries v3.1', sourceUrl);
  return cca3;
}

/**
 * Fetch latest non-null observation from World Bank v2 indicator endpoint.
 */
async function fetchWorldBankLatest(iso3, indicator, limit) {
  const url = `${env.WORLDBANK_BASE}/country/${iso3}/indicator/${indicator}?format=json&per_page=5&date=2018:2024`;
  const data = await limit(() => fetchWithRetry(url));
  if (!Array.isArray(data) || !Array.isArray(data[1])) {
    return { year: null, value: null, url };
  }
  const hit = data[1].find((row) => row && row.value !== null && row.value !== undefined);
  return {
    year: hit?.date ? Number(hit.date) : null,
    value: hit ? Number(hit.value) : null,
    url,
  };
}

/**
 * Step (b): Fetch World Bank economy indicators for one country.
 */
async function fetchEconomyForCountry(iso3, limit) {
  const [gdp, growth, perCapita] = await Promise.all([
    fetchWorldBankLatest(iso3, WB_ECONOMY_INDICATORS.gdp_usd, limit),
    fetchWorldBankLatest(iso3, WB_ECONOMY_INDICATORS.gdp_growth_pct, limit),
    fetchWorldBankLatest(iso3, WB_ECONOMY_INDICATORS.gdp_per_capita_usd, limit),
  ]);

  const year = gdp.year || growth.year || perCapita.year || null;
  if (!year && gdp.value === null && growth.value === null && perCapita.value === null) {
    return null;
  }

  return {
    payload: {
      year,
      gdp_usd: gdp.value,
      gdp_growth_pct: growth.value,
      gdp_per_capita_usd: perCapita.value,
    },
    sourceUrl: `${env.WORLDBANK_BASE}/country/${iso3}/indicator/${WB_ECONOMY_INDICATORS.gdp_usd}?format=json&per_page=5&date=2018:2024`,
  };
}

/**
 * Step (c): Fetch SIPRI military expenditure.
 * Tries World Bank SIPRI-sourced indicators first for 2018-2024 coverage,
 * and falls back to the documented SIPRI CDN CSV if needed.
 */
async function fetchMilitaryForCountry(iso3, limit, sipriCsvMap) {
  const [usdRes, pctRes] = await Promise.all([
    fetchWorldBankLatest(iso3, WB_MILITARY_INDICATORS.usd, limit),
    fetchWorldBankLatest(iso3, WB_MILITARY_INDICATORS.pct_gdp, limit),
  ]);

  if (usdRes.value !== null || pctRes.value !== null) {
    return {
      payload: {
        year: usdRes.year || pctRes.year,
        usd: usdRes.value,
        pct_gdp: pctRes.value,
      },
      sourceName: 'SIPRI via World Bank',
      sourceUrl: usdRes.url,
    };
  }

  const csvHit = sipriCsvMap?.get(iso3);
  if (csvHit) {
    return {
      payload: csvHit,
      sourceName: 'SIPRI (OWID CDN)',
      sourceUrl: env.SIPRI_BASE,
    };
  }

  return null;
}

/**
 * Load optional SIPRI fallback CSV from env.SIPRI_BASE.
 */
async function loadSipriFallbackMap() {
  const map = new Map();
  try {
    const csv = await fetchWithRetry(env.SIPRI_BASE, { responseType: 'text', retries: 2 });
    const lines = csv.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return map;
    // Expected columns: Entity, Year, Military expenditure (% of GDP) or similar
    for (let i = 1; i < lines.length; i += 1) {
      const cols = lines[i].split(',');
      if (cols.length < 3) continue;
      const entity = cols[0]?.replace(/"/g, '').trim().toUpperCase();
      const year = Number(cols[1]);
      const val = Number(cols[2]);
      if (entity && entity.length === 3 && Number.isFinite(year) && Number.isFinite(val)) {
        const prev = map.get(entity);
        if (!prev || year > prev.year) {
          map.set(entity, { year, usd: null, pct_gdp: val });
        }
      }
    }
  } catch (err) {
    console.warn(`[${WORKER_NAME}] SIPRI CDN fallback unavailable: ${err.message}`);
  }
  return map;
}

async function syncCountryMetrics(iso3, limit, sipriCsvMap) {
  let economy = null;
  let military = null;

  try {
    economy = await fetchEconomyForCountry(iso3, limit);
  } catch (err) {
    await logSyncFailure(iso3, 'economy_gdp', err);
  }

  /**
   * Step (d): Fetch UN Comtrade imports/exports + top 5 partners for a country.
   */
  async function fetchTradeForCountry(iso3, limit) {
    const m49 = getM49Code(iso3);
    if (!m49) return null;

    const worldUrl = `${env.COMTRADE_BASE}?reporterCode=${m49}&period=2022,2023&flowCode=X,M&partnerCode=0&cmdCode=TOTAL`;
    const worldRes = await limit(() => fetchWithRetry(worldUrl));
    const worldRows = Array.isArray(worldRes?.data) ? worldRes.data : [];
    if (worldRows.length === 0) return null;

    const years = [...new Set(worldRows.map((r) => String(r.period || r.refYear || '')).filter(Boolean))].sort().reverse();
    const targetYear = years[0];
    if (!targetYear) return null;

    let exportsUsd = null;
    let importsUsd = null;
    for (const row of worldRows) {
      if (String(row.period || row.refYear) !== targetYear) continue;
      const val = Number(row.primaryValue ?? row.fobvalue ?? row.cifvalue);
      if (!Number.isFinite(val)) continue;
      const flow = String(row.flowCode || '').toUpperCase();
      if (flow === 'X') exportsUsd = val;
      if (flow === 'M') importsUsd = val;
    }

    if (exportsUsd === null && importsUsd === null) return null;

    let topPartners = [];
    try {
      const partnersUrl = `${env.COMTRADE_BASE}?reporterCode=${m49}&period=${targetYear}&flowCode=X,M&partnerCode=all&cmdCode=TOTAL`;
      const partnersRes = await limit(() => fetchWithRetry(partnersUrl));
      const partnerRows = Array.isArray(partnersRes?.data) ? partnersRes.data : [];
      const byPartner = new Map();

      for (const row of partnerRows) {
        const pCode = String(row.partnerCode ?? '');
        if (!pCode || pCode === '0') continue;
        const val = Number(row.primaryValue ?? row.fobvalue ?? row.cifvalue);
        if (!Number.isFinite(val) || val <= 0) continue;
        const label = row.partnerDesc || row.partnerISO || `M49:${pCode}`;
        const existing = byPartner.get(pCode) || { country: label, usd: 0 };
        existing.usd += val;
        byPartner.set(pCode, existing);
      }

      topPartners = Array.from(byPartner.values())
        .sort((a, b) => b.usd - a.usd)
        .slice(0, 5)
        .map((p) => ({ country: p.country, usd: Math.round(p.usd) }));
    } catch (err) {
      await logSyncFailure(iso3, 'imports_exports_partners', err);
    }

    return {
      payload: {
        year: Number(targetYear),
        imports_usd: importsUsd !== null ? Math.round(importsUsd) : null,
        exports_usd: exportsUsd !== null ? Math.round(exportsUsd) : null,
        top_partners: topPartners,
      },
      sourceUrl: worldUrl,
    };
  }

  /**
   * Step (e): Fetch OpenSanctions entity count + top 5 names for a country.
   * Only returns a payload when the API responds with HTTP 200.
   */
  async function fetchSanctionsForCountry(iso3, limit) {
    const sourceUrl = `${env.OPENSANCTIONS_BASE}/search/default?q=country:${encodeURIComponent(iso3)}&limit=5`;
    const headers = env.OPENSANCTIONS_API_KEY
      ? { Authorization: `ApiKey ${env.OPENSANCTIONS_API_KEY}` }
      : {};

    const data = await limit(() => fetchWithRetry(sourceUrl, { headers }));
    const results = Array.isArray(data?.results) ? data.results : [];
    const count = Number(data?.total?.value ?? data?.total ?? results.length);

    return {
      payload: {
        count: Number.isFinite(count) ? count : results.length,
        top_entities: results
          .slice(0, 5)
          .map((r) => r.caption || r.name || r.id)
          .filter(Boolean),
        last_checked: new Date().toISOString(),
      },
      sourceUrl,
    };
  }

  /**
   * Sync economy, military, trade, and sanctions for one ISO3 country.
   */
  async function syncCountryMetrics(iso3, limit, sipriCsvMap) {
    let economy = null;
    let military = null;
    let trade = null;
    let sanctions = null;

    try {
      economy = await fetchEconomyForCountry(iso3, limit);
    } catch (err) {
      await logSyncFailure(iso3, 'economy_gdp', err);
    }

    try {
      military = await fetchMilitaryForCountry(iso3, limit, sipriCsvMap);
    } catch (err) {
      await logSyncFailure(iso3, 'military_expenditure', err);
    }

    try {
      trade = await fetchTradeForCountry(iso3, limit);
    } catch (err) {
      await logSyncFailure(iso3, 'imports_exports', err);
    }

    try {
      sanctions = await fetchSanctionsForCountry(iso3, limit);
    } catch (err) {
      await logSyncFailure(iso3, 'sanctions', err);
    }

    if (!economy && !military && !trade && !sanctions) return false;

    await pool.query(
      `INSERT INTO country_profiles (country_code, economy_gdp, military_expenditure, imports_exports, sanctions, last_synced_at)
     VALUES (?, ?, ?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE
       economy_gdp = COALESCE(VALUES(economy_gdp), economy_gdp),
       military_expenditure = COALESCE(VALUES(military_expenditure), military_expenditure),
       imports_exports = COALESCE(VALUES(imports_exports), imports_exports),
       sanctions = COALESCE(VALUES(sanctions), sanctions),
       last_synced_at = NOW()`,
      [
        iso3,
        economy ? JSON.stringify(economy.payload) : null,
        military ? JSON.stringify(military.payload) : null,
        trade ? JSON.stringify(trade.payload) : null,
        sanctions ? JSON.stringify(sanctions.payload) : null,
      ]
    );

    if (economy) {
      await upsertCountrySource(iso3, 'economy_gdp', 'World Bank API', economy.sourceUrl);
    }
    if (military) {
      await upsertCountrySource(iso3, 'military_expenditure', military.sourceName, military.sourceUrl);
    }
    if (trade) {
      await upsertCountrySource(iso3, 'imports_exports', 'UN Comtrade API', trade.sourceUrl);
    }
    if (sanctions) {
      await upsertCountrySource(iso3, 'sanctions', 'OpenSanctions API', sanctions.sourceUrl);
    }

    return true;
  }
}

/**
 * Sync a single country by ISO3 code (used by POST /api/countries/:code/resync).
 */
export async function syncSingleCountry(code) {
  await ensureSyncTables();
  const iso3 = String(code || '').trim().toUpperCase();
  if (!iso3 || iso3.length !== 3) {
    throw new Error(`Invalid ISO3 country code: ${code}`);
  }

  const limit = createConcurrencyLimiter(MAX_CONCURRENT);
  const restUrl = `${env.RESTCOUNTRIES_BASE}/alpha/${iso3}?fields=cca3,cca2,name,region,subregion,capital,area,population,flags`;
  try {
    const data = await limit(() => fetchWithRetry(restUrl));
    const entry = Array.isArray(data) ? data[0] : data;
    if (entry?.cca3) {
      await upsertRestCountry(entry, restUrl);
    }
  } catch (err) {
    await logSyncFailure(iso3, 'geo_pop', err);
  }

  const ok = await syncCountryMetrics(iso3, limit, null);
  return { iso3, synced: ok };
}

/**
 * Full sync run across all countries.
 */
export async function runCountryDataSync() {
  const startedAt = Date.now();
  console.log(`[${WORKER_NAME}] Starting country data sync...`);
  await ensureSyncTables();

  const limit = createConcurrencyLimiter(MAX_CONCURRENT);
  const restUrl = `${env.RESTCOUNTRIES_BASE}/all?fields=cca3,cca2,name,region,subregion,capital,area,population,flags`;

  let countries = [];
  try {
    countries = await fetchWithRetry(restUrl);
    const res = await fetchWithRetry(restUrl);
    countries = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
  } catch (err) {
    await logSyncFailure(null, 'restcountries_all', err);
    throw err;
  }

  const iso3List = [];
  for (const entry of countries) {
    try {
      const iso3 = await upsertRestCountry(entry, restUrl);
      if (iso3) iso3List.push(iso3);
    } catch (err) {
      await logSyncFailure(entry?.cca3 || null, 'geo_pop', err, 1);
    }
  }

  console.log(`[${WORKER_NAME}] Upserted ${iso3List.length} countries from RestCountries.`);

  const sipriCsvMap = await loadSipriFallbackMap();
  let syncedCount = 0;

  await Promise.all(
    iso3List.map(async (iso3) => {
      try {
        const ok = await syncCountryMetrics(iso3, limit, sipriCsvMap);
        if (ok) syncedCount += 1;
      } catch (err) {
        await logSyncFailure(iso3, 'sync_country', err);
      }
    })
  );

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `[${WORKER_NAME}] Completed in ${elapsedSec}s: ${syncedCount}/${iso3List.length} countries synced.`
  );
  return { total: iso3List.length, synced: syncedCount, elapsedSec: Number(elapsedSec) };
}

// Run once and exit when executed directly as a worker script
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  runCountryDataSync()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error(`[${WORKER_NAME}] Fatal error:`, err);
      await pool.end().catch(() => { });
      process.exit(1);
    });
}
