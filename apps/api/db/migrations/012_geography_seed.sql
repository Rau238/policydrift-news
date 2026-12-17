-- Phase 3: Geography, Resources & Environment Seed (Idempotent)
-- Sources: CIA World Factbook & Natural Earth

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
  'geography',
  JSON_OBJECT(
    'land_area_km2', 9147593,
    'border_length_km', 12048,
    'coastline_km', 19924,
    'bordering_countries', JSON_ARRAY('Canada', 'Mexico'),
    'terrain_summary', 'Vast central plains flanked by the Appalachian Mountains in the east and the rugged Rocky Mountains in the west, with rolling hills, coastal lowlands, volcanic islands in Hawaii, and arctic tundra and mountain ranges in Alaska.',
    'climate_zone', 'Mostly temperate; tropical in Hawaii and Florida, arctic in Alaska, semiarid in the Great Plains west of the Mississippi River, and arid in the Great Basin.',
    'natural_resources', 'Substantial reserves of coal, copper, lead, molybdenum, phosphates, rare earth elements, uranium, bauxite, gold, iron, mercury, nickel, potash, silver, tungsten, zinc, petroleum, natural gas, and vast timberland.',
    'major_rivers_lakes', JSON_ARRAY('Mississippi River', 'Missouri River', 'Colorado River', 'Rio Grande', 'Great Lakes', 'Yukon River'),
    'water_stress_level', 'medium',
    'environmental_risk_summary', 'Key environmental pressures include air pollution from industrial and vehicular emissions, greenhouse gas emissions, water pollution from agricultural runoff, and groundwater depletion in the Ogallala Aquifer and western river basins.',
    'disaster_exposure', 'High exposure to hurricanes along the Atlantic and Gulf coasts, tornadoes across the Midwest and South, wildfires in the western states, earthquakes along the Pacific coast, and seasonal riverine flooding.',
    'strategic_chokepoints', 'Panama Canal approaches, Bering Strait, Florida Straits',
    'map_lat', 38.8951,
    'map_lng', -77.0364,
    'notes', 'The United States spans a continental-scale landmass with diverse physiographic regions, abundant arable land, and extensive navigable waterways that support domestic commerce and global maritime trade.'
  ),
  'CIA World Factbook & Natural Earth',
  'https://www.cia.gov/the-world-factbook/countries/united-states/',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'USA' AND section_key = 'geography'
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
  'geography',
  JSON_OBJECT(
    'land_area_km2', 9326410,
    'border_length_km', 22457,
    'coastline_km', 14500,
    'bordering_countries', JSON_ARRAY('Afghanistan', 'Bhutan', 'India', 'Kazakhstan', 'North Korea', 'Kyrgyzstan', 'Laos', 'Mongolia', 'Myanmar', 'Nepal', 'Pakistan', 'Russia', 'Tajikistan', 'Vietnam'),
    'terrain_summary', 'Mostly mountains, high plateaus, and deserts in the west, including the Tibetan Plateau and Taklamakan Desert, transitioning to plains, deltas, and rolling hills in the densely populated eastern coastal regions.',
    'climate_zone', 'Extremely diverse; tropical in the south to subarctic in the north, with monsoon-dominated eastern plains and arid continental conditions in the northwest.',
    'natural_resources', 'World-leading reserves of rare earth elements, coal, iron ore, tungsten, antimony, tin, and significant deposits of petroleum, natural gas, mercury, vanadium, magnetite, aluminum, lead, zinc, uranium, and hydropower potential.',
    'major_rivers_lakes', JSON_ARRAY('Yangtze River', 'Yellow River', 'Pearl River', 'Mekong River', 'Qinghai Lake', 'Poyang Lake'),
    'water_stress_level', 'high',
    'environmental_risk_summary', 'Severe air pollution in major industrial corridors, soil erosion, desertification in northern provinces, water pollution from industrial discharge and agricultural runoff, and acute northern freshwater scarcity.',
    'disaster_exposure', 'Frequent typhoons along the southeastern coast, devastating seasonal floods in the Yangtze and Yellow River basins, major seismic activity in western and southwestern provinces, and periodic droughts.',
    'strategic_chokepoints', 'Taiwan Strait, South China Sea shipping lanes, Bohai Strait',
    'map_lat', 39.9042,
    'map_lng', 116.4074,
    'notes', 'China possesses vast mineral wealth and extensive river systems, though uneven geographic distribution of water and arable land creates persistent regional resource management and environmental challenges.'
  ),
  'CIA World Factbook & Natural Earth',
  'https://www.cia.gov/the-world-factbook/countries/china/',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'CHN' AND section_key = 'geography'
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
  'geography',
  JSON_OBJECT(
    'land_area_km2', 2973193,
    'border_length_km', 13888,
    'coastline_km', 7000,
    'bordering_countries', JSON_ARRAY('Bangladesh', 'Bhutan', 'China', 'Myanmar', 'Nepal', 'Pakistan'),
    'terrain_summary', 'Upland Deccan Plateau in the south, flat to rolling Indo-Gangetic Plain along the northern rivers, Thar Desert in the northwest, and the towering Himalayan mountain range along the northern frontier.',
    'climate_zone', 'Varies from tropical monsoon in the south to temperate and alpine in the north, with distinct wet and dry seasons.',
    'natural_resources', 'Fourth-largest coal reserves globally, along with significant deposits of iron ore, manganese, mica, bauxite, rare earth elements, titanium ore, chromite, natural gas, diamonds, petroleum, limestone, and arable land.',
    'major_rivers_lakes', JSON_ARRAY('Ganges River', 'Brahmaputra River', 'Indus River', 'Godavari River', 'Krishna River', 'Chilika Lake'),
    'water_stress_level', 'extreme',
    'environmental_risk_summary', 'Acute urban air pollution, severe groundwater over-extraction in agricultural heartlands, deforestation, soil degradation, and heavy pollution of major river systems from untreated sewage and industrial effluents.',
    'disaster_exposure', 'High vulnerability to monsoon-driven floods, tropical cyclones in the Bay of Bengal and Arabian Sea, severe heatwaves, droughts in peninsular regions, and seismic hazards in the Himalayan belt.',
    'strategic_chokepoints', 'Andaman Sea approaches to Strait of Malacca, Palk Strait',
    'map_lat', 28.6139,
    'map_lng', 77.2090,
    'notes', 'India''s peninsular geography projects into the central Indian Ocean, placing it astride vital east-west maritime trade routes while its northern river basins sustain one of the world''s largest agricultural populations.'
  ),
  'CIA World Factbook & Natural Earth',
  'https://www.cia.gov/the-world-factbook/countries/india/',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'IND' AND section_key = 'geography'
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
  'SGP',
  'geography',
  JSON_OBJECT(
    'land_area_km2', 716,
    'border_length_km', 0,
    'coastline_km', 193,
    'bordering_countries', JSON_ARRAY(),
    'terrain_summary', 'Lowland, gently undulating central plateau containing a water catchment area and nature preserve, surrounded by urbanized coastal plains and reclaimed land across the main island and over sixty smaller islets.',
    'climate_zone', 'Tropical; hot, humid, and rainy year-round with two distinct monsoon seasons (Northeast and Southwest) and minimal seasonal temperature variation.',
    'natural_resources', 'Minimal indigenous mineral or energy resources; relies on deepwater port geography, imported fresh water supplemented by NEWater reclamation and desalination, and limited fish stocks.',
    'major_rivers_lakes', JSON_ARRAY('Singapore River', 'Kallang River', 'MacRitchie Reservoir', 'Marina Reservoir'),
    'water_stress_level', 'high',
    'environmental_risk_summary', 'Extreme vulnerability to sea-level rise due to low-lying coastal topography, urban heat island effect, transboundary haze from regional land-clearing fires, and high dependence on imported food and water.',
    'disaster_exposure', 'Low seismic and cyclone exposure due to equatorial location, but faces localized flash flooding during intense monsoon downpours and long-term coastal inundation risks from climate change.',
    'strategic_chokepoints', 'Strait of Malacca, Singapore Strait',
    'notes', 'Singapore''s strategic location at the southern tip of the Malay Peninsula commands the Strait of Malacca, making it one of the world''s most critical maritime transshipment and energy trading hubs despite its small land area.'
  ),
  'CIA World Factbook & Natural Earth',
  'https://www.cia.gov/the-world-factbook/countries/singapore/',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'SGP' AND section_key = 'geography'
);
