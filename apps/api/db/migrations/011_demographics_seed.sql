-- Phase 2: Idempotent seed for country_sections (section_key = 'demographics')
-- Source: CIA World Factbook (https://www.cia.gov/the-world-factbook/)

INSERT INTO country_sections (
  country_code,
  section_key,
  data,
  source_name,
  source_url,
  confidence,
  updated_at
)
SELECT
  c.iso_alpha3,
  'demographics',
  JSON_OBJECT(
    'population', 1441719852,
    'population_rank', 1,
    'age_0_14_pct', 24.5,
    'age_15_64_pct', 68.1,
    'age_65_plus_pct', 7.4,
    'urbanization_pct', 36.4,
    'median_age', 28.4,
    'pop_growth_pct', 0.89,
    'ethnic_composition', 'Indo-Aryan 72%, Dravidian 25%, Mongoloid and other 3% (2000 census). India is home to thousands of distinct ethnic and linguistic communities across its 28 states and 8 union territories, with major regional concentrations in the Indo-Gangetic Plain, Deccan Plateau, and Northeast.',
    'religious_composition', 'Hindu 79.8%, Muslim 14.2%, Christian 2.3%, Sikh 1.7%, other and unspecified 2% (2011 est.). Religious diversity is constitutionally protected under India''s secular framework, with significant regional variations across states.',
    'languages', 'Hindi 43.6%, Bengali 8%, Marathi 6.9%, Telugu 6.7%, Tamil 5.7%, Gujarati 4.6%, Urdu 4.2%, Kannada 3.6%, Odia 3.1%, Malayalam 2.9%, Punjabi 2.7%, Assamese 1.3%, Maithili 1.1%, other 5.6%. English enjoys associate official status for national, political, and commercial communication.',
    'diaspora_size', 35400000,
    'diaspora_notes', 'One of the world''s largest overseas populations, concentrated in the UAE, United States, Saudi Arabia, United Kingdom, Canada, and Singapore.',
    'refugees_hosted', 250000,
    'idps', 600000,
    'hdi', 0.644,
    'poverty_pct', 11.3,
    'literacy_pct', 77.7,
    'life_expectancy', 70.4,
    'notes', 'India''s demographic dividend is driven by a large working-age population (68.1% aged 15-64) and a median age of 28.4 years. Rapid urbanization, expanding digital public infrastructure, and rising female labor-force participation are key structural drivers of long-term economic growth.'
  ),
  'CIA World Factbook',
  'https://www.cia.gov/the-world-factbook/',
  'high',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'demographics'
  );

INSERT INTO country_sections (
  country_code,
  section_key,
  data,
  source_name,
  source_url,
  confidence,
  updated_at
)
SELECT
  c.iso_alpha3,
  'demographics',
  JSON_OBJECT(
    'population', 336673595,
    'population_rank', 3,
    'age_0_14_pct', 17.8,
    'age_15_64_pct', 64.3,
    'age_65_plus_pct', 17.9,
    'urbanization_pct', 83.3,
    'median_age', 38.5,
    'pop_growth_pct', 0.53,
    'ethnic_composition', 'White 58.9%, Hispanic or Latino 19.1%, Black or African American 13.6%, Asian 6.3%, American Indian and Alaska Native 1.3%, Native Hawaiian and Other Pacific Islander 0.3% (2022 est.).',
    'religious_composition', 'Protestant 46.5%, Roman Catholic 20.8%, Jewish 1.9%, Mormon 1.6%, other Christian 0.9%, Muslim 0.9%, Jehovah''s Witness 0.8%, Buddhist 0.7%, Hindu 0.7%, other 1.8%, unaffiliated 22.8%, don''t know/refused 0.6%.',
    'languages', 'English only 78.2%, Spanish 13.4%, other Indo-European 3.7%, Asian and Pacific Island languages 3.5%, other 1.2%. The United States has no official language at the federal level, though English is the de facto national language.',
    'diaspora_size', 9000000,
    'diaspora_notes', 'US citizens living abroad are concentrated in Canada, Mexico, the United Kingdom, Germany, and Japan.',
    'refugees_hosted', 360000,
    'idps', 0,
    'hdi', 0.927,
    'poverty_pct', 11.5,
    'literacy_pct', 99.0,
    'life_expectancy', 77.5,
    'notes', 'The United States maintains steady population growth supported by net international migration, high urbanization (83.3%), and a service-driven economy, while facing long-term demographic aging with 17.9% of the population aged 65 and older.'
  ),
  'CIA World Factbook',
  'https://www.cia.gov/the-world-factbook/',
  'high',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'demographics'
  );

INSERT INTO country_sections (
  country_code,
  section_key,
  data,
  source_name,
  source_url,
  confidence,
  updated_at
)
SELECT
  c.iso_alpha3,
  'demographics',
  JSON_OBJECT(
    'population', 1410710000,
    'population_rank', 2,
    'age_0_14_pct', 16.5,
    'age_15_64_pct', 68.8,
    'age_65_plus_pct', 14.7,
    'urbanization_pct', 65.2,
    'median_age', 39.8,
    'pop_growth_pct', -0.15,
    'ethnic_composition', 'Han Chinese 91.1%, ethnic minorities 8.9% (including Zhuang, Uyghur, Hui, Manchu, Miao, Yi, Tujia, Tibetan, Mongol, Dong, Buyei, Yao, Bai, Korean, Hani, Li, Kazakh, and Dai) (2020 census).',
    'religious_composition', 'Folk religion 21.9%, Buddhist 18.2%, Christian 5.1%, Muslim 1.8%, Hindu <0.1%, Jewish <0.1%, other 0.7%, unaffiliated 52.2%. The state officially promotes atheism while recognizing five official religions.',
    'languages', 'Standard Chinese (Putonghua/Mandarin, based on the Beijing dialect), Yue (Cantonese), Wu (Shanghainese), Minbei (Fuzhou), Minnan (Hokkien-Taiwanese), Xiang, Gan, Hakka dialects, and minority languages including Tibetan, Uyghur, and Mongolian.',
    'diaspora_size', 60000000,
    'diaspora_notes', 'Large overseas Chinese communities across Southeast Asia (Thailand, Malaysia, Indonesia, Singapore), North America, and Europe.',
    'refugees_hosted', 300000,
    'idps', 0,
    'hdi', 0.788,
    'poverty_pct', 0.1,
    'literacy_pct', 97.2,
    'life_expectancy', 78.6,
    'notes', 'China is undergoing rapid demographic aging and negative natural population growth (-0.15%), prompting policy shifts toward retirement-age reform, automation, and productivity-led economic growth.'
  ),
  'CIA World Factbook',
  'https://www.cia.gov/the-world-factbook/',
  'high',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'demographics'
  );
