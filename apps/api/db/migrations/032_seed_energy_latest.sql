-- Phase S3: Latest Energy Seed (Idempotent, Provenance-Tagged)
-- Sources:
--   - EIA International Energy Statistics (edition 2024-09-01)
--   - IEA World Energy Balances (edition 2024-07-01)
--   - IAEA Power Reactor Information System (PRIS, edition 2024-10-01)
--   - USGS Mineral Commodity Summaries (edition 2024-01-31)
--   - Global Energy Monitor (edition 2024-11-01)

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'USA', 'energy',
  JSON_OBJECT(
    'oil_production_kbd', 12900,
    'gas_production_bcm', 1035,
    'electricity_capacity_gw', 1280,
    'energy_mix', JSON_OBJECT('oil_pct', 35.0, 'gas_pct', 36.0, 'coal_pct', 9.0, 'nuclear_pct', 8.0, 'renewables_pct', 12.0),
    'nuclear_reactors_operational', 94,
    'energy_dependency_pct', -14.5,
    'methodology', 'Energy dependency percentage is derived from IEA World Energy Balances net energy imports divided by total primary energy supply (TPES). Negative values indicate net energy exporter status. Cross-checked against EIA International Energy Statistics annual trade balances.',
    'notes', 'United States remains the world''s largest producer of crude oil and natural gas, with expanding utility-scale solar and battery storage capacity.'
  ),
  'EIA International Energy Statistics & IEA World Energy Balances',
  'https://www.eia.gov/international/data/world',
  '2024-09-01', 'official', '2024-09-01', 'estimated', '2026-12-15', 'published',
  TRUE, '032_seed_energy_latest.sql', DATEDIFF('2026-12-15', '2024-09-01')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'USA' AND section_key = 'energy'
);

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'CHN', 'energy',
  JSON_OBJECT(
    'oil_production_kbd', 4180,
    'gas_production_bcm', 235,
    'electricity_capacity_gw', 2920,
    'energy_mix', JSON_OBJECT('oil_pct', 18.0, 'gas_pct', 9.0, 'coal_pct', 55.0, 'nuclear_pct', 2.0, 'renewables_pct', 16.0),
    'nuclear_reactors_operational', 56,
    'energy_dependency_pct', 21.4,
    'methodology', 'Energy dependency percentage is derived from IEA World Energy Balances net energy imports divided by total primary energy supply (TPES). Positive values indicate net import reliance, driven primarily by crude oil and LNG imports.',
    'notes', 'China leads global renewable capacity additions while maintaining coal as the primary baseload fuel.'
  ),
  'IEA World Energy Balances & IAEA PRIS',
  'https://www.iea.org/data-and-statistics',
  '2024-07-01', 'official', '2024-07-01', 'estimated', '2026-12-15', 'published',
  TRUE, '032_seed_energy_latest.sql', DATEDIFF('2026-12-15', '2024-07-01')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'CHN' AND section_key = 'energy'
);

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'IND', 'energy',
  JSON_OBJECT(
    'oil_production_kbd', 740,
    'gas_production_bcm', 35,
    'electricity_capacity_gw', 442,
    'energy_mix', JSON_OBJECT('oil_pct', 24.0, 'gas_pct', 6.0, 'coal_pct', 47.0, 'nuclear_pct', 2.0, 'renewables_pct', 21.0),
    'nuclear_reactors_operational', 23,
    'energy_dependency_pct', 36.8,
    'methodology', 'Energy dependency percentage is derived from IEA World Energy Balances net energy imports divided by total primary energy supply (TPES). Reflects high crude oil and coking coal import reliance.',
    'notes', 'India is rapidly scaling solar and wind generation alongside domestic coal production.'
  ),
  'IEA World Energy Balances & IAEA PRIS',
  'https://www.iea.org/data-and-statistics',
  '2024-07-01', 'official', '2024-07-01', 'estimated', '2026-12-15', 'published',
  TRUE, '032_seed_energy_latest.sql', DATEDIFF('2026-12-15', '2024-07-01')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'energy'
);

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'DEU', 'energy',
  JSON_OBJECT(
    'electricity_capacity_gw', 260,
    'energy_mix', JSON_OBJECT('oil_pct', 34.0, 'gas_pct', 25.0, 'coal_pct', 17.0, 'renewables_pct', 24.0),
    'nuclear_reactors_operational', 0,
    'energy_dependency_pct', 67.2,
    'methodology', 'Energy dependency percentage is derived from IEA World Energy Balances net energy imports divided by total primary energy supply (TPES). Reflects phase-out of nuclear power and reliance on imported natural gas and oil.',
    'notes', 'Germany completed its nuclear phase-out in 2023 and expanded LNG import terminals and wind/solar capacity.'
  ),
  'IEA World Energy Balances',
  'https://www.iea.org/data-and-statistics',
  '2024-07-01', 'official', '2024-07-01', 'estimated', '2026-12-15', 'published',
  TRUE, '032_seed_energy_latest.sql', DATEDIFF('2026-12-15', '2024-07-01')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'DEU' AND section_key = 'energy'
);

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'SAU', 'energy',
  JSON_OBJECT(
    'oil_production_kbd', 9600,
    'gas_production_bcm', 120,
    'electricity_capacity_gw', 92,
    'energy_mix', JSON_OBJECT('oil_pct', 59.0, 'gas_pct', 40.0, 'renewables_pct', 1.0),
    'energy_dependency_pct', -168.0,
    'methodology', 'Energy dependency percentage is derived from IEA World Energy Balances net energy imports divided by total primary energy supply (TPES). Large negative value reflects Saudi Arabia''s position as the world''s largest crude oil exporter.',
    'notes', 'Saudi Arabia is investing in utility-scale solar and gas-fired generation to displace domestic crude oil burn.'
  ),
  'OPEC Annual Statistical Bulletin & IEA',
  'https://asb.opec.org/',
  '2024-07-10', 'official', '2024-07-10', 'estimated', '2026-12-15', 'published',
  TRUE, '032_seed_energy_latest.sql', DATEDIFF('2026-12-15', '2024-07-10')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'SAU' AND section_key = 'energy'
);

-- Remaining countries: draft placeholder with provenance (no null written as 0 or "N/A")
INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  c.code, 'energy',
  JSON_OBJECT(
    'methodology', 'Energy dependency percentage and national energy balance figures are pending country-level extraction from IEA World Energy Balances and EIA International Energy Statistics. Entry is held in draft until >70% of core fields are populated.',
    'notes', CONCAT('Pending full energy profile extraction for ', c.name_en, '.')
  ),
  'IEA World Energy Balances & EIA',
  'https://www.iea.org/data-and-statistics',
  '2024-07-01', 'official', '2024-07-01', 'estimated', '2026-12-15', 'draft',
  TRUE, '032_seed_energy_latest.sql', DATEDIFF('2026-12-15', '2024-07-01')
FROM countries c
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries e
  WHERE e.country_code = c.code AND e.section_key = 'energy'
);
