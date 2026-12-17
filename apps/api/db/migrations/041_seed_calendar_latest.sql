-- Phase S5: Idempotent latest calendar seed (IFES / Official Summits / UN Treaty Collection / OFAC / MFA)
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
  'calendar' AS section_key,
  JSON_OBJECT(
    'headline', CONCAT(c.name_en, ' — Forward-Looking Calendar (Next 12 Months)'),
    'summary', 'Upcoming elections, international summits, treaty deadlines, sanctions review dates, and official MFA visits within the next 12 months.',
    'as_of', CAST(CURRENT_DATE() AS CHAR),
    'upcoming_events', JSON_ARRAY(),
    'notes', 'Draft placeholder: awaiting IFES ElectionGuide, summit, UN Treaty Collection, OFAC/EU/OFSI, and MFA announcement ingestion.',
    'caveats', 'Only future events within the next 12 months with source_url and source_published_at are permitted.'
  ) AS payload,
  'IFES ElectionGuide / UN Treaty Collection / OFAC / MFA' AS source_name,
  'https://www.electionguide.org/' AS source_url,
  'reported' AS confidence,
  CURRENT_DATE() AS last_verified,
  'draft' AS status,
  CURRENT_DATE() AS source_published_at,
  'official' AS source_type,
  CURRENT_DATE() AS as_of,
  TRUE AS seeded,
  '041_seed_calendar_latest.sql' AS seed_file
FROM countries c
WHERE NOT EXISTS (
  SELECT 1
  FROM country_section_entries cse
  WHERE cse.country_code = c.code
    AND cse.section_key = 'calendar'
);
