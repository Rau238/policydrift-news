-- Idempotent seed for Energy & Critical Minerals (section_key = 'energy')
-- Sources: U.S. Energy Information Administration (EIA) + USGS Mineral Commodity Summaries

INSERT INTO country_section_entries
  (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT
  'IND',
  'energy',
  JSON_OBJECT(
    'energy_mix', JSON_OBJECT('oil_pct', 23, 'gas_pct', 6, 'coal_pct', 55, 'nuclear_pct', 2, 'renewables_pct', 14),
    'oil_reserves', '4.6 billion barrels',
    'gas_reserves', '1.38 trillion cubic meters',
    'oil_production', '600,000 bbl/day',
    'gas_production', '34.4 billion cubic meters/year',
    'electricity_capacity_gw', 442,
    'nuclear_plants', 23,
    'critical_minerals', JSON_ARRAY(
      JSON_OBJECT('mineral', 'Iron Ore', 'role', 'producer'),
      JSON_OBJECT('mineral', 'Mica', 'role', 'producer'),
      JSON_OBJECT('mineral', 'Lithium', 'role', 'reserve'),
      JSON_OBJECT('mineral', 'Rare Earth Elements', 'role', 'processor')
    ),
    'pipeline_infrastructure', 'India operates an expanding national natural gas grid exceeding 24,000 km alongside crude and product trunk pipelines linking western import terminals in Gujarat and Maharashtra to inland refineries and northern industrial corridors, though eastern and northeastern connectivity remains under expansion.',
    'energy_dependency_pct', 85,
    'grid_reliability_note', 'India has achieved near-universal household electrification and operates a unified national synchronous grid, yet peak summer demand surges and coal logistics bottlenecks periodically strain regional distribution utilities and require spinning reserve management.',
    'notes', 'India is the world''s third-largest energy consumer, balancing coal-fired baseload generation with an aggressive 500 GW non-fossil fuel capacity target by 2030. Strategic petroleum reserves and Critical Mineral Mission auctions aim to reduce import exposure.'
  ),
  'EIA & USGS Mineral Commodity Summaries',
  'https://www.eia.gov/international/overview/world',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'energy'
);

INSERT INTO country_section_entries
  (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT
  'DEU',
  'energy',
  JSON_OBJECT(
    'energy_mix', JSON_OBJECT('oil_pct', 34, 'gas_pct', 24, 'coal_pct', 18, 'nuclear_pct', 0, 'renewables_pct', 24),
    'oil_reserves', '115 million barrels',
    'gas_reserves', '22 billion cubic meters',
    'oil_production', '33,000 bbl/day',
    'gas_production', '4.5 billion cubic meters/year',
    'electricity_capacity_gw', 260,
    'nuclear_plants', 0,
    'critical_minerals', JSON_ARRAY(
      JSON_OBJECT('mineral', 'Lithium (Geothermal)', 'role', 'reserve'),
      JSON_OBJECT('mineral', 'Potash', 'role', 'producer')
    ),
    'pipeline_infrastructure', 'Following the 2022 halt of Russian pipeline gas, Germany rapidly commissioned floating LNG regasification terminals at Wilhelmshaven, Brunsbuttel, and Lubmin, integrating them into its dense European gas transmission network connected to Norway, the Netherlands, and Belgium.',
    'energy_dependency_pct', 68,
    'grid_reliability_note', 'Germany maintains one of the lowest average outage durations in Europe, though north-south high-voltage transmission bottlenecks between wind-rich northern states and industrial southern regions necessitate frequent redispatch interventions.',
    'notes', 'Germany completed its nuclear phase-out in 2023 (0% nuclear share) and is accelerating offshore wind, solar, and green hydrogen imports to meet industrial decarbonization targets while managing elevated industrial electricity prices.'
  ),
  'EIA & USGS Mineral Commodity Summaries',
  'https://www.eia.gov/international/overview/world',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'DEU' AND section_key = 'energy'
);
