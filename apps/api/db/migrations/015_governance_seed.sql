-- Phase 6: Idempotent seed for country_sections (section_key = 'governance_rights')
-- Sources: V-Dem + Transparency International + RSF + Freedom House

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
  'governance_rights',
  JSON_OBJECT(
    'rule_of_law_index', 0.50,
    'corruption_perception', 39,
    'press_freedom_score', 31,
    'political_prisoners', 0,
    'minority_rights_rating', 'fair',
    'lgbtq_rights_rating', 'fair',
    'judicial_independence', 'fair',
    'election_integrity', 'good',
    'civic_space_rating', 'constrained',
    'summary', 'India operates as a federal parliamentary democratic republic with regular, competitive national and state elections. While its electoral machinery and Supreme Court maintain institutional weight, international indices note pressures on press freedom, civic space, and anti-corruption enforcement.',
    'notes', 'V-Dem, Transparency International, RSF, and Freedom House assessments highlight strong voter turnout and judicial review alongside ongoing debates over media independence, NGO regulation, and federal-state balance.'
  ),
  'V-Dem + Transparency International + RSF + Freedom House',
  'https://freedomhouse.org/',
  'high',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'governance_rights'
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
  'governance_rights',
  JSON_OBJECT(
    'rule_of_law_index', 0.71,
    'corruption_perception', 69,
    'press_freedom_score', 66,
    'political_prisoners', 0,
    'minority_rights_rating', 'good',
    'lgbtq_rights_rating', 'good',
    'judicial_independence', 'good',
    'election_integrity', 'good',
    'civic_space_rating', 'open',
    'summary', 'The United States maintains strong constitutional protections for free speech, independent courts, and competitive elections. International monitors note high institutional resilience alongside political polarization and localized debates over voting access and campaign finance.',
    'notes', 'Combined V-Dem, Transparency International, RSF, and Freedom House indicators reflect open civic space, robust judicial independence, and high press protections.'
  ),
  'V-Dem + Transparency International + RSF + Freedom House',
  'https://freedomhouse.org/',
  'high',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'governance_rights'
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
  'governance_rights',
  JSON_OBJECT(
    'rule_of_law_index', 0.47,
    'corruption_perception', 42,
    'press_freedom_score', 23,
    'political_prisoners', 1500,
    'minority_rights_rating', 'severe',
    'lgbtq_rights_rating', 'poor',
    'judicial_independence', 'poor',
    'election_integrity', 'severe',
    'civic_space_rating', 'closed',
    'summary', 'China is governed by a centralized one-party system under the Chinese Communist Party with strict controls over media, civil society, and online expression. Anti-corruption campaigns are extensive, while judicial and electoral institutions remain subordinate to party leadership.',
    'notes', 'V-Dem, Transparency International, RSF, and Freedom House indices report closed civic space, tight censorship, and severe restrictions on political opposition and minority autonomy.'
  ),
  'V-Dem + Transparency International + RSF + Freedom House',
  'https://freedomhouse.org/',
  'high',
  NOW()
FROM countries c
WHERE c.iso_alpha3 = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_sections cs
    WHERE cs.country_code = c.iso_alpha3 AND cs.section_key = 'governance_rights'
  );
