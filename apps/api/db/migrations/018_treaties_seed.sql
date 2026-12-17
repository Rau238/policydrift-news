-- Phase 9a: Idempotent seed for country_sections (section_key = 'treaties')
INSERT INTO country_sections (country_code, section_key, data, source_name, source_url, confidence, updated_at)
SELECT
  c.iso_alpha3,
  'treaties',
  JSON_OBJECT(
    'treaty_memberships', JSON_ARRAY('UNCLOS', 'Chemical Weapons Convention', 'Biological Weapons Convention', 'Paris Agreement', 'WTO'),
    'icc_icj_active_cases', JSON_ARRAY(JSON_OBJECT('court', 'ICJ', 'case_name', 'Jadhav Case (India v. Pakistan)', 'status', 'Closed / Judgment Implemented')),
    'export_control_note', 'India is a member of three of the four major multilateral export control regimes: the Missile Technology Control Regime (MTCR), the Wassenaar Arrangement, and the Australia Group, and maintains a strict national SCOMET list for dual-use items.',
    'extraterritorial_jurisdiction_note', 'India generally opposes unilateral extraterritorial sanctions while maintaining domestic legal frameworks under the Unlawful Activities (Prevention) Act and FEMA for cross-border financial and security enforcement.',
    'sanctions_imposed_vs_targeted_summary', 'India is not subject to any UN, US, EU, or multilateral sanctions. It adheres to UN Security Council sanctions regimes while pursuing strategic autonomy in bilateral defence and energy trade.'
  ),
  'UN Treaty Collection',
  'https://treaties.un.org/',
  'high',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'treaties'
  );
