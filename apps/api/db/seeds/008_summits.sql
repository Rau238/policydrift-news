-- Phase 7.2: International Summits Seed (2024-2025 baseline)
-- Target: summits (name, summit_type, host_country, location, start_date, end_date, participating_countries, description, source_url, status)
-- Idempotent: inserts each summit only if a row with the same name does not already exist.

INSERT INTO summits (name, summit_type, host_country, location, start_date, end_date, participating_countries, description, source_url, status)
SELECT
  s.name,
  s.summit_type,
  s.host_country,
  s.location,
  s.start_date,
  s.end_date,
  s.participating_countries,
  s.description,
  s.source_url,
  CASE
    WHEN CURDATE() < s.start_date THEN 'upcoming'
    WHEN CURDATE() > COALESCE(s.end_date, s.start_date) THEN 'completed'
    ELSE 'ongoing'
  END AS status
FROM (
  SELECT
    'G20 Summit 2024' AS name,
    'g20' AS summit_type,
    'BRA' AS host_country,
    'Rio de Janeiro, Brazil' AS location,
    DATE('2024-11-18') AS start_date,
    DATE('2024-11-19') AS end_date,
    'ARG,AUS,BRA,CAN,CHN,FRA,DEU,IND,IDN,ITA,JPN,MEX,RUS,SAU,ZAF,KOR,TUR,GBR,USA' AS participating_countries,
    '19th G20 Heads of State and Government Summit focusing on social inclusion, hunger eradication, energy transition, and global governance reform.' AS description,
    'https://en.wikipedia.org/wiki/2024_G20_Rio_de_Janeiro_summit' AS source_url
  UNION ALL SELECT
    'G20 Summit 2025', 'g20', 'ZAF', 'Johannesburg, South Africa',
    DATE('2025-11-22'), DATE('2025-11-23'),
    'ARG,AUS,BRA,CAN,CHN,FRA,DEU,IND,IDN,ITA,JPN,MEX,RUS,SAU,ZAF,KOR,TUR,GBR,USA',
    '20th G20 Leaders Summit hosted in Africa for the first time, emphasizing solidarity, equality, and sustainability.',
    'https://g20.org'
  UNION ALL SELECT
    'BRICS Summit 2024', 'brics', 'RUS', 'Kazan, Russia',
    DATE('2024-10-22'), DATE('2024-10-24'),
    'BRA,RUS,IND,CHN,ZAF,EGY,ETH,IRN,ARE',
    '16th BRICS Summit, the first following expansion to Egypt, Ethiopia, Iran, and the UAE, focusing on multilateralism and alternative payment systems.',
    'https://en.wikipedia.org/wiki/16th_BRICS_summit'
  UNION ALL SELECT
    'BRICS Summit 2025', 'brics', 'BRA', 'Rio de Janeiro, Brazil',
    DATE('2025-07-06'), DATE('2025-07-07'),
    'BRA,RUS,IND,CHN,ZAF,EGY,ETH,IRN,ARE,IDN',
    '17th BRICS Summit hosted by Brazil, addressing global South cooperation, climate finance, and AI governance.',
    'https://brics.br'
  UNION ALL SELECT
    'NATO Summit 2024', 'nato', 'USA', 'Washington, D.C., United States',
    DATE('2024-07-09'), DATE('2024-07-11'),
    'USA,GBR,FRA,DEU,ITA,CAN,POL,NLD,ESP,TUR,NOR,SWE,FIN,BEL,DNK,GRC,PRT,ROU,CZE,HUN',
    '75th anniversary NATO Heads of State and Government Summit focused on deterrence, defense spending, and support for Ukraine.',
    'https://www.nato.int/cps/en/natohq/events_226733.htm'
  UNION ALL SELECT
    'NATO Summit 2025', 'nato', 'NLD', 'The Hague, Netherlands',
    DATE('2025-06-24'), DATE('2025-06-25'),
    'USA,GBR,FRA,DEU,ITA,CAN,POL,NLD,ESP,TUR,NOR,SWE,FIN,BEL,DNK,GRC,PRT,ROU,CZE,HUN',
    'NATO Heads of State and Government Summit in The Hague addressing alliance defense targets and Euro-Atlantic security.',
    'https://www.nato.int'
  UNION ALL SELECT
    'UN General Assembly 79th Session', 'un', 'USA', 'New York, United States',
    DATE('2024-09-24'), DATE('2024-09-30'),
    'USA,GBR,FRA,CHN,RUS,IND,BRA,ZAF,JPN,DEU,AUS,CAN,KOR,NGA,EGY,MEX,IDN,TUR,SAU,ARE',
    'High-level General Debate of the 79th United Nations General Assembly, following the Summit of the Future.',
    'https://www.un.org/en/ga/79/'
  UNION ALL SELECT
    'UN General Assembly 80th Session', 'un', 'USA', 'New York, United States',
    DATE('2025-09-23'), DATE('2025-09-29'),
    'USA,GBR,FRA,CHN,RUS,IND,BRA,ZAF,JPN,DEU,AUS,CAN,KOR,NGA,EGY,MEX,IDN,TUR,SAU,ARE',
    'High-level General Debate of the 80th United Nations General Assembly marking the 80th anniversary of the UN.',
    'https://www.un.org/en/ga'
  UNION ALL SELECT
    'COP29 UN Climate Change Conference', 'un', 'AZE', 'Baku, Azerbaijan',
    DATE('2024-11-11'), DATE('2024-11-22'),
    'AZE,BRA,USA,CHN,IND,GBR,FRA,DEU,JPN,AUS,ZAF,IDN,ARE,EGY,SAU,CAN,KOR,NGA',
    '29th UN Climate Change Conference (UNFCCC COP29) focused on the New Collective Quantified Goal on climate finance.',
    'https://unfccc.int/cop29'
  UNION ALL SELECT
    'COP30 UN Climate Change Conference', 'un', 'BRA', 'Belém, Brazil',
    DATE('2025-11-10'), DATE('2025-11-21'),
    'BRA,USA,CHN,IND,GBR,FRA,DEU,JPN,AUS,ZAF,IDN,ARE,EGY,SAU,CAN,KOR,NGA,COL',
    '30th UN Climate Change Conference (UNFCCC COP30) in the Amazon region, reviewing updated Nationally Determined Contributions (NDCs).',
    'https://unfccc.int'
  UNION ALL SELECT
    'ASEAN Summit 2024 (44th and 45th)', 'asean', 'LAO', 'Vientiane, Laos',
    DATE('2024-10-08'), DATE('2024-10-11'),
    'LAO,IDN,MYS,SGP,THA,VNM,PHL,BRN,KHM,MMR',
    '44th and 45th ASEAN Summits under Laos chairmanship themed Enhancing Connectivity and Resilience.',
    'https://asean.org'
  UNION ALL SELECT
    'ASEAN Summit 2025 (46th)', 'asean', 'MYS', 'Kuala Lumpur, Malaysia',
    DATE('2025-05-26'), DATE('2025-05-27'),
    'MYS,IDN,SGP,THA,VNM,PHL,BRN,KHM,LAO,MMR',
    '46th ASEAN Summit under Malaysia chairmanship focusing on inclusivity, sustainability, and regional economic integration.',
    'https://asean.org'
  UNION ALL SELECT
    'African Union (AU) Summit 2025', 'au', 'ETH', 'Addis Ababa, Ethiopia',
    DATE('2025-02-15'), DATE('2025-02-16'),
    'ETH,ZAF,NGA,EGY,KEN,MAR,GHA,DZA,SEN,TZA,AGO,UGA',
    '38th Ordinary Session of the Assembly of the African Union focusing on reparatory justice, AfCFTA, and regional peace.',
    'https://au.int'
  UNION ALL SELECT
    'SCO Summit 2024', 'multilateral', 'KAZ', 'Astana, Kazakhstan',
    DATE('2024-07-03'), DATE('2024-07-04'),
    'KAZ,CHN,RUS,IND,PAK,UZB,KGZ,TJK,IRN,BLR',
    '24th Shanghai Cooperation Organisation (SCO) Heads of State Council Summit, where Belarus formally joined as a full member.',
    'https://en.wikipedia.org/wiki/2024_Astana_SCO_summit'
  UNION ALL SELECT
    'SCO Summit 2025', 'multilateral', 'CHN', 'Tianjin, China',
    DATE('2025-08-31'), DATE('2025-09-01'),
    'CHN,RUS,IND,PAK,KAZ,UZB,KGZ,TJK,IRN,BLR',
    '25th Shanghai Cooperation Organisation (SCO) Heads of State Council Summit hosted by China.',
    'https://eng.sectsco.org'
  UNION ALL SELECT
    'G7 Summit 2024', 'g7', 'ITA', 'Apulia, Italy',
    DATE('2024-06-13'), DATE('2024-06-15'),
    'ITA,CAN,FRA,DEU,JPN,GBR,USA',
    '50th G7 Summit at Borgo Egnazia in Apulia, addressing Ukraine financing, Africa infrastructure, AI governance, and Indo-Pacific security.',
    'https://en.wikipedia.org/wiki/50th_G7_summit'
  UNION ALL SELECT
    'G7 Summit 2025', 'g7', 'CAN', 'Kananaskis, Canada',
    DATE('2025-06-15'), DATE('2025-06-17'),
    'CAN,USA,GBR,FRA,DEU,ITA,JPN',
    '51st G7 Leaders Summit in Kananaskis, Alberta, focusing on global economic security, critical minerals, and energy.',
    'https://g7.canada.ca'
  UNION ALL SELECT
    'India-US 2+2 Intersessional Dialogue 2024', 'bilateral', 'IND', 'New Delhi, India',
    DATE('2024-09-04'), DATE('2024-09-04'),
    'IND,USA',
    'India-US 2+2 Intersessional Ministerial-level Dialogue reviewing defense cooperation, iCET, and Indo-Pacific security.',
    'https://www.mea.gov.in'
  UNION ALL SELECT
    'India-China Border Talks (31st WMCC)', 'bilateral', 'CHN', 'Beijing, China',
    DATE('2024-08-29'), DATE('2024-08-29'),
    'IND,CHN',
    '31st meeting of the Working Mechanism for Consultation and Coordination on India-China Border Affairs (WMCC) on LAC disengagement.',
    'https://www.mea.gov.in'
  UNION ALL SELECT
    'India-China Border Talks (32nd WMCC)', 'bilateral', 'IND', 'New Delhi, India',
    DATE('2024-12-05'), DATE('2024-12-05'),
    'IND,CHN',
    '32nd meeting of the Working Mechanism for Consultation and Coordination on India-China Border Affairs (WMCC) following patrolling agreements.',
    'https://www.mea.gov.in'
  UNION ALL SELECT
    'US-China Leadership Summit (APEC 2024)', 'bilateral', 'PER', 'Lima, Peru',
    DATE('2024-11-16'), DATE('2024-11-16'),
    'USA,CHN',
    'Bilateral meeting between US President Joe Biden and Chinese President Xi Jinping on the sidelines of APEC 2024.',
    'https://en.wikipedia.org/wiki/APEC_Peru_2024'
  UNION ALL SELECT
    'APEC Economic Leaders Meeting 2024', 'multilateral', 'PER', 'Lima, Peru',
    DATE('2024-11-15'), DATE('2024-11-16'),
    'PER,USA,CHN,JPN,KOR,AUS,CAN,MEX,CHL,IDN,MYS,SGP,THA,VNM,PHL,RUS',
    '31st APEC Economic Leaders Meeting focused on trade, digital transition, and sustainable growth.',
    'https://www.apec.org'
  UNION ALL SELECT
    'APEC Economic Leaders Meeting 2025', 'multilateral', 'KOR', 'Gyeongju, South Korea',
    DATE('2025-10-31'), DATE('2025-11-01'),
    'KOR,USA,CHN,JPN,AUS,CAN,MEX,CHL,PER,IDN,MYS,SGP,THA,VNM,PHL,RUS',
    '32nd APEC Economic Leaders Meeting in Gyeongju under the theme Building a Sustainable Tomorrow.',
    'https://www.apec.org'
  UNION ALL SELECT
    'Quad Leaders Summit 2024', 'multilateral', 'USA', 'Wilmington, United States',
    DATE('2024-09-21'), DATE('2024-09-21'),
    'USA,IND,JPN,AUS',
    'Fourth in-person Quadrilateral Security Dialogue Leaders Summit addressing maritime security, health, and critical technologies.',
    'https://en.wikipedia.org/wiki/2024_Quad_Leaders%27_Summit'
  UNION ALL SELECT
    'Munich Security Conference 2024', 'multilateral', 'DEU', 'Munich, Germany',
    DATE('2024-02-16'), DATE('2024-02-18'),
    'DEU,USA,GBR,FRA,UKR,ITA,POL,CAN,JPN,IND,CHN',
    '60th Munich Security Conference gathering global leaders on European security, Ukraine, and Middle East crises.',
    'https://securityconference.org'
  UNION ALL SELECT
    'Munich Security Conference 2025', 'multilateral', 'DEU', 'Munich, Germany',
    DATE('2025-02-14'), DATE('2025-02-16'),
    'DEU,USA,GBR,FRA,UKR,ITA,POL,CAN,JPN,IND,CHN',
    '61st Munich Security Conference focusing on transatlantic relations, European defense, and global order.',
    'https://securityconference.org'
  UNION ALL SELECT
    'Shangri-La Dialogue 2024', 'multilateral', 'SGP', 'Singapore',
    DATE('2024-05-31'), DATE('2024-06-02'),
    'SGP,USA,CHN,JPN,AUS,IND,IDN,PHL,KOR,GBR,FRA',
    '21st IISS Asia Security Summit (Shangri-La Dialogue) covering Indo-Pacific defense and maritime security.',
    'https://www.iiss.org/events/shangri-la-dialogue'
  UNION ALL SELECT
    'World Economic Forum Annual Meeting 2025', 'other', 'CHE', 'Davos, Switzerland',
    DATE('2025-01-20'), DATE('2025-01-24'),
    'CHE,USA,CHN,DEU,FRA,GBR,IND,JPN,SAU,ARE,BRA,ZAF',
    '55th World Economic Forum Annual Meeting under the theme Collaboration for the Intelligent Age.',
    'https://www.weforum.org'
  UNION ALL SELECT
    'CHOGM 2024 Samoa', 'multilateral', 'WSM', 'Apia, Samoa',
    DATE('2024-10-21'), DATE('2024-10-26'),
    'WSM,GBR,AUS,CAN,IND,NZL,ZAF,SGP,MYS,NGA,KEN,GHA,JAM,BGD',
    '27th Commonwealth Heads of Government Meeting (CHOGM) in Apia, Samoa, focused on climate resilience, ocean governance, and trade.',
    'https://en.wikipedia.org/wiki/2024_Commonwealth_Heads_of_Government_Meeting'
) AS s
WHERE NOT EXISTS (
  SELECT 1 FROM summits existing WHERE existing.name = s.name
);
