import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../../db/pool.js';
import { computeCountryCompleteness } from '../completeness/completeness.service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DATA_DIR = path.resolve(__dirname, '../../../../web/public/data');

const router = Router();

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const indicatorCache = new Map();

const VALID_INDICATORS = new Set([
  'relationship_status',
  'sanctions_count',
  'security_events',
  'gdp',
  'completeness',
  'summit_host',
  'military_spend',
]);

function normalizeType(raw) {
  const t = String(raw || 'gdp').toLowerCase().trim();
  if (t === 'sanctions') return 'sanctions_count';
  if (t === 'security') return 'security_events';
  return t;
}

/**
 * GET /api/map/indicators?type=relationship_status|sanctions_count|security_events|gdp|completeness|summit_host&country=USA
 * Returns { type, country, values: { [iso3]: value } }
 */
router.get('/indicators', async (req, res, next) => {
  try {
    const type = normalizeType(req.query.type);
    const country = req.query.country ? String(req.query.country).toUpperCase().trim() : '';
    const days = Math.max(1, Math.min(365, Number(req.query.days) || 30));

    if (!VALID_INDICATORS.has(type)) {
      return res.status(400).json({
        error: { code: 'invalid_indicator', message: `Unsupported indicator type: ${type}` },
      });
    }
    if (type === 'relationship_status' && !country) {
      return res.status(400).json({
        error: { code: 'missing_reference_country', message: 'country query parameter is required for relationship_status' },
      });
    }

    const cacheKey = `${type}:${country}:${days}`;
    const cached = indicatorCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return res.json({ ...cached.payload, meta: { ...cached.payload.meta, cached: true } });
    }

    const values = {};

    if (type === 'relationship_status') {
      if (country) {
        const [rows] = await pool.query(
          `SELECT country_a, country_b, status
           FROM country_relationships
           WHERE (country_a = ? OR country_b = ?) AND status IS NOT NULL`,
          [country, country]
        );
        for (const r of rows) {
          const a = String(r.country_a).toUpperCase();
          const b = String(r.country_b).toUpperCase();
          const other = a === country ? b : a;
          if (other && r.status) {
            values[other] = String(r.status).toLowerCase();
          }
        }
      }
    } else if (type === 'gdp') {
      const [rows] = await pool.query(
        `SELECT country_code, economy_gdp FROM country_profiles WHERE economy_gdp IS NOT NULL`
      );
      for (const r of rows) {
        try {
          const econ = typeof r.economy_gdp === 'string' ? JSON.parse(r.economy_gdp) : r.economy_gdp;
          const val = Number(econ?.gdp_usd || econ?.gdp || 0);
          if (val > 0) values[String(r.country_code).toUpperCase()] = val;
        } catch {
          // ignore malformed JSON
        }
      }
    } else if (type === 'sanctions_count') {
      const [rows] = await pool.query(
        `SELECT country_code, sanctions FROM country_profiles WHERE sanctions IS NOT NULL`
      );
      for (const r of rows) {
        try {
          const sanc = typeof r.sanctions === 'string' ? JSON.parse(r.sanctions) : r.sanctions;
          const count = Number(sanc?.count ?? (Array.isArray(sanc?.top_entities) ? sanc.top_entities.length : 0));
          if (count > 0) values[String(r.country_code).toUpperCase()] = count;
        } catch {
          // ignore malformed JSON
        }
      }
    } else if (type === 'security_events') {
      try {
        const [rows] = await pool.query(
          `SELECT country_code, COUNT(*) AS cnt
           FROM security_events
           WHERE event_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
           GROUP BY country_code`,
          [days]
        );
        for (const r of rows) {
          if (r.country_code) {
            const cnt = Number(r.cnt || 0);
            if (cnt > 0) values[String(r.country_code).toUpperCase()] = cnt;
          }
        }
      } catch {
        // Fallback if security_events table is not present
      }
    } else if (type === 'completeness') {
      const [rows] = await pool.query(
        `SELECT country_code, data_completeness
         FROM country_profiles
         WHERE data_completeness IS NOT NULL`
      );
      for (const r of rows) {
        if (r.country_code) {
          values[String(r.country_code).toUpperCase()] = Number(r.data_completeness);
        }
      }
    } else if (type === 'summit_host') {
      const [rows] = await pool.query(
        `SELECT host_country, COUNT(*) AS cnt
         FROM summits
         WHERE status = 'upcoming' AND host_country IS NOT NULL AND host_country != ''
         GROUP BY host_country`
      );
      for (const r of rows) {
        if (r.host_country) {
          values[String(r.host_country).toUpperCase()] = Number(r.cnt || 0);
        }
      }
    } else if (type === 'military_spend') {
      const [rows] = await pool.query(
        `SELECT country_code, military_expenditure FROM country_profiles WHERE military_expenditure IS NOT NULL`
      );
      for (const r of rows) {
        try {
          const mil = typeof r.military_expenditure === 'string'
            ? JSON.parse(r.military_expenditure)
            : r.military_expenditure;
          const val = Number(mil?.usd || mil?.amount_usd || 0);
          if (val > 0) values[String(r.country_code).toUpperCase()] = val;
        } catch {
          // ignore malformed JSON
        }
      }
    }

    const payload = {
      type,
      country: country || null,
      values,
      data: values,
      meta: { type, country: country || null, days, generated_at: new Date().toISOString(), cached: false },
    };
    indicatorCache.set(cacheKey, { timestamp: Date.now(), payload });
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/map/country/:code/summary
 * Consolidated payload for the map side panel in ONE call.
 */
router.get('/country/:code/summary', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase().trim();
    if (!code || code.length !== 3) {
      return res.status(400).json({ error: { code: 'invalid_country_code', message: 'ISO3 country code required' } });
    }

    const [
      [[countryRow]],
      completeness,
      [relRows],
      [secRows],
      [summitRows],
    ] = await Promise.all([
      pool.query(
        `SELECT c.iso_alpha3 AS code, c.name AS name_en, c.name_official AS name_local,
                c.region, c.subregion, c.flag_path AS flag_url,
                p.capital, p.head_of_state, p.head_of_government, p.political_system,
                p.economy_gdp, p.military_expenditure, p.imports_exports
         FROM countries c
         LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3
         WHERE c.iso_alpha3 = ?`,
        [code]
      ),
      computeCountryCompleteness(code).catch(() => null),
      pool.query(
        `SELECT country_a, country_b, status
         FROM country_relationships
         WHERE country_a = ? OR country_b = ?
         LIMIT 3`,
        [code, code]
      ),
      pool.query(
        `SELECT event_date, event_type, description
         FROM security_events
         WHERE country_code = ?
         ORDER BY event_date DESC
         LIMIT 3`,
        [code]
      ).catch(() => [[]]),
      pool.query(
        `SELECT name, start_date, location
         FROM summits
         WHERE host_country = ? AND start_date >= CURDATE() AND status IN ('upcoming', 'ongoing')
         ORDER BY start_date ASC
         LIMIT 2`,
        [code]
      ).catch(() => [[]]),
    ]);

    if (!countryRow) {
      return res.status(404).json({ error: { code: 'not_found', message: `Country ${code} not found` } });
    }

    const parseJson = (v) => {
      if (!v) return null;
      if (typeof v === 'object') return v;
      try { return JSON.parse(v); } catch { return null; }
    };

    const econ = parseJson(countryRow.economy_gdp);
    const mil = parseJson(countryRow.military_expenditure);
    const trade = parseJson(countryRow.imports_exports);

    res.json({
      data: {
        profile: {
          name_en: countryRow.name_en,
          name_local: countryRow.name_local,
          region: countryRow.region,
          flag_url: countryRow.flag_url,
          head_of_state: countryRow.head_of_state,
          capital: countryRow.capital,
          political_system: countryRow.political_system,
          completeness_score: completeness ? completeness.score : 0,
        },
        country: {
          code: countryRow.code,
          name_en: countryRow.name_en,
          name_local: countryRow.name_local,
          region: countryRow.region,
          subregion: countryRow.subregion,
          flag_url: countryRow.flag_url,
          capital: countryRow.capital,
          head_of_state: countryRow.head_of_state,
          head_of_government: countryRow.head_of_government,
          political_system: countryRow.political_system,
        },
        completeness: completeness
          ? {
              score: completeness.score,
              filledCount: completeness.filledCount,
              total: completeness.total,
              isComplete: completeness.isComplete,
              byGroup: completeness.byGroup,
            }
          : null,
        economy: {
          gdp_usd: econ?.gdp_usd ?? econ?.gdp ?? null,
          military_usd: mil?.usd ?? mil?.amount_usd ?? null,
          top_partners: Array.isArray(trade?.top_partners) ? trade.top_partners : [],
          ...(econ || {}),
        },
        military: mil || null,
        trade: trade || null,
        relationships: relRows.map((r) => {
          const a = String(r.country_a).toUpperCase();
          const b = String(r.country_b).toUpperCase();
          const other = a === code ? b : a;
          return { pair: `${a}-${b}`, other, other_country: other, status: r.status, trade_usd: null };
        }),
        security: secRows,
        summits: summitRows,
        news: [],
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/map/geojson
 */
router.get('/geojson', async (req, res, next) => {
  try {
    const simplifiedPath = path.join(WEB_DATA_DIR, 'countries.simplified.geojson');
    const defaultPath = path.join(WEB_DATA_DIR, 'countries.geojson');
    let targetPath = defaultPath;
    try {
      await fs.access(simplifiedPath);
      targetPath = simplifiedPath;
    } catch {
      // fall back to countries.geojson
    }
    const raw = await fs.readFile(targetPath, 'utf8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.type('application/json').send(raw);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/map/health
 */
router.get('/health', async (req, res) => {
  let geojsonLoaded = false;
  try {
    await fs.access(path.join(WEB_DATA_DIR, 'countries.geojson'));
    geojsonLoaded = true;
  } catch {
    geojsonLoaded = false;
  }
  res.json({
    status: 'ok',
    geojson_loaded: geojsonLoaded,
    indicators_cached: indicatorCache.size,
    uptime: process.uptime(),
  });
});

export default router;
