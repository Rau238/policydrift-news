-- Phase 9b: Idempotent seed for country_sections (section_key = 'soft_power')
INSERT INTO country_sections (country_code, section_key, data, source_name, source_url, confidence, updated_at)
SELECT
  c.iso_alpha3,
  'soft_power',
  JSON_OBJECT(
    'cultural_institutes', JSON_ARRAY(JSON_OBJECT('name', 'Indian Council for Cultural Relations (ICCR)', 'countries_operating', 38)),
    'intl_broadcasting_reach', 'Doordarshan India (DD India) and All India Radio External Services broadcast globally in multiple languages across Asia, the Middle East, Europe, and Africa, complemented by widespread international reach of Indian cinema and digital streaming.',
    'education_exchanges_count', 50000,
    'tourism_arrivals', 9500000,
    'soft_power_index_score', 48.2,
    'sports_diplomacy_note', 'Cricket serves as a major diplomatic and cultural bridge across South Asia, the Commonwealth, and the Middle East, alongside India''s growing role in hosting international chess, shooting, and multi-sport championships.',
    'language_promotion_note', 'India promotes Hindi, Sanskrit, and regional classical languages abroad through ICCR chairs at foreign universities, World Hindi Conferences, and cultural centers attached to diplomatic missions.'
  ),
  'Brand Finance Global Soft Power Index',
  'https://brandirectory.com/softpower',
  'medium',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'soft_power'
  );
