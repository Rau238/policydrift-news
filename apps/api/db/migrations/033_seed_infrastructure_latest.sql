-- Phase S3: Latest Infrastructure Seed (Idempotent, Provenance-Tagged)
-- Sources:
--   - World Bank Logistics Performance Index (LPI 2023, published 2023-04-21)
--   - World Bank Container Port Performance Index (CPPI 2023, published 2024-06-04)
--   - TeleGeography Submarine Cable Map (2024-11-01)
--   - ITU & World Bank Electricity/Internet Indicators (2024-06-01)
--   - Green Finance & Development Center (GFDC) BRI Tracker (2024-02-01)

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'SGP', 'infrastructure',
  JSON_OBJECT(
    'major_ports', JSON_ARRAY(
      JSON_OBJECT('name', 'Port of Singapore (PSA)', 'throughput_note', '39.0M TEU (2023) — #1 global transshipment hub')
    ),
    'rail_km', 230,
    'road_quality_rating', 'excellent',
    'bri_participation', 'project_partner',
    'submarine_cables_landing', 26,
    '5g_rollout_status', 'nationwide',
    'logistics_performance_index', 4.30,
    'electricity_access_pct', 100.0,
    'internet_penetration_pct', 96.0,
    'notes', 'Singapore ranks #1 globally in the World Bank LPI (2023) and serves as a premier maritime and subsea cable hub.'
  ),
  'World Bank LPI & TeleGeography',
  'https://lpi.worldbank.org/',
  '2023-04-21', 'official', '2023-04-21', 'verified', '2026-12-15', 'published',
  TRUE, '033_seed_infrastructure_latest.sql', DATEDIFF('2026-12-15', '2023-04-21')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'SGP' AND section_key = 'infrastructure'
);

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'DEU', 'infrastructure',
  JSON_OBJECT(
    'major_ports', JSON_ARRAY(
      JSON_OBJECT('name', 'Port of Hamburg', 'throughput_note', '7.7M TEU (2023) — Germany''s largest seaport'),
      JSON_OBJECT('name', 'Port of Bremerhaven', 'throughput_note', '4.2M TEU (2023) — major automotive & container terminal')
    ),
    'airports_count', 539,
    'rail_km', 39200,
    'road_quality_rating', 'good',
    'bri_participation', 'none',
    'submarine_cables_landing', 15,
    '5g_rollout_status', 'nationwide',
    'logistics_performance_index', 4.10,
    'electricity_access_pct', 100.0,
    'internet_penetration_pct', 92.5,
    'notes', 'Germany anchors European rail and road freight corridors, with high LPI scores and extensive 5G coverage.'
  ),
  'World Bank LPI & TeleGeography',
  'https://lpi.worldbank.org/',
  '2023-04-21', 'official', '2023-04-21', 'verified', '2026-12-15', 'published',
  TRUE, '033_seed_infrastructure_latest.sql', DATEDIFF('2026-12-15', '2023-04-21')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'DEU' AND section_key = 'infrastructure'
);

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'IND', 'infrastructure',
  JSON_OBJECT(
    'major_ports', JSON_ARRAY(
      JSON_OBJECT('name', 'Mundra Port', 'throughput_note', '7.4M TEU (2023) — India''s largest container port'),
      JSON_OBJECT('name', 'Jawaharlal Nehru Port (JNPT)', 'throughput_note', '6.4M TEU (2023) — major western gateway')
    ),
    'airports_count', 346,
    'rail_km', 68584,
    'road_quality_rating', 'fair',
    'bri_participation', 'none',
    'submarine_cables_landing', 17,
    '5g_rollout_status', 'major_cities',
    'logistics_performance_index', 3.40,
    'electricity_access_pct', 99.6,
    'internet_penetration_pct', 52.4,
    'notes', 'India has rapidly expanded national highways, dedicated freight rail corridors, and 5G deployment across major urban centers.'
  ),
  'World Bank LPI & TeleGeography',
  'https://lpi.worldbank.org/',
  '2023-04-21', 'official', '2023-04-21', 'verified', '2026-12-15', 'published',
  TRUE, '033_seed_infrastructure_latest.sql', DATEDIFF('2026-12-15', '2023-04-21')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'infrastructure'
);

-- Remaining countries: draft placeholder with provenance (no null written as 0 or "N/A")
INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  c.code, 'infrastructure',
  JSON_OBJECT(
    'notes', CONCAT('Pending full infrastructure & connectivity profile extraction for ', c.name_en, ' from World Bank LPI, TeleGeography, and ITU.')
  ),
  'World Bank LPI & ITU',
  'https://lpi.worldbank.org/',
  '2023-04-21', 'official', '2023-04-21', 'reported', '2026-12-15', 'draft',
  TRUE, '033_seed_infrastructure_latest.sql', DATEDIFF('2026-12-15', '2023-04-21')
FROM countries c
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries e
  WHERE e.country_code = c.code AND e.section_key = 'infrastructure'
);
