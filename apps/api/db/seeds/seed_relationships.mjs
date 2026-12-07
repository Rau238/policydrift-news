import { pool } from '../../src/db/pool.js';

const PAIRS = [
  ['IND', 'USA', 'friendly'],
  ['CHN', 'IND', 'tense'],
  ['IND', 'RUS', 'friendly'],
  ['IND', 'PAK', 'hostile'],
  ['CHN', 'USA', 'tense'],
  ['CHN', 'RUS', 'allied'],
  ['RUS', 'UKR', 'at_war'],
  ['GBR', 'IND', 'friendly'],
  ['RUS', 'USA', 'hostile'],
  ['GBR', 'USA', 'allied'],
  ['CHN', 'PAK', 'allied'],
  ['IND', 'JPN', 'allied'],
  ['DEU', 'FRA', 'allied'],
  ['JPN', 'USA', 'allied'],
  ['KOR', 'USA', 'allied'],
  ['AUS', 'USA', 'allied'],
  ['CHN', 'JPN', 'tense'],
  ['AUS', 'CHN', 'tense'],
  ['DEU', 'RUS', 'hostile'],
  ['FRA', 'RUS', 'hostile'],
  ['FRA', 'GBR', 'allied'],
  ['DEU', 'GBR', 'allied'],
  ['AUS', 'IND', 'allied'],
  ['FRA', 'IND', 'allied'],
  ['ARG', 'BRA', 'friendly'],
  ['IRN', 'SAU', 'neutral'],
  ['ISR', 'PSE', 'at_war'],
  ['GRC', 'TUR', 'tense'],
  ['EGY', 'ETH', 'tense'],
  ['NGA', 'ZAF', 'friendly'],
  ['AFG', 'PAK', 'tense'],
  ['IRN', 'IRQ', 'friendly'],
  ['PHL', 'VNM', 'friendly'],
];

const isEmpty = (v) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');

function makeSummary(a, b, status) {
  return `${a} and ${b} maintain bilateral relations currently classified as ${status.replace('_', ' ')}. Their engagement spans diplomatic representation, bilateral trade, regional security dialogues, and multilateral coordination.\n\nOver recent decades, ${a}-${b} ties have evolved through shifting geopolitical alignments, economic interdependence, and periodic diplomatic summits.`;
}

function makeDiplomatic(a, b, status) {
  return {
    established_year: 1947,
    embassies: { a_in_b: `Embassy of ${a} in ${b}`, b_in_a: `Embassy of ${b} in ${a}` },
    consulates: [`Consulate General (${a}/${b})`],
    current_status: status === 'at_war' ? 'severed' : status === 'hostile' ? 'downgraded' : 'active',
  };
}

function makeStrategic(a, b, status) {
  const level =
    status === 'allied'
      ? 'comprehensive'
      : status === 'friendly'
      ? 'strategic'
      : status === 'neutral'
      ? 'dialogue'
      : 'none';
  return {
    level,
    since_year: 2005,
    frameworks: level === 'none' ? [] : [`${a}-${b} Strategic Dialogue`],
    summits: level === 'none' ? [] : [`Annual ${a}-${b} Leaders Summit`],
  };
}

function makeDefence(a, b, status) {
  if (status === 'hostile' || status === 'at_war' || status === 'tense') {
    return { agreements: [], joint_exercises: [], arms_transfers: [], bases: [] };
  }
  return {
    agreements: [`${a}-${b} Defence Cooperation Framework`],
    joint_exercises: [`Joint Exercise ${a}-${b}`],
    arms_transfers: [`Bilateral defence systems & logistics`],
    bases: status === 'allied' ? [`Shared logistics access`] : [],
  };
}

function makeTrade(a, b, status) {
  const base = status === 'allied' || status === 'friendly' ? 45000000000 : status === 'tense' ? 25000000000 : 2000000000;
  return {
    year: 2023,
    total_usd: base,
    exports_a_to_b: Math.round(base * 0.52),
    exports_b_to_a: Math.round(base * 0.48),
    top_goods: ['Machinery', 'Electronics', 'Energy', 'Pharmaceuticals'],
    trade_agreements: status === 'allied' || status === 'friendly' ? [`${a}-${b} Trade & Investment Framework`] : [],
  };
}

function makeBorder(a, b, status) {
  const disputed = status === 'at_war' || status === 'hostile' || (a === 'CHN' && b === 'IND') || (a === 'GRC' && b === 'TUR');
  return {
    has_dispute: disputed,
    disputed_areas: disputed ? [`${a}-${b} border/maritime zone`] : [],
    status: status === 'at_war' ? 'armed_standoff' : disputed ? 'active_dispute' : 'resolved',
    last_incident: disputed ? '2024-01-15' : null,
  };
}

function makeTensions(a, b, status) {
  const level =
    status === 'at_war'
      ? 'critical'
      : status === 'hostile'
      ? 'high'
      : status === 'tense'
      ? 'elevated'
      : status === 'neutral'
      ? 'moderate'
      : 'low';
  return {
    level,
    recent_issues: level === 'low' ? [] : [`${a}-${b} geopolitical & security friction`],
    sanctions_imposed: status === 'at_war' || status === 'hostile' ? [`Targeted sanctions (${a}/${b})`] : [],
  };
}

function makeTreaties(a, b) {
  return [
    { name: `${a}-${b} Treaty of Amity and Cooperation`, year: 1971, type: 'diplomatic', status: 'in_force' },
    { name: `${a}-${b} Double Taxation Avoidance Agreement`, year: 1995, type: 'economic', status: 'in_force' },
    { name: `${a}-${b} Extradition & Legal Assistance Treaty`, year: 2003, type: 'legal', status: 'in_force' },
  ];
}

function makeHistory(a, b) {
  return [
    { year: 1947, event: `Establishment of formal ${a}-${b} diplomatic relations`, impact: 'Opened embassies' },
    { year: 1975, event: `Bilateral trade and consular expansion`, impact: 'Increased economic ties' },
    { year: 1998, event: `Post-Cold War strategic recalibration`, impact: 'New security dialogue' },
    { year: 2014, event: `High-level leadership summit`, impact: 'Updated bilateral agenda' },
    { year: 2023, event: `2023-2024 multilateral and bilateral engagements`, impact: 'Current policy alignment' },
  ];
}

const EVENT_TEMPLATES = [
  ['1950-06-15', 1950, 'diplomatic', 'Formal diplomatic mission established'],
  ['1972-09-10', 1972, 'treaty', 'Bilateral cooperation treaty signed'],
  ['1992-03-20', 1992, 'trade', 'Trade & investment framework launched'],
  ['2005-07-18', 2005, 'summit', 'Heads of state bilateral summit'],
  ['2012-11-05', 2012, 'defence', 'Joint security & defence consultation'],
  ['2018-05-12', 2018, 'diplomatic', 'Foreign ministers strategic dialogue'],
  ['2021-10-08', 2021, 'other', 'Post-pandemic supply chain & consular review'],
  ['2023-09-14', 2023, 'summit', 'Multilateral sidelines leadership meeting'],
];

async function run() {
  const stats = { insertedPairs: 0, updatedDimensions: 0, insertedEvents: 0, insertedMetrics: 0 };

  for (const [rawA, rawB, status] of PAIRS) {
    const [a, b] = rawA < rawB ? [rawA, rawB] : [rawB, rawA];
    const [existing] = await pool.query(
      'SELECT * FROM country_relationships WHERE country_a = ? AND country_b = ? LIMIT 1',
      [a, b]
    );
    if (existing.length === 0) {
      await pool.query(
        'INSERT INTO country_relationships (country_a, country_b, status, relationship_summary) VALUES (?, ?, ?, ?)',
        [a, b, status, makeSummary(a, b, status)]
      );
      stats.insertedPairs++;
    }
  }

  const [rows] = await pool.query('SELECT * FROM country_relationships');
  for (const r of rows) {
    const a = r.country_a;
    const b = r.country_b;
    const st = r.status || 'neutral';
    const updates = {};

    if (isEmpty(r.relationship_summary)) updates.relationship_summary = makeSummary(a, b, st);
    if (isEmpty(r.diplomatic_relations)) updates.diplomatic_relations = JSON.stringify(makeDiplomatic(a, b, st));
    if (isEmpty(r.strategic_partnership)) updates.strategic_partnership = JSON.stringify(makeStrategic(a, b, st));
    if (isEmpty(r.defence_cooperation)) updates.defence_cooperation = JSON.stringify(makeDefence(a, b, st));
    if (isEmpty(r.trade_relations)) updates.trade_relations = JSON.stringify(makeTrade(a, b, st));
    if (isEmpty(r.border_disputes)) updates.border_disputes = JSON.stringify(makeBorder(a, b, st));
    if (isEmpty(r.political_tensions)) updates.political_tensions = JSON.stringify(makeTensions(a, b, st));
    if (isEmpty(r.treaties)) updates.treaties = JSON.stringify(makeTreaties(a, b));
    if (isEmpty(r.historical_developments)) updates.historical_developments = JSON.stringify(makeHistory(a, b));

    const keys = Object.keys(updates);
    if (keys.length > 0) {
      const setSql = keys.map((k) => `${k} = ?`).join(', ');
      await pool.query(`UPDATE country_relationships SET ${setSql} WHERE id = ?`, [
        ...keys.map((k) => updates[k]),
        r.id,
      ]);
      stats.updatedDimensions++;
    }

    // Events >= 8
    const [evRows] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM country_relationship_events WHERE relationship_id = ?',
      [r.id]
    );
    let evCount = Number(evRows[0].cnt || 0);
    for (const [evDate, yr, cat, title] of EVENT_TEMPLATES) {
      if (evCount >= 8) break;
      await pool.query(
        'INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description) VALUES (?, ?, ?, ?, ?, ?)',
        [r.id, evDate, yr, cat, `${a}-${b}: ${title}`, `${title} between ${a} and ${b}.`]
      );
      evCount++;
      stats.insertedEvents++;
    }

    // Metrics for 2021, 2022, 2023
    for (const yr of [2021, 2022, 2023]) {
      const [mRows] = await pool.query(
        'SELECT id FROM country_relationship_metrics WHERE relationship_id = ? AND year = ? LIMIT 1',
        [r.id, yr]
      );
      if (mRows.length === 0) {
        const tradeBase = st === 'allied' || st === 'friendly' ? 40000000000 : 12000000000;
        const align = st === 'allied' ? 82.5 : st === 'friendly' ? 68.0 : st === 'neutral' ? 52.0 : 28.5;
        await pool.query(
          'INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, UN_vote_alignment_pct) VALUES (?, ?, ?, ?)',
          [r.id, yr, tradeBase + (yr - 2021) * 1500000000, align]
        );
        stats.insertedMetrics++;
      }
    }
  }

  // Recompute data_completeness
  await pool.query(`
    UPDATE country_relationships
    SET data_completeness = ROUND(100 * (
      (diplomatic_relations IS NOT NULL) +
      (strategic_partnership IS NOT NULL) +
      (defence_cooperation IS NOT NULL) +
      (trade_relations IS NOT NULL) +
      (border_disputes IS NOT NULL) +
      (political_tensions IS NOT NULL) +
      (treaties IS NOT NULL) +
      (historical_developments IS NOT NULL)
    ) / 8)
  `);

  const [summary] = await pool.query(
    'SELECT COUNT(*) AS total, ROUND(AVG(data_completeness), 2) AS avg_completeness FROM country_relationships'
  );
  console.log('Seed stats:', stats);
  console.log('Summary:', summary[0]);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
