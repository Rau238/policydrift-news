-- Phase S2: Idempotent latest health seed (WHO IHR / GHS Index / WHO-UNICEF WUENIC / WHO DON)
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
  'health' AS section_key,
  JSON_OBJECT(
    'headline', CONCAT(c.name_en, ' — Health & Pandemic Preparedness'),
    'summary', 'Latest attributable health system capacity, WHO IHR score, GHS Index, WUENIC vaccination coverage, and active outbreaks (last 90 days).',
    'as_of', '2024-01-01',
    'ihr_score', NULL,
    'ghs_index', NULL,
    'vaccination_coverage', NULL,
    'active_outbreaks', JSON_ARRAY(),
    'vaccine_diplomacy', NULL,
    'notes', 'Draft placeholder: awaiting WHO IHR, GHS Index, WUENIC, and WHO Disease Outbreak News (<=90d) ingestion.',
    'caveats', 'Unattributed figures left null per SEED RULE.'
  ) AS payload,
  'WHO / GHS Index / UNICEF WUENIC' AS source_name,
  'https://data.who.int/' AS source_url,
  'reported' AS confidence,
  CURRENT_DATE() AS last_verified,
  'draft' AS status,
  '2024-07-01' AS source_published_at,
  'official' AS source_type,
  '2024-01-01' AS as_of,
  TRUE AS seeded,
  '031_seed_health_latest.sql' AS seed_file
FROM countries c
WHERE NOT EXISTS (
  SELECT 1
  FROM country_section_entries cse
  WHERE cse.country_code = c.code
    AND cse.section_key = 'health'
);
