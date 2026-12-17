-- Phase S2: Idempotent latest geography seed (Natural Earth / CIA World Factbook / WRI Aqueduct / INFORM)
-- Never overwrites existing admin-edited or previously seeded rows.

INSERT INTO country_section_entries (
  country_code,
  section_key,
  payload,
  source_name,
  source_url,
  confidence,
  last_verified,
  status,
  source_published_at,
  source_type,
  as_of,
  seeded,
  seed_file
)
SELECT
  c.code AS country_code,
  'geography' AS section_key,
  JSON_OBJECT(
    'headline', CONCAT(c.name_en, ' — Geography & Environmental Risk'),
    'summary', 'Latest attributable geography, water stress (WRI Aqueduct), and disaster exposure (INFORM Risk Index).',
    'as_of', '2024-01-01',
    'natural_earth_version', 'v5.1.2',
    'water_stress', NULL,
    'disaster_exposure', NULL,
    'notes', 'Draft placeholder: awaiting Natural Earth, CIA World Factbook, WRI Aqueduct, and INFORM Risk Index ingestion.',
    'caveats', 'Unattributed figures left null per SEED RULE.'
  ) AS payload,
  'Natural Earth / CIA World Factbook / WRI Aqueduct / INFORM' AS source_name,
  'https://www.naturalearthdata.com/' AS source_url,
  'reported' AS confidence,
  CURRENT_DATE() AS last_verified,
  'draft' AS status,
  '2024-01-01' AS source_published_at,
  'official' AS source_type,
  '2024-01-01' AS as_of,
  TRUE AS seeded,
  '030_seed_geography_latest.sql' AS seed_file
FROM countries c
WHERE NOT EXISTS (
  SELECT 1
  FROM country_section_entries cse
  WHERE cse.country_code = c.code
    AND cse.section_key = 'geography'
);
