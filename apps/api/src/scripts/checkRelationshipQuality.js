/**
 * Phase 6.6: Relationship Data Quality & Consistency Checker
 *
 * Checks:
 *  1. Any country in country_relationships missing from countries table.
 *  2. Any pair with timeline events but empty historical_developments.
 * Writes warnings to console + `data_quality_warnings` table.
 */

import { fileURLToPath } from 'node:url';
import { pool } from '../db/pool.js';

export async function runRelationshipConsistencyChecks() {
  const warnings = [];

  // 1. Missing countries check
  const [missingCountries] = await pool.query(`
    SELECT cr.country_a, cr.country_b
    FROM country_relationships cr
    LEFT JOIN countries ca ON ca.iso_alpha3 = cr.country_a
    LEFT JOIN countries cb ON cb.iso_alpha3 = cr.country_b
    WHERE ca.iso_alpha3 IS NULL OR cb.iso_alpha3 IS NULL
  `);

  for (const row of missingCountries) {
    warnings.push({
      entity_type: 'relationship',
      entity_id: `${row.country_a}-${row.country_b}`,
      message: `Country code missing from countries table for pair ${row.country_a}-${row.country_b}`,
    });
  }

  // 2. Timeline events present but empty historical_developments
  const [inconsistentHistory] = await pool.query(`
    SELECT cr.country_a, cr.country_b
    FROM country_relationships cr
    WHERE EXISTS (
      SELECT 1 FROM relationship_events re
      WHERE re.country_a = cr.country_a AND re.country_b = cr.country_b
    )
    AND (cr.historical_developments IS NULL OR JSON_LENGTH(cr.historical_developments) = 0)
  `);

  for (const row of inconsistentHistory) {
    warnings.push({
      entity_type: 'relationship',
      entity_id: `${row.country_a}-${row.country_b}`,
      message: `Pair ${row.country_a}-${row.country_b} has timeline events but empty historical_developments`,
    });
  }

  for (const w of warnings) {
    console.warn(`[data-quality] WARNING (${w.entity_type}:${w.entity_id}): ${w.message}`);
    await pool.query(
      `INSERT INTO data_quality_warnings (entity_type, entity_id, message) VALUES (?, ?, ?)`,
      [w.entity_type, w.entity_id, w.message]
    );
  }

  console.log(`[data-quality] Consistency check complete. ${warnings.length} warning(s) logged.`);
  return warnings;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  runRelationshipConsistencyChecks()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[data-quality] Fatal error:', err);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}
