import fs from 'fs';
import { pool } from '../apps/api/src/db/pool.js';
import { tagCountries } from '../apps/api/src/lib/countryTagger.js';

function parseTags(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    const t = val.trim();
    if (!t) return [];
    try {
      const parsed = JSON.parse(t);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return t.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function canonicalPair(a, b) {
  return [a, b].sort().join('-');
}

const [[{ totalNews }]] = await pool.query('SELECT COUNT(*) AS totalNews FROM posts');

// Step 1: country_tags coverage (last 90 days)
const [[{ beforeUntagged }]] = await pool.query(
  `SELECT COUNT(*) AS beforeUntagged FROM posts WHERE country_tags IS NULL OR country_tags = '' OR country_tags = '[]'`
);

const [untaggedRecent] = await pool.query(
  `SELECT id, title FROM posts
   WHERE (country_tags IS NULL OR country_tags = '' OR country_tags = '[]')
     AND created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)`
);

let step1Updated = 0;
for (const row of untaggedRecent) {
  const tags = tagCountries(row.title || '', '');
  if (tags.length > 0) {
    await pool.query('UPDATE posts SET country_tags = ? WHERE id = ?', [JSON.stringify(tags), row.id]);
    step1Updated++;
  }
}

const [[{ afterUntagged }]] = await pool.query(
  `SELECT COUNT(*) AS afterUntagged FROM posts WHERE country_tags IS NULL OR country_tags = '' OR country_tags = '[]'`
);

// Step 3: Orphan country_tags
const [countryRows] = await pool.query('SELECT code FROM countries');
const validCodes = new Set(countryRows.map((c) => c.code));

const [allPosts] = await pool.query('SELECT id, country_tags FROM posts');
let orphanCountryCount = 0;

for (const row of allPosts) {
  const cTags = parseTags(row.country_tags);
  const cleaned = cTags.filter((c) => validCodes.has(c));
  if (cleaned.length !== cTags.length) {
    orphanCountryCount += cTags.length - cleaned.length;
    await pool.query('UPDATE posts SET country_tags = ? WHERE id = ?', [
      JSON.stringify(cleaned),
      row.id,
    ]);
  }
}

// Step 2 & 4: Pairwise relationship tags & orphan relationship pairs
const [relRows] = await pool.query('SELECT country_a, country_b FROM country_relationships');
const validPairs = new Set(relRows.map((r) => canonicalPair(r.country_a, r.country_b)));
const orphanPairs = new Map();

const [finalPosts] = await pool.query('SELECT country_tags FROM posts');
let withCountry = 0;
let withRel = 0;
const countryCounts = new Map();
const relCounts = new Map();

for (const row of finalPosts) {
  const cTags = parseTags(row.country_tags);
  if (cTags.length >= 1) {
    withCountry++;
    for (const c of cTags) countryCounts.set(c, (countryCounts.get(c) || 0) + 1);
  }
  if (cTags.length >= 2) {
    withRel++;
    const seen = new Set();
    for (let i = 0; i < cTags.length; i++) {
      for (let j = i + 1; j < cTags.length; j++) {
        const canon = canonicalPair(cTags[i], cTags[j]);
        if (seen.has(canon)) continue;
        seen.add(canon);
        relCounts.set(canon, (relCounts.get(canon) || 0) + 1);
        if (!validPairs.has(canon)) {
          orphanPairs.set(canon, (orphanPairs.get(canon) || 0) + 1);
        }
      }
    }
  }
}

fs.mkdirSync('reports', { recursive: true });
const orphanMd = [
  '# Orphan Relationship Tags',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  `Total unique orphan pairs: ${orphanPairs.size}`,
  '',
  ...[...orphanPairs.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([pair, cnt]) => `- **${pair}**: ${cnt} news item(s)`),
].join('\n');
fs.writeFileSync('reports/orphan_relationship_tags.md', orphanMd, 'utf8');

const pctCountry = totalNews > 0 ? ((withCountry / totalNews) * 100).toFixed(1) : '0.0';
const pctRel = totalNews > 0 ? ((withRel / totalNews) * 100).toFixed(1) : '0.0';

const topCountries = [...countryCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
const topRels = [...relCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

const reportMd = [
  '# News Tagging Verification Report',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '## Coverage Summary',
  `- Total news items (posts): ${totalNews}`,
  `- Step 1 (country_tags untagged before -> after): ${beforeUntagged} -> ${afterUntagged} (updated ${step1Updated})`,
  `- Step 3 (orphan country codes removed): ${orphanCountryCount}`,
  `- Step 4 (orphan relationship pairs logged): ${orphanPairs.size}`,
  `- **% news tagged with >=1 country**: ${pctCountry}% (${withCountry}/${totalNews})`,
  `- **% news tagged with >=1 relationship (>=2 countries)**: ${pctRel}% (${withRel}/${totalNews})`,
  '',
  '## Top 10 Most-Tagged Countries',
  ...topCountries.map(([c, cnt], i) => `${i + 1}. **${c}**: ${cnt}`),
  '',
  '## Top 10 Most-Tagged Relationships',
  ...topRels.map(([r, cnt], i) => `${i + 1}. **${r}**: ${cnt}`),
].join('\n');

fs.writeFileSync('reports/news_tagging.md', reportMd, 'utf8');
console.log(`Country coverage: ${pctCountry}% | Relationship coverage: ${pctRel}% | Orphan countries removed: ${orphanCountryCount} | Orphan pairs logged: ${orphanPairs.size}`);
process.exit(0);
