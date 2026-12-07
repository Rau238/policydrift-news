/* eslint-disable no-console */
const path = require('path');
const { pathToFileURL } = require('url');

async function main() {
  const rootDir = path.resolve(__dirname, '..');
  const poolMod = await import(
    pathToFileURL(path.join(rootDir, 'apps/api/src/db/pool.js')).href
  );
  const fieldsMod = await import(
    pathToFileURL(
      path.join(rootDir, 'apps/api/src/modules/completeness/fieldDefinitions.js')
    ).href
  );
  const serviceMod = await import(
    pathToFileURL(
      path.join(rootDir, 'apps/api/src/modules/completeness/completeness.service.js')
    ).href
  );

  const { pool } = poolMod;
  const { COUNTRY_FIELDS } = fieldsMod;
  const { isEmptyValue } = serviceMod;

  try {
    const [allCountries] = await pool.query(
      'SELECT code, name_en FROM countries ORDER BY code ASC'
    );

    const results = [];
    const batchSize = 100;

    for (let i = 0; i < allCountries.length; i += batchSize) {
      const batch = allCountries.slice(i, i + batchSize);
      const codes = batch.map((c) => c.code);
      const placeholders = codes.map(() => '?').join(',');

      const [rows] = await pool.query(
        `SELECT c.code, c.name_en, c.name_local, c.region, c.subregion, c.flag_url,
                p.overview, p.capital, p.geography, p.head_of_state,
                p.head_of_government, p.political_system, p.political_parties,
                p.elections, p.international_relations, p.economy_gdp,
                p.military_expenditure, p.imports_exports, p.sanctions,
                p.historical_developments,
                (SELECT COUNT(*) FROM country_organizations o WHERE o.country_code = c.code) AS org_count,
                (SELECT COUNT(*) FROM country_historical_events e WHERE e.country_code = c.code) AS event_count
         FROM countries c
         LEFT JOIN country_profiles p ON p.country_code = c.code
         WHERE c.code IN (${placeholders})
         GROUP BY c.code`,
        codes
      );

      for (const row of rows) {
        const collectionCounts = {
          country_organizations: Number(row.org_count || 0),
          country_historical_events: Number(row.event_count || 0),
        };

        const fieldChecks = COUNTRY_FIELDS.map((def) => {
          const filled = def.collection
            ? collectionCounts[def.table] > 0
            : !isEmptyValue(row[def.column], def.json);
          return {
            field: def.column,
            label: def.label,
            filled,
          };
        });

        const filledCount = fieldChecks.filter((f) => f.filled).length;
        const total = fieldChecks.length;
        const score = Math.round((filledCount / total) * 100);
        const isComplete = filledCount === total;
        const missingFields = fieldChecks
          .filter((f) => !f.filled)
          .map((f) => f.label);

        await pool.query(
          `INSERT INTO country_profiles (country_code, data_completeness)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE data_completeness = VALUES(data_completeness)`,
          [row.code, score]
        );

        results.push({
          code: row.code,
          name_en: row.name_en,
          score,
          filledCount,
          total,
          isComplete,
          missingFields,
        });
      }
    }

    const distribution = {
      100: 0,
      '80-99': 0,
      '40-79': 0,
      '0-39': 0,
    };

    for (const r of results) {
      if (r.score === 100) distribution[100] += 1;
      else if (r.score >= 80) distribution['80-99'] += 1;
      else if (r.score >= 40) distribution['40-79'] += 1;
      else distribution['0-39'] += 1;
    }

    const sortedAsc = [...results].sort(
      (a, b) => a.score - b.score || a.code.localeCompare(b.code)
    );
    const sortedDesc = [...results].sort(
      (a, b) => b.score - a.score || a.code.localeCompare(b.code)
    );

    const invalid100 = results.filter(
      (r) => r.score === 100 && r.missingFields.length > 0
    );

    console.log('# Country Completeness Backfill Report\n');
    console.log(`- Total countries processed: **${results.length}**`);
    console.log(`- Distribution: \`${JSON.stringify(distribution)}\`\n`);

    console.log('## Top 10 Least Complete Countries\n');
    for (const r of sortedAsc.slice(0, 10)) {
      console.log(
        `- **${r.code}** (${r.name_en}): **${r.score}%** (${r.filledCount}/${r.total}) — Missing: ${r.missingFields.join(', ') || 'None'}`
      );
    }

    console.log('\n## Top 10 Most Complete Countries\n');
    for (const r of sortedDesc.slice(0, 10)) {
      console.log(
        `- **${r.code}** (${r.name_en}): **${r.score}%** (${r.filledCount}/${r.total}) — Missing: ${r.missingFields.join(', ') || 'None'}`
      );
    }

    console.log('\n## Spot Checks (AFG, USA, CHN, IND)\n');
    for (const code of ['AFG', 'USA', 'CHN', 'IND']) {
      const r = results.find((item) => item.code === code);
      if (r) {
        console.log(
          `- **${r.code}** (${r.name_en}): **${r.score}%** (${r.filledCount}/${r.total}) — Missing: ${r.missingFields.join(', ') || 'None'}`
        );
      } else {
        console.log(`- **${code}**: Not found in countries table`);
      }
    }

    console.log(
      `\n## Invariant Check (score === 100 => 0 missing fields)\n\n- Violations: **${invalid100.length}**`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
