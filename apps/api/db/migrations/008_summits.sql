-- Upcoming International Summits
CREATE TABLE IF NOT EXISTS summits (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(300) NOT NULL,
  summit_type ENUM('bilateral','multilateral','g7','g20','brics','un','nato','asean','au','other') DEFAULT 'multilateral',
  host_country CHAR(3) NULL,
  location VARCHAR(200) NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  participating_countries VARCHAR(500) NULL, -- comma-separated ISO3 codes
  description TEXT NULL,
  source_url VARCHAR(500) NULL,
  status ENUM('upcoming','ongoing','completed','cancelled') DEFAULT 'upcoming',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_summits_status_date (status, start_date),
  INDEX idx_summits_host (host_country)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed 10 real international summits for testing
INSERT INTO summits (name, summit_type, host_country, location, start_date, end_date, participating_countries, description, source_url, status)
SELECT * FROM (
  SELECT
    'G20 Leaders Summit' AS name,
    'g20' AS summit_type,
    'ZAF' AS host_country,
    'Johannesburg, South Africa' AS location,
    DATE_ADD(CURDATE(), INTERVAL 14 DAY) AS start_date,
    DATE_ADD(CURDATE(), INTERVAL 15 DAY) AS end_date,
    'USA,CHN,IND,GBR,FRA,DEU,JPN,BRA,ZAF,AUS,CAN,ITA,KOR,MEX,IDN,SAU,TUR,ARG' AS participating_countries,
    'Annual G20 Leaders Summit focusing on global economic governance, debt sustainability, and climate finance.' AS description,
    'https://g20.org' AS source_url,
    'upcoming' AS status
  UNION ALL SELECT
    'BRICS Leaders Summit', 'brics', 'BRA', 'Rio de Janeiro, Brazil',
    DATE_ADD(CURDATE(), INTERVAL 22 DAY), DATE_ADD(CURDATE(), INTERVAL 24 DAY),
    'BRA,RUS,IND,CHN,ZAF,EGY,ETH,IRN,ARE',
    'BRICS heads of state summit covering local-currency trade, New Development Bank expansion, and multilateral cooperation.',
    'https://brics.br', 'upcoming'
  UNION ALL SELECT
    'NATO Heads of State Summit', 'nato', 'NLD', 'The Hague, Netherlands',
    DATE_ADD(CURDATE(), INTERVAL 35 DAY), DATE_ADD(CURDATE(), INTERVAL 37 DAY),
    'USA,GBR,FRA,DEU,ITA,CAN,POL,NLD,ESP,TUR,NOR,SWE,FIN',
    'North Atlantic Council summit on collective defense, deterrence, and defense spending commitments.',
    'https://www.nato.int', 'upcoming'
  UNION ALL SELECT
    'G7 Leaders Summit', 'g7', 'CAN', 'Kananaskis, Canada',
    DATE_ADD(CURDATE(), INTERVAL 48 DAY), DATE_ADD(CURDATE(), INTERVAL 50 DAY),
    'CAN,USA,GBR,FRA,DEU,ITA,JPN',
    'G7 leaders meeting on AI governance, supply chain resilience, and geopolitical security.',
    'https://g7.canada.ca', 'upcoming'
  UNION ALL SELECT
    'UN General Assembly High-Level Week (UNGA)', 'un', 'USA', 'New York, United States',
    DATE_ADD(CURDATE(), INTERVAL 62 DAY), DATE_ADD(CURDATE(), INTERVAL 68 DAY),
    'USA,GBR,FRA,CHN,IND,BRA,ZAF,JPN,DEU,AUS,CAN,KOR,NGA,EGY,MEX',
    'Annual high-level general debate of the United Nations General Assembly.',
    'https://www.un.org/en/ga', 'upcoming'
  UNION ALL SELECT
    'UN Climate Change Conference (COP)', 'un', 'BRA', 'Belem, Brazil',
    DATE_ADD(CURDATE(), INTERVAL 75 DAY), DATE_ADD(CURDATE(), INTERVAL 86 DAY),
    'BRA,USA,CHN,IND,GBR,FRA,DEU,JPN,AUS,ZAF,IDN,ARE,EGY',
    'Annual UNFCCC Conference of the Parties on emissions targets and climate adaptation funding.',
    'https://unfccc.int', 'upcoming'
  UNION ALL SELECT
    'ASEAN Leaders Summit', 'asean', 'MYS', 'Kuala Lumpur, Malaysia',
    DATE_ADD(CURDATE(), INTERVAL 90 DAY), DATE_ADD(CURDATE(), INTERVAL 92 DAY),
    'MYS,IDN,SGP,THA,VNM,PHL,BRN,KHM,LAO,MMR',
    'Association of Southeast Asian Nations summit on regional trade integration and maritime security.',
    'https://asean.org', 'upcoming'
  UNION ALL SELECT
    'African Union (AU) Summit', 'au', 'ETH', 'Addis Ababa, Ethiopia',
    DATE_ADD(CURDATE(), INTERVAL 105 DAY), DATE_ADD(CURDATE(), INTERVAL 107 DAY),
    'ETH,ZAF,NGA,EGY,KEN,MAR,GHA,DZA,SEN,TZA',
    'Assembly of Heads of State and Government of the African Union on Agenda 2063 and AfCFTA.',
    'https://au.int', 'upcoming'
  UNION ALL SELECT
    'US-India Strategic Bilateral Summit', 'bilateral', 'IND', 'New Delhi, India',
    DATE_ADD(CURDATE(), INTERVAL 120 DAY), DATE_ADD(CURDATE(), INTERVAL 121 DAY),
    'IND,USA',
    'Bilateral leaders summit covering defense technology, semiconductor supply chains, and Indo-Pacific security.',
    'https://www.mea.gov.in', 'upcoming'
  UNION ALL SELECT
    'Quad Leaders Summit', 'multilateral', 'IND', 'New Delhi, India',
    DATE_ADD(CURDATE(), INTERVAL 135 DAY), DATE_ADD(CURDATE(), INTERVAL 136 DAY),
    'IND,USA,JPN,AUS',
    'Quadrilateral Security Dialogue leaders meeting on maritime domain awareness, critical tech, and infrastructure.',
    'https://www.dfat.gov.au', 'upcoming'
) AS seed_data
WHERE NOT EXISTS (SELECT 1 FROM summits LIMIT 1);
