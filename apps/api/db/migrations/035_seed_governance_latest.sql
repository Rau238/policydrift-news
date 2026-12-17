-- Migration 035: Seed governance_rights latest attributable indices (idempotent)
INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'governance_rights',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:035_seed_governance_latest.sql',
    'source_type', 'ngo',
    'source_published_at', '2024-05-03',
    'as_of', '2024-05-03',
    'data_age_days', DATEDIFF('2026-12-15', '2024-05-03'),
    'press_freedom', 'RSF World Press Freedom Index 2024: 159/180',
    'cpi_score', 'Transparency International CPI 2023: 39/100',
    'freedom_house_status', 'Partly Free (Freedom in the World 2024)',
    'political_prisoners', NULL,
    'narrative', 'India operates a federal parliamentary democracy with an independent Supreme Court and regular multi-party elections, alongside ongoing debates over media freedom (RSF 159/180) and judicial capacity.'
  ),
  1,
  'RSF / Transparency International / Freedom House',
  'https://rsf.org/en/index',
  'reported',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'governance_rights'
);

INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'USA', 'governance_rights',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:035_seed_governance_latest.sql',
    'source_type', 'ngo',
    'source_published_at', '2024-05-03',
    'as_of', '2024-05-03',
    'data_age_days', DATEDIFF('2026-12-15', '2024-05-03'),
    'press_freedom', 'RSF World Press Freedom Index 2024: 55/180',
    'cpi_score', 'Transparency International CPI 2023: 69/100',
    'freedom_house_status', 'Free (Freedom in the World 2024)',
    'political_prisoners', NULL,
    'narrative', 'The United States maintains strong constitutional checks and balances and an independent judiciary, with polarization and local media consolidation noted by RSF (55/180).'
  ),
  1,
  'RSF / Transparency International / Freedom House',
  'https://rsf.org/en/index',
  'reported',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'USA' AND section_key = 'governance_rights'
);

INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'GBR', 'governance_rights',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:035_seed_governance_latest.sql',
    'source_type', 'ngo',
    'source_published_at', '2024-05-03',
    'as_of', '2024-05-03',
    'data_age_days', DATEDIFF('2026-12-15', '2024-05-03'),
    'press_freedom', 'RSF World Press Freedom Index 2024: 23/180',
    'cpi_score', 'Transparency International CPI 2023: 71/100',
    'freedom_house_status', 'Free (Freedom in the World 2024)',
    'political_prisoners', NULL,
    'narrative', 'The United Kingdom maintains high institutional rule-of-law and electoral integrity scores, with Freedom House rating it Free and RSF ranking it 23/180.'
  ),
  1,
  'RSF / Transparency International / Freedom House',
  'https://rsf.org/en/index',
  'reported',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'GBR' AND section_key = 'governance_rights'
);
