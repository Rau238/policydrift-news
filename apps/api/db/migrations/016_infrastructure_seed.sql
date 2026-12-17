-- Phase 7: Infrastructure & Connectivity Seed (Idempotent)
-- Sources: World Bank LPI & TeleGeography

INSERT INTO country_section_entries (
  country_code,
  section_key,
  payload,
  source_name,
  source_url,
  confidence,
  last_verified,
  status
)
SELECT
  'USA',
  'infrastructure',
  JSON_OBJECT(
    'major_ports', JSON_ARRAY(
      JSON_OBJECT('name', 'Port of Los Angeles', 'throughput_note', '~8.6 million TEU annually; largest US container gateway'),
      JSON_OBJECT('name', 'Port of Long Beach', 'throughput_note', '~8.0 million TEU annually; major trans-Pacific hub'),
      JSON_OBJECT('name', 'Port of New York and New Jersey', 'throughput_note', '~7.8 million TEU annually; largest US East Coast port'),
      JSON_OBJECT('name', 'Port of Savannah', 'throughput_note', '~4.9 million TEU annually; fastest-growing East Coast terminal')
    ),
    'airports_count', 13513,
    'rail_km', 220480,
    'road_quality_rating', 'good',
    'bri_participation', 'none',
    'submarine_cables_landing', 88,
    '5g_rollout_status', 'nationwide',
    'logistics_performance_index', 3.80,
    'electricity_access_pct', 100.0,
    'internet_penetration_pct', 92.4,
    'notes', 'The United States operates the world''s largest freight rail network and aviation system, supported by deepwater container ports on both coasts and dense subsea cable landings linking North America to Europe, Asia, and Latin America.'
  ),
  'World Bank LPI & TeleGeography',
  'https://lpi.worldbank.org/',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'USA' AND section_key = 'infrastructure'
);

INSERT INTO country_section_entries (
  country_code,
  section_key,
  payload,
  source_name,
  source_url,
  confidence,
  last_verified,
  status
)
SELECT
  'CHN',
  'infrastructure',
  JSON_OBJECT(
    'major_ports', JSON_ARRAY(
      JSON_OBJECT('name', 'Port of Shanghai', 'throughput_note', '~49.1 million TEU annually; world''s busiest container port'),
      JSON_OBJECT('name', 'Port of Ningbo-Zhoushan', 'throughput_note', '~35.3 million TEU annually; major bulk and container hub'),
      JSON_OBJECT('name', 'Port of Shenzhen', 'throughput_note', '~29.9 million TEU annually; Pearl River Delta export gateway'),
      JSON_OBJECT('name', 'Port of Guangzhou', 'throughput_note', '~25.4 million TEU annually; key southern industrial port')
    ),
    'airports_count', 552,
    'rail_km', 159000,
    'road_quality_rating', 'good',
    'bri_participation', 'financier',
    'submarine_cables_landing', 15,
    '5g_rollout_status', 'nationwide',
    'logistics_performance_index', 3.70,
    'electricity_access_pct', 100.0,
    'internet_penetration_pct', 76.4,
    'notes', 'China has built the world''s largest high-speed rail network and dominates global container port throughput, while serving as the primary financier of Belt and Road Initiative transport, energy, and digital corridors across Eurasia and Africa.'
  ),
  'World Bank LPI & TeleGeography',
  'https://lpi.worldbank.org/',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'CHN' AND section_key = 'infrastructure'
);

INSERT INTO country_section_entries (
  country_code,
  section_key,
  payload,
  source_name,
  source_url,
  confidence,
  last_verified,
  status
)
SELECT
  'IND',
  'infrastructure',
  JSON_OBJECT(
    'major_ports', JSON_ARRAY(
      JSON_OBJECT('name', 'Mundra Port', 'throughput_note', '~7.4 million TEU annually; India''s largest commercial container port'),
      JSON_OBJECT('name', 'Jawaharlal Nehru Port (JNPT)', 'throughput_note', '~6.4 million TEU annually; primary Arabian Sea gateway'),
      JSON_OBJECT('name', 'Port of Chennai', 'throughput_note', '~1.6 million TEU annually; major Bay of Bengal hub'),
      JSON_OBJECT('name', 'Deendayal Port (Kandla)', 'throughput_note', '~132 million metric tons cargo annually; key bulk terminal')
    ),
    'airports_count', 346,
    'rail_km', 68584,
    'road_quality_rating', 'fair',
    'bri_participation', 'none',
    'submarine_cables_landing', 17,
    '5g_rollout_status', 'partial',
    'logistics_performance_index', 3.40,
    'electricity_access_pct', 99.6,
    'internet_penetration_pct', 52.4,
    'notes', 'India is rapidly expanding expressways, dedicated freight rail corridors, and port capacity under PM Gati Shakti, while scaling 5G coverage and subsea cable landings in Mumbai and Chennai to support its growing digital economy.'
  ),
  'World Bank LPI & TeleGeography',
  'https://lpi.worldbank.org/',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'IND' AND section_key = 'infrastructure'
);
