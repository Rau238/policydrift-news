-- Phase 9c: Idempotent seed for country_sections (section_key = 'disinfo')
INSERT INTO country_sections (country_code, section_key, data, source_name, source_url, confidence, updated_at)
SELECT
  c.iso_alpha3,
  'disinfo',
  JSON_OBJECT(
    'state_media_outlets', JSON_ARRAY('Doordarshan (DD News)', 'All India Radio (Akashvani)'),
    'propaganda_reach_note', 'India''s public broadcasters operate under Prasar Bharati with primary domestic reach and targeted external services. Independent fact-checking networks and platform-level moderation actively monitor misinformation around elections and public health.',
    'foreign_interference_allegations', JSON_ARRAY(JSON_OBJECT('year', 2024, 'description', 'Independent researchers and cybersecurity agencies documented coordinated cross-border social media narratives attempting to amplify domestic political polarization and target diaspora communities ahead of national elections.')),
    'troll_bot_attribution', JSON_ARRAY('Unattributed regional coordinated networks'),
    'election_interference_incidents', JSON_ARRAY(JSON_OBJECT('year', 2024, 'description', 'The Election Commission of India and technology platforms deployed rapid-response AI deepfake and synthetic media monitoring teams during the 2024 general election to counter coordinated disinformation campaigns.'))
  ),
  'DFRLab / ECI',
  'https://dfrlab.org/',
  'medium',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'disinfo'
  );
