-- Idempotent seed for Technology, Cyber & Space (section_key = 'cyber_tech')
-- Sources: Freedom House Net Freedom + MITRE ATT&CK + Space-Track

INSERT INTO country_section_entries
  (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT
  'IND',
  'cyber_tech',
  JSON_OBJECT(
    'cyber_capability_tier', 'tier2',
    'known_apt_groups', JSON_ARRAY(
      JSON_OBJECT('name', 'SideWinder (APT-C-17)', 'attribution_note', 'Suspected South Asian state-aligned espionage group targeting regional government and military entities'),
      JSON_OBJECT('name', 'Patchwork (Dropping Elephant)', 'attribution_note', 'Long-running spear-phishing group focused on diplomatic and defence research targets')
    ),
    'critical_infra_protection_note', 'India''s National Critical Information Infrastructure Protection Centre (NCIIPC) and CERT-In enforce mandatory 6-hour cyber incident reporting, sectoral SOCs across power, banking, and telecoms, and regular national cyber resilience exercises.',
    'ai_tech_policy_summary', 'The IndiaAI Mission (INR 10,372 crore) funds sovereign GPU compute clusters, indigenous foundation models, and Digital Public Infrastructure (UPI, Aadhaar, ONDC), while the Digital Personal Data Protection Act establishes consent-based data governance.',
    'semiconductor_role', 'fabless',
    'internet_freedom_score', 50,
    'space_program_status', 'advanced',
    'satellite_count', 56,
    'notable_cyber_incidents', JSON_ARRAY(
      JSON_OBJECT('year', 2020, 'description', 'Suspected state-sponsored intrusion attempts targeting regional power grid load-dispatch centers in Maharashtra and northern India during heightened border tensions, prompting grid isolation hardening and OT/IT segmentation.'),
      JSON_OBJECT('year', 2022, 'description', 'Major ransomware disruption at the All India Institute of Medical Sciences (AIIMS) in New Delhi encrypted hospital servers and patient records for weeks, accelerating healthcare cyber-hygiene mandates and CERT-In audits.')
    ),
    'notes', 'India combines a globally competitive fabless chip design workforce and advanced ISRO launch/lunar capabilities with expanding domestic semiconductor assembly and defensive cyber posture under the Defence Cyber Agency.'
  ),
  'Freedom House Net Freedom, MITRE ATT&CK & Space-Track',
  'https://freedomhouse.org/explore-the-map',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'cyber_tech'
);
