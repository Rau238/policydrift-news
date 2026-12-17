-- Phase S5: Idempotent latest risk_outlook seed (FCDO / US State Dept / S&P / Moody's / Fitch / ACLED / IFES)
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
  'risk_outlook' AS section_key,
  JSON_OBJECT(
    'headline', CONCAT(c.name_en, ' — Risk & Strategic Outlook'),
    'summary', 'Forward-looking risk assessment covering travel advisories (FCDO/US State), sovereign ratings, conflict escalation (ACLED 90d), and election calendar (IFES).',
    'assessment_date', CAST(CURRENT_DATE() AS CHAR),
    'as_of', CAST(CURRENT_DATE() AS CHAR),
    'travel_advisory_level', NULL,
    'sovereign_rating', NULL,
    'political_risk_score', NULL,
    'conflict_escalation_score', NULL,
    'next_election_date', NULL,
    'scenarios', JSON_OBJECT('base', NULL, 'bull', NULL, 'bear', NULL),
    'analyst', 'seed-runner',
    'notes', 'Draft placeholder: awaiting live FCDO/US State, rating agency, ACLED 90d, and IFES ElectionGuide ingestion.',
    'caveats', 'Unattributed or unlicensed fields (e.g. ICRG) left null per SEED RULE.'
  ) AS payload,
  'FCDO / US State Dept / S&P / Moody\'s / Fitch / ACLED / IFES' AS source_name,
  'https://www.gov.uk/foreign-travel-advice' AS source_url,
  'estimated' AS confidence,
  CURRENT_DATE() AS last_verified,
  'draft' AS status,
  CURRENT_DATE() AS source_published_at,
  'official' AS source_type,
  CURRENT_DATE() AS as_of,
  TRUE AS seeded,
  '039_seed_risk_outlook_latest.sql' AS seed_file
FROM countries c
WHERE NOT EXISTS (
  SELECT 1
  FROM country_section_entries cse
  WHERE cse.country_code = c.code
    AND cse.section_key = 'risk_outlook'
);
