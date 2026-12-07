import { pool } from '../db/pool.js';

const WORKER_NAME = 'security-sync';

async function runSecuritySync() {
  const apiKey = process.env.ACLED_API_KEY;
  const email = process.env.ACLED_EMAIL;

  if (!apiKey || !email) {
    console.warn(`[${WORKER_NAME}] ACLED_API_KEY or ACLED_EMAIL not set; skipping ACLED sync (manual entry remains available).`);
    process.exit(0);
  }

  console.log(`[${WORKER_NAME}] Starting ACLED security events sync for last 7 days...`);
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 7);
  const fmt = (d) => d.toISOString().slice(0, 10);

  const url = `https://api.acleddata.com/acled/read?key=${encodeURIComponent(apiKey)}&email=${encodeURIComponent(email)}&event_date=${fmt(start)}|${fmt(end)}&event_date_where=BETWEEN&limit=500`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`ACLED API error: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  const rows = Array.isArray(data?.data) ? data.data : [];

  let inserted = 0;
  for (const ev of rows) {
    const fatalities = Number(ev.fatalities || 0);
    const eventType = String(ev.event_type || '');
    const isSignificant =
      fatalities > 0 ||
      eventType.toLowerCase().includes('battle') ||
      eventType.toLowerCase().includes('explosion');

    if (!isSignificant) continue;

    const eventDate = String(ev.event_date || '').slice(0, 10);
    const countryCode = ev.iso3 ? String(ev.iso3).toUpperCase().slice(0, 3) : null;
    const region = ev.region ? String(ev.region).slice(0, 100) : null;
    const actor1 = ev.actor1 ? String(ev.actor1).slice(0, 200) : null;
    const actor2 = ev.actor2 ? String(ev.actor2).slice(0, 200) : null;
    const description = ev.notes ? String(ev.notes) : null;
    const sourceUrl = ev.source ? String(ev.source).slice(0, 500) : null;

    const [dup] = await pool.query(
      `SELECT id FROM security_events
       WHERE source = 'acled'
         AND event_date = ?
         AND COALESCE(country_code, '') = COALESCE(?, '')
         AND COALESCE(event_type, '') = COALESCE(?, '')
         AND COALESCE(actor1, '') = COALESCE(?, '')
         AND COALESCE(actor2, '') = COALESCE(?, '')
       LIMIT 1`,
      [eventDate, countryCode, eventType, actor1, actor2]
    );
    if (dup.length > 0) continue;

    await pool.query(
      `INSERT INTO security_events
         (source, event_date, country_code, region, event_type, actor1, actor2, fatalities, description, source_url)
       VALUES ('acled', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [eventDate, countryCode, region, eventType, actor1, actor2, fatalities, description, sourceUrl]
    );
    inserted++;
  }

  console.log(`[${WORKER_NAME}] Synced ${inserted} new significant security events.`);
  process.exit(0);
}

runSecuritySync().catch((err) => {
  console.error(`[${WORKER_NAME}] Fatal error:`, err);
  process.exit(1);
});
