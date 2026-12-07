/**
 * Weekly Head-of-State Scraper Worker
 *
 * Fetches Wikipedia "List of current heads of state and government",
 * parses rows -> country_code + head_of_state, and inserts diffs into
 * `pending_updates` (never auto-overwrites country_profiles).
 *
 * PM2 cron: '0 4 * * 1' (Mondays at 04:00)
 */

import { fileURLToPath } from 'node:url';
import { pool } from '../db/pool.js';
import { fetchWithRetry } from '../utils/httpClient.js';

const WIKI_URL = 'https://en.wikipedia.org/wiki/List_of_current_heads_of_state_and_government';
const WORKER_NAME = 'leader-scraper';

function stripHtml(html) {
  return String(html || '')
    .replace(/<sup[^>]*>.*?<\/sup>/gis, '')
    .replace(/<style[^>]*>.*?<\/style>/gis, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#\d+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractLeaderName(cellHtml) {
  const text = stripHtml(cellHtml);
  // Strip role prefix like "President – " or "King – " or "Emir – "
  const parts = text.split(/[–—-]\s+/);
  const candidate = parts.length > 1 ? parts.slice(1).join(' - ') : parts[0];
  return candidate.replace(/\[.*?\]/g, '').trim().slice(0, 200);
}

export async function runLeaderScraper() {
  console.log(`[${WORKER_NAME}] Fetching ${WIKI_URL}...`);
  const html = await fetchWithRetry(WIKI_URL, { responseType: 'text', timeoutMs: 30000 });

  const [countries] = await pool.query(
    `SELECT iso_alpha3 AS code, name, official_name FROM countries WHERE iso_alpha3 IS NOT NULL AND iso_alpha3 != ''`
  );
  const byName = new Map();
  for (const c of countries) {
    if (c.name) byName.set(c.name.toLowerCase(), c.code);
    if (c.official_name) byName.set(c.official_name.toLowerCase(), c.code);
  }

  const [profiles] = await pool.query(`SELECT country_code, head_of_state FROM country_profiles`);
  const currentHeadMap = new Map(profiles.map((p) => [p.country_code, p.head_of_state || '']));

  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  const cellRegex = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;

  let queued = 0;
  let checked = 0;
  let match;

  while ((match = rowRegex.exec(html)) !== null) {
    const rowHtml = match[1];
    const cells = [];
    let cMatch;
    while ((cMatch = cellRegex.exec(rowHtml)) !== null) {
      cells.push(cMatch[1]);
    }
    if (cells.length < 2) continue;

    const countryName = stripHtml(cells[0]).toLowerCase();
    const code = byName.get(countryName);
    if (!code) continue;

    const newHead = extractLeaderName(cells[1]);
    if (!newHead) continue;

    checked += 1;
    const oldHead = (currentHeadMap.get(code) || '').trim();
    if (oldHead.toLowerCase() === newHead.toLowerCase()) continue;

    const [existing] = await pool.query(
      `SELECT id FROM pending_updates
       WHERE country_code = ? AND field_name = 'head_of_state' AND status = 'pending' AND new_value = ?
       LIMIT 1`,
      [code, newHead]
    );
    if (existing.length > 0) continue;

    await pool.query(
      `INSERT INTO pending_updates (country_code, field_name, old_value, new_value, source_url, status)
       VALUES (?, 'head_of_state', ?, ?, ?, 'pending')`,
      [code, oldHead || null, newHead, WIKI_URL]
    );
    queued += 1;
  }

  console.log(`[${WORKER_NAME}] Checked ${checked} countries, queued ${queued} pending head_of_state updates.`);
  return { checked, queued };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  runLeaderScraper()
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
