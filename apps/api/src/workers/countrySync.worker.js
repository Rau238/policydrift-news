import cron from 'node-cron';
import { pool } from '../db/pool.js';
import { computeCompleteness } from '../modules/countries/country.service.js';

async function fetchJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchWorldBankIndicator(indicator) {
  const url = `https://api.worldbank.org/v2/country/all/indicator/${indicator}?mrv=1&per_page=500&format=json`;
  const data = await fetchJson(url);
  const rows = Array.isArray(data) && Array.isArray(data[1]) ? data[1] : [];
  const map = new Map();
  for (const r of rows) {
    const iso3 = r.countryiso3code;
    if (iso3 && r.value !== null && r.value !== undefined) {
      map.set(iso3.toUpperCase(), { year: Number(r.date), value: Number(r.value) });
    }
  }
  return map;
}

export async function syncAllCountries() {
  console.log('[countrySync] Starting automated country data sync...');

  const [restCountries, gdpMap, growthMap, perCapitaMap, milUsdMap, milPctMap, impMap, expMap] =
    await Promise.all([
      fetchJson(
        'https://restcountries.com/v3.1/all?fields=cca3,name,capital,region,subregion,flags,area,borders,latlng'
      ).catch(() => []),
      fetchWorldBankIndicator('NY.GDP.MKTP.CD').catch(() => new Map()),
      fetchWorldBankIndicator('NY.GDP.MKTP.KD.ZG').catch(() => new Map()),
      fetchWorldBankIndicator('NY.GDP.PCAP.CD').catch(() => new Map()),
      fetchWorldBankIndicator('MS.MIL.XPND.CD').catch(() => new Map()),
      fetchWorldBankIndicator('MS.MIL.XPND.GD.ZS').catch(() => new Map()),
      fetchWorldBankIndicator('NE.IMP.GNFS.CD').catch(() => new Map()),
      fetchWorldBankIndicator('NE.EXP.GNFS.CD').catch(() => new Map()),
    ]);

  const restMap = new Map();
  for (const rc of Array.isArray(restCountries) ? restCountries : []) {
    if (rc.cca3) restMap.set(rc.cca3.toUpperCase(), rc);
  }

  const [dbCountries] = await pool.query(
    `SELECT iso_alpha3 AS code FROM countries WHERE iso_alpha3 IS NOT NULL AND deleted_at IS NULL`
  );

  let updated = 0;
  for (const { code } of dbCountries) {
    const upper = code.toUpperCase();
    const rc = restMap.get(upper);

    if (rc?.flags?.svg || rc?.flags?.png) {
      await pool.query(
        `UPDATE countries SET flag_path = COALESCE(flag_path, ?) WHERE iso_alpha3 = ?`,
        [rc.flags.svg || rc.flags.png, upper]
      );
    }

    const [existingRows] = await pool.query(
      `SELECT * FROM country_profiles WHERE country_code = ? LIMIT 1`,
      [upper]
    );
    const existing = existingRows[0] || {};

    const capital = existing.capital || (Array.isArray(rc?.capital) ? rc.capital[0] : null) || null;
    const geography =
      existing.geography ||
      (rc
        ? `Area: ${rc.area ?? 'N/A'} km². Coordinates: ${(rc.latlng || []).join(', ')}. Borders: ${(rc.borders || []).join(', ') || 'None'}.`
        : null);

    const gdp = gdpMap.get(upper);
    const growth = growthMap.get(upper);
    const perCapita = perCapitaMap.get(upper);
    const economy_gdp =
      gdp || growth || perCapita
        ? {
            year: gdp?.year || growth?.year || perCapita?.year || null,
            gdp_usd: gdp?.value ?? null,
            gdp_growth_pct: growth?.value ?? null,
            gdp_per_capita_usd: perCapita?.value ?? null,
          }
        : existing.economy_gdp || null;

    const milUsd = milUsdMap.get(upper);
    const milPct = milPctMap.get(upper);
    const military_expenditure =
      milUsd || milPct
        ? {
            year: milUsd?.year || milPct?.year || null,
            usd: milUsd?.value ?? null,
            pct_gdp: milPct?.value ?? null,
          }
        : existing.military_expenditure || null;

    const imp = impMap.get(upper);
    const exp = expMap.get(upper);
    const imports_exports =
      imp || exp
        ? {
            year: imp?.year || exp?.year || null,
            imports_usd: imp?.value ?? null,
            exports_usd: exp?.value ?? null,
            top_partners: existing.imports_exports?.top_partners || [],
          }
        : existing.imports_exports || null;

    const merged = {
      ...existing,
      capital,
      geography,
      economy_gdp,
      military_expenditure,
      imports_exports,
    };
    const completeness = computeCompleteness(merged);

    await pool.query(
      `INSERT INTO country_profiles (
         country_code, capital, geography, economy_gdp, military_expenditure, imports_exports, data_completeness
       ) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         capital = COALESCE(VALUES(capital), capital),
         geography = COALESCE(VALUES(geography), geography),
         economy_gdp = COALESCE(VALUES(economy_gdp), economy_gdp),
         military_expenditure = COALESCE(VALUES(military_expenditure), military_expenditure),
         imports_exports = COALESCE(VALUES(imports_exports), imports_exports),
         data_completeness = VALUES(data_completeness)`,
      [
        upper,
        capital,
        geography,
        economy_gdp ? JSON.stringify(economy_gdp) : null,
        military_expenditure ? JSON.stringify(military_expenditure) : null,
        imports_exports ? JSON.stringify(imports_exports) : null,
        completeness,
      ]
    );
    updated++;
  }

  console.log(`[countrySync] Synced ${updated} countries.`);
  return { updated };
}

export function startCountrySyncSchedule() {
  // Run daily at 03:00 AM
  cron.schedule('0 3 * * *', () => {
    syncAllCountries().catch((err) => console.error('[countrySync] Scheduled error:', err));
  });
}

// Allow direct CLI execution: node apps/api/src/workers/countrySync.worker.js
if (process.argv[1]?.endsWith('countrySync.worker.js')) {
  syncAllCountries()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
