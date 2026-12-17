-- Phase S2: Idempotent latest demographics seed (World Bank / CIA World Factbook / UNHCR)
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
  'demographics' AS section_key,
  JSON_OBJECT(
    'headline', CONCAT(c.name_en, ' — Demographics & Society'),
    'summary', 'Latest attributable demographic indicators from World Bank, CIA World Factbook, and UNHCR Global Trends.',
    'as_of', '2024-01-01',
    'population', NULL,
    'median_age', NULL,
    'urbanization_percent', NULL,
    'population_growth_percent', NULL,
    'life_expectancy_years', NULL,
    'literacy_rate_percent', NULL,
    'hdi', NULL,
    'poverty_rate_percent', NULL,
    'ethnic_composition', NULL,
    'religious_composition', NULL,
    'languages', NULL,
    'refugees_hosted', NULL,
    'internally_displaced_persons', NULL,
    'diaspora_size', NULL,
    'notes', 'Draft placeholder: awaiting live World Bank API, CIA World Factbook, and UNHCR Global Trends ingestion.',
    'caveats', 'Unattributed figures left null per SEED RULE.'
  ) AS payload,
  'World Bank / CIA World Factbook / UNHCR' AS source_name,
  'https://data.worldbank.org/' AS source_url,
  'reported' AS confidence,
  CURRENT_DATE() AS last_verified,
  'draft' AS status,
  '2024-07-01' AS source_published_at,
  'official' AS source_type,
  '2024-01-01' AS as_of,
  TRUE AS seeded,
  '029_seed_demographics_latest.sql' AS seed_file
FROM countries c
WHERE NOT EXISTS (
  SELECT 1
  FROM country_section_entries cse
  WHERE cse.country_code = c.code
    AND cse.section_key = 'demographics'
);
