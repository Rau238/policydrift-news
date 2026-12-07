/**
 * Phase 6.5 — Relationship Sync Worker
 *
 * Runs once and exits (PM2 cron: '0 5 * * 2').
 * 1) Processes pending jobs from `sync_jobs`.
 * 2) Syncs bilateral trade via UN Comtrade public preview API.
 * 3) Computes UN vote alignment from `data/un_votes.csv` if present.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../db/pool.js';
import { createConcurrencyLimiter, fetchWithRetry } from '../utils/httpClient.js';
import { ensureRelationshipTables } from '../modules/relationships/relationship.repository.js';

const WORKER_NAME = 'relationship-sync';
const MAX_CONCURRENT = 5;
const COMTRADE_BASE = 'https://comtradeapi.un.org/public/v1/preview/C/A/HS';

export async function ensureSyncJobsTable() {
  await ensureRelationshipTables();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sync_jobs (
      id VARCHAR(64) NOT NULL PRIMARY KEY,
      pair VARCHAR(16) NOT NULL,
      type VARCHAR(64) NOT NULL DEFAULT 'relationship_resync',
      status ENUM('pending','processing','done','failed') NOT NULL DEFAULT 'pending',
      error_message TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_sync_jobs_status (status, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function getM49Map() {
  try {
    const [rows] = await pool.query(
      `SELECT iso_alpha3, iso_numeric FROM countries WHERE iso_alpha3 IS NOT NULL AND iso_numeric IS NOT NULL`
    );
    const map = new Map();
    for (const r of rows) {
      const num = String(r.iso_numeric).replace(/^0+/, '');
      if (num) map.set(r.iso_alpha3.toUpperCase(), num);
    }
    return map;
  } catch (err) {
    if (err?.code === 'ER_BAD_FIELD_ERROR') {
      console.warn('[relationship-sync] iso_numeric column not found in countries; skipping M49 map.');
      return new Map();
    }
    throw err;
  }
}

async function getGdpYearMap() {
  const [rows] = await pool.query(`SELECT country_code, economy_gdp FROM country_profiles`);
  const map = new Map();
  for (const r of rows) {
    const econ = typeof r.economy_gdp === 'string' ? JSON.parse(r.economy_gdp) : r.economy_gdp;
    if (econ?.year) map.set(r.country_code.toUpperCase(), Number(econ.year));
  }
  return map;
}

async function syncPairTrade(rel, m49Map, gdpYearMap, limit) {
  const a = rel.country_a.toUpperCase();
  const b = rel.country_b.toUpperCase();
  const m49A = m49Map.get(a);
  const m49B = m49Map.get(b);
  if (!m49A || !m49B) return false;

  const yrA = gdpYearMap.get(a);
  const yrB = gdpYearMap.get(b);
  const baseYear = yrA && yrB ? Math.min(yrA, yrB) : new Date().getFullYear();
  const year = baseYear - 1;

  const url = `${COMTRADE_BASE}?reporterCode=${m49A}&partnerCode=${m49B}&period=${year}&flowCode=X,M&cmdCode=TOTAL`;
  const data = await limit(() => fetchWithRetry(url, { retries: 3 }));
  const records = Array.isArray(data?.data) ? data.data : [];

  let exportsAToB = 0;
  let exportsBToA = 0;
  for (const rec of records) {
    const val = Number(rec.primaryValue || rec.cifvalue || rec.fobvalue || 0);
    if (!Number.isFinite(val)) continue;
    if (String(rec.flowCode).toUpperCase() === 'X') exportsAToB += val;
    if (String(rec.flowCode).toUpperCase() === 'M') exportsBToA += val;
  }

  const totalUsd = exportsAToB + exportsBToA;
  const existingTrade =
    typeof rel.trade_relations === 'string'
      ? JSON.parse(rel.trade_relations || '{}')
      : rel.trade_relations || {};

  const mergedTrade = {
    year,
    exports_a_to_b: exportsAToB,
    exports_b_to_a: exportsBToA,
    total_usd: totalUsd,
    top_goods: Array.isArray(existingTrade?.top_goods) ? existingTrade.top_goods : [],
    trade_agreements: existingTrade?.trade_agreements ?? null,
  };

  await pool.query(
    `UPDATE country_relationships SET trade_relations = ? WHERE country_a = ? AND country_b = ?`,
    [JSON.stringify(mergedTrade), a, b]
  );

  await pool.query(
    `INSERT INTO relationship_metrics (country_a, country_b, year, bilateral_trade_usd)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE bilateral_trade_usd = VALUES(bilateral_trade_usd)`,
    [a, b, year, totalUsd]
  );

  return true;
}

async function syncUnVoteAlignment(pairs) {
  const csvPath = path.resolve(process.cwd(), 'data', 'un_votes.csv');
  if (!fs.existsSync(csvPath)) {
    console.warn(`[${WORKER_NAME}] data/un_votes.csv not found; skipping UN vote alignment.`);
    return 0;
  }

  const raw = fs.readFileSync(csvPath, 'utf8');
  const lines = raw.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return 0;

  // Map: `${year}:${iso3}` -> Map<resolution, vote>
  const voteMap = new Map();
  const years = new Set();

  for (let i = 1; i < lines.length; i += 1) {
    const [resolution, yearStr, iso3Raw, voteRaw] = lines[i].split(',').map((s) => s?.trim());
    const year = Number(yearStr);
    const iso3 = iso3Raw?.toUpperCase();
    const vote = voteRaw?.toUpperCase();
    if (!resolution || !Number.isFinite(year) || !iso3 || !['Y', 'N', 'A'].includes(vote)) continue;
    years.add(year);
    const key = `${year}:${iso3}`;
    if (!voteMap.has(key)) voteMap.set(key, new Map());
    voteMap.get(key).set(resolution, vote);
  }

  let updated = 0;
  for (const rel of pairs) {
    const a = rel.country_a.toUpperCase();
    const b = rel.country_b.toUpperCase();
    for (const year of years) {
      const votesA = voteMap.get(`${year}:${a}`);
      const votesB = voteMap.get(`${year}:${b}`);
      if (!votesA || !votesB) continue;

      let bothVoted = 0;
      let sameNonAbsent = 0;
      for (const [resId, vA] of votesA.entries()) {
        const vB = votesB.get(resId);
        if (!vB) continue;
        bothVoted += 1;
        if (vA !== 'A' && vB !== 'A' && vA === vB) {
          sameNonAbsent += 1;
        }
      }
      if (bothVoted === 0) continue;

      const alignment = Number(((sameNonAbsent / bothVoted) * 100).toFixed(2));
      await pool.query(
        `INSERT INTO relationship_metrics (country_a, country_b, year, UN_vote_alignment_pct)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE UN_vote_alignment_pct = VALUES(UN_vote_alignment_pct)`,
        [a, b, year, alignment]
      );
      updated += 1;
    }
  }
  return updated;
}

export async function runRelationshipSync() {
  const startedAt = Date.now();
  console.log(`[${WORKER_NAME}] Starting relationship sync...`);
  await ensureSyncJobsTable();

  const limit = createConcurrencyLimiter(MAX_CONCURRENT);
  const [m49Map, gdpYearMap] = await Promise.all([getM49Map(), getGdpYearMap()]);

  // 1) Process pending sync_jobs
  const [pendingJobs] = await pool.query(
    `SELECT id, pair FROM sync_jobs WHERE status = 'pending' ORDER BY created_at ASC`
  );
  for (const job of pendingJobs) {
    const [a, b] = String(job.pair || '').split('-');
    if (!a || !b) continue;
    await pool.query(`UPDATE sync_jobs SET status = 'processing' WHERE id = ?`, [job.id]);
    try {
      const [rels] = await pool.query(
        `SELECT * FROM country_relationships WHERE country_a = ? AND country_b = ? LIMIT 1`,
        [a, b]
      );
      if (rels[0]) {
        await syncPairTrade(rels[0], m49Map, gdpYearMap, limit);
      }
      await pool.query(`UPDATE sync_jobs SET status = 'done' WHERE id = ?`, [job.id]);
    } catch (err) {
      await pool.query(`UPDATE sync_jobs SET status = 'failed', error_message = ? WHERE id = ?`, [
        err.message.slice(0, 1000),
        job.id,
      ]);
    }
  }

  // 2) Full trade sync across all pairs
  const [pairs] = await pool.query(`SELECT * FROM country_relationships`);
  let tradeSynced = 0;

  await Promise.all(
    pairs.map(async (rel) => {
      try {
        const ok = await syncPairTrade(rel, m49Map, gdpYearMap, limit);
        if (ok) tradeSynced += 1;
      } catch (err) {
        console.error(
          `[${WORKER_NAME}] Trade sync failed for ${rel.country_a}-${rel.country_b}: ${err.message}`
        );
      }
    })
  );

  // 3) UN vote alignment
  const voteRows = await syncUnVoteAlignment(pairs);

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `[${WORKER_NAME}] Completed in ${elapsedSec}s: trade=${tradeSynced}/${pairs.length}, un_votes=${voteRows}`
  );
  return { pairs: pairs.length, tradeSynced, voteRows };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  runRelationshipSync()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error(`[${WORKER_NAME}] Fatal error:`, err);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}
