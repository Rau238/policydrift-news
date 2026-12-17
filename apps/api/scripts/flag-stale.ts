/**
 * Phase S6: Idempotent staleness flagging job.
 * Marks published entries whose age exceeds their section cadence with payload.stale_flag = true
 * and logs to audit_logs. Does NOT auto-unpublish.
 *
 * Recommended cron (daily at 03:00 local):
 *   0 3 * * * cd /app/apps/api && npx tsx scripts/flag-stale.ts >> /var/log/flag-stale.log 2>&1
 */

import mysql from 'mysql2/promise';

const REFRESH_CADENCE_DAYS: Record<string, number> = {
  demographics: 365,
  geography: 730,
  health: 180,
  energy: 365,
  infrastructure: 730,
  finance: 180,
  governance_rights: 365,
  cyber_tech: 180,
  soft_power: 365,
  disinfo: 90,
  risk_outlook: 30,
  bilateral_relations: 180,
  calendar: 30,
};

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'policydrift_news',
  });

  try {
    const [rows] = await conn.query<mysql.RowDataPacket[]>(
      `SELECT id, country_code, section_key, as_of, last_verified, payload
       FROM country_section_entries
       WHERE status = 'published'`
    );

    const now = Date.now();
    let flaggedCount = 0;

    for (const row of rows) {
      const refDate = row.as_of || row.last_verified;
      if (!refDate) continue;
      const ageDays = Math.floor((now - new Date(refDate).getTime()) / (1000 * 60 * 60 * 24));
      const cadence = REFRESH_CADENCE_DAYS[row.section_key] ?? 365;
      if (ageDays <= cadence) continue;

      const payload = typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload || {};
      if (payload.stale_flag === true) continue; // Idempotent: already flagged

      payload.stale_flag = true;
      await conn.query(
        `UPDATE country_section_entries SET payload = ? WHERE id = ?`,
        [JSON.stringify(payload), row.id]
      );

      await conn.query(
        `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, diff)
         VALUES ('system:flag-stale', 'flag_stale', 'country_section_entry', ?, ?)`,
        [row.id, JSON.stringify({ ageDays, cadence, section_key: row.section_key, country_code: row.country_code })]
      );
      flaggedCount++;
    }

    console.log(`[flag-stale] Checked ${rows.length} published entries, flagged ${flaggedCount} newly stale.`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('[flag-stale] Error:', err);
  process.exit(1);
});
