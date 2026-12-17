-- Migration 037: Seed soft_power latest attributable indices (idempotent)
INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'soft_power',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:037_seed_soft_power_latest.sql',
    'source_type', 'ngo',
    'source_published_at', '2024-02-29',
    'as_of', '2024-02-29',
    'data_age_days', DATEDIFF('2026-12-15', '2024-02-29'),
    'global_soft_power_rank', 'Brand Finance Global Soft Power Index 2024: #29',
    'diplomatic_footprint', 'ICCR cultural centers, Yoga, Bollywood, DPI (UPI/Aadhaar), 35M+ diaspora',
    'narrative', 'India ranked #29 in the Brand Finance Global Soft Power Index 2024, supported by its diaspora, cultural exports, and Digital Public Infrastructure.'
  ),
  1,
  'Brand Finance / ICCR',
  'https://brandirectory.com/softpower/',
  'reported',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'soft_power'
);

INSERT INTO country_section_entries
  (country_code, section_key, payload, payload_schema_version, source_name, source_url, confidence, last_verified, status)
SELECT 'USA', 'soft_power',
  JSON_OBJECT(
    'seeded', true,
    'seeded_by', 'seed:037_seed_soft_power_latest.sql',
    'source_type', 'ngo',
    'source_published_at', '2024-02-29',
    'as_of', '2024-02-29',
    'data_age_days', DATEDIFF('2026-12-15', '2024-02-29'),
    'global_soft_power_rank', 'Brand Finance Global Soft Power Index 2024: #1',
    'diplomatic_footprint', 'Global higher education, media/entertainment, and Voice of America',
    'narrative', 'The United States ranked #1 in the Brand Finance Global Soft Power Index 2024.'
  ),
  1,
  'Brand Finance',
  'https://brandirectory.com/softpower/',
  'reported',
  '2026-12-15',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'USA' AND section_key = 'soft_power'
);
