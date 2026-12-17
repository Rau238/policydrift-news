-- Phase S5: Idempotent latest bilateral_relations seed (MFA / GDELT / UN Voting / ICJ)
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
  'bilateral_relations' AS section_key,
  JSON_OBJECT(
    'headline', CONCAT(c.name_en, ' — Bilateral Relations'),
    'summary', 'Bilateral relations covering top 5 border neighbours and major global powers (US, China, Russia, EU, India).',
    'as_of', CAST(CURRENT_DATE() AS CHAR),
    'relations', JSON_ARRAY(),
    'embassy_presence', NULL,
    'key_disputes', JSON_ARRAY(),
    'recent_visits', JSON_ARRAY(),
    'notes', 'Draft placeholder: awaiting MFA readouts, GDELT tone, UN voting alignment, and ICJ/ICC docket ingestion.',
    'caveats', 'Self-links (A->A) excluded; unattributed figures left null per SEED RULE.'
  ) AS payload,
  'Official MFA / GDELT / UN / ICJ' AS source_name,
  'https://www.un.org/' AS source_url,
  'reported' AS confidence,
  CURRENT_DATE() AS last_verified,
  'draft' AS status,
  CURRENT_DATE() AS source_published_at,
  'official' AS source_type,
  CURRENT_DATE() AS as_of,
  TRUE AS seeded,
  '040_seed_bilateral_relations_latest.sql' AS seed_file
FROM countries c
WHERE NOT EXISTS (
  SELECT 1
  FROM country_section_entries cse
  WHERE cse.country_code = c.code
    AND cse.section_key = 'bilateral_relations'
);
