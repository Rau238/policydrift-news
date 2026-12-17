-- Phase 9d: Idempotent seed for country_sections (section_key = 'health')
INSERT INTO country_sections (country_code, section_key, data, source_name, source_url, confidence, updated_at)
SELECT
  c.iso_alpha3,
  'health',
  JSON_OBJECT(
    'health_system_capacity_note', 'India operates a mixed public-private healthcare system anchored by Ayushman Bharat primary health centers and tertiary hospitals, alongside the world''s largest generic pharmaceutical and vaccine manufacturing base.',
    'ihr_score', 74,
    'active_outbreaks', JSON_ARRAY(JSON_OBJECT('disease', 'Dengue (seasonal)', 'region', 'Urban & Coastal States', 'status', 'Monitored')),
    'vaccine_diplomacy_note', 'Through Vaccine Maitri and major producers such as Serum Institute of India and Bharat Biotech, India supplied hundreds of millions of vaccine doses to over 90 countries and remains a core supplier to Gavi and COVAX.',
    'pandemic_preparedness_index', 42.8
  ),
  'WHO / GHS Index',
  'https://www.who.int/',
  'high',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'health'
  );
