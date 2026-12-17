-- Migration 038: Seed disinfo latest attributable reports (idempotent)
INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'disinfo',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:038_seed_disinfo_latest.sql',
    'source_type', 'official',
    'source_published_at', '2025-05-01',
    'as_of', '2025-05-01',
    'data_age_days', DATEDIFF('2026-12-15', '2025-05-01'),
    'campaign', 'Cross-border & AI-synthetic information operations',
    'narrative', 'Monitored via PIB Fact Check and platform transparency reports covering coordinated inauthentic behavior and synthetic media.'
  ),
  1,
  'Press Information Bureau (PIB) Fact Check',
  'https://factcheck.pib.gov.in/',
  'verified',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'disinfo'
);

INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'USA', 'disinfo',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:038_seed_disinfo_latest.sql',
    'source_type', 'ngo',
    'source_published_at', '2025-03-01',
    'as_of', '2025-03-01',
    'data_age_days', DATEDIFF('2026-12-15', '2025-03-01'),
    'campaign', 'Foreign coordinated inauthentic behavior takedowns',
    'narrative', 'Meta Adversarial Threat Reports and DFRLab documented coordinated inauthentic behavior takedowns targeting US audiences.'
  ),
  1,
  'Meta Adversarial Threat Report / DFRLab',
  'https://transparency.meta.com/metasecurity/threat-reporting',
  'reported',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'USA' AND section_key = 'disinfo'
);
