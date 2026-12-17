-- Migration 036: Seed cyber_tech latest attributable indices (idempotent)
INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'cyber_tech',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:036_seed_cyber_latest.sql',
    'source_type', 'ngo',
    'source_published_at', '2024-10-16',
    'as_of', '2024-10-16',
    'data_age_days', DATEDIFF('2026-12-15', '2024-10-16'),
    'internet_freedom', 'Freedom on the Net 2024: Partly Free (50/100)',
    'cyber_capability_tier', 'IISS Tier 2',
    'space_program_status', 'ISRO active orbital launch & lunar/solar exploration',
    'narrative', 'India operates CERT-In, NCIIPC, and ISRO, with expanding semiconductor and digital public infrastructure capabilities.'
  ),
  1,
  'Freedom House / IISS / ISRO',
  'https://freedomhouse.org/country/india/freedom-net/2024',
  'reported',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'cyber_tech'
);

INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'USA', 'cyber_tech',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:036_seed_cyber_latest.sql',
    'source_type', 'ngo',
    'source_published_at', '2024-10-16',
    'as_of', '2024-10-16',
    'data_age_days', DATEDIFF('2026-12-15', '2024-10-16'),
    'internet_freedom', 'Freedom on the Net 2024: Free (76/100)',
    'cyber_capability_tier', 'IISS Tier 1',
    'space_program_status', 'NASA & commercial orbital launch leadership',
    'narrative', 'The United States is rated IISS Tier 1 in cyber capability and Free in Freedom on the Net 2024.'
  ),
  1,
  'Freedom House / IISS',
  'https://freedomhouse.org/country/united-states/freedom-net/2024',
  'reported',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'USA' AND section_key = 'cyber_tech'
);
