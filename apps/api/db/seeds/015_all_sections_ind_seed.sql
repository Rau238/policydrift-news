-- Seed all remaining country_section_entries for IND (India)
-- Safe & idempotent: only inserts if (country_code, section_key) does not exist

INSERT INTO country_section_entries (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'demographics', JSON_OBJECT(
  'population', '1.44 billion',
  'urbanization_pct', '36.4%',
  'median_age', '28.4 years',
  'narrative', 'India is the world''s most populous nation with a large working-age demographic dividend, 22 scheduled languages, and rapid digital financial inclusion. Rising urbanization and expanding higher education are reshaping domestic labor markets and consumer demand.'
), 'World Bank & UN Population Division', 'https://data.worldbank.org/country/india', 'verified', '2026-12-14', 'published'
WHERE NOT EXISTS (SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'demographics');

INSERT INTO country_section_entries (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'geography', JSON_OBJECT(
  'natural_resources', 'Coal, iron ore, manganese, mica, bauxite, rare earth elements, arable land',
  'climate_risks', 'Extreme heatwaves, monsoon variability, Himalayan glacial melt, urban water stress',
  'narrative', 'Covering 3.287 million sq km, India spans the Himalayas, Indo-Gangetic Plain, Thar Desert, and Deccan Plateau, with a 7,516 km coastline along the Indian Ocean. Its strategic maritime geography anchors Indo-Pacific trade routes.'
), 'CIA World Factbook & Natural Earth', 'https://www.cia.gov/the-world-factbook/countries/india/', 'verified', '2026-12-14', 'published'
WHERE NOT EXISTS (SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'geography');

INSERT INTO country_section_entries (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'governance_rights', JSON_OBJECT(
  'press_freedom', 'RSF 2024: 159/180',
  'cpi_score', '39/100 (TI 2023)',
  'narrative', 'India operates a federal parliamentary democracy with an independent Supreme Court, regular multi-party elections, and active civil society, alongside ongoing policy debates over digital platform regulation, media freedom, and judicial capacity.'
), 'V-Dem, RSF & Transparency International', 'https://www.transparency.org/en/cpi/2023/index/ind', 'verified', '2026-12-14', 'published'
WHERE NOT EXISTS (SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'governance_rights');

INSERT INTO country_section_entries (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'infrastructure', JSON_OBJECT(
  'logistics_ports', 'Sagarmala ports, Dedicated Freight Corridors, World Bank LPI Rank 38',
  'digital_connectivity', '5G nationwide rollout, subsea cables (Mumbai/Chennai), UPI',
  'narrative', 'India is executing multi-billion-dollar public capital expenditure across national highways, dedicated rail freight corridors, port modernization, and Digital Public Infrastructure (UPI/Aadhaar), alongside IMEEC and INSTC connectivity initiatives.'
), 'World Bank LPI & TeleGeography', 'https://lpi.worldbank.org/', 'verified', '2026-12-14', 'published'
WHERE NOT EXISTS (SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'infrastructure');

INSERT INTO country_section_entries (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'health', JSON_OBJECT(
  'capacity', 'Global hub for generic pharmaceuticals & vaccine manufacturing',
  'narrative', 'India supplies over 20% of global generic medicines and 60% of global vaccine doses, backed by expanding domestic API manufacturing and the Ayushman Bharat public health insurance program covering over 500 million citizens.'
), 'WHO & Ministry of Health and Family Welfare', 'https://www.who.int/countries/ind', 'verified', '2026-12-14', 'published'
WHERE NOT EXISTS (SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'health');

INSERT INTO country_section_entries (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT 'IND', 'risk_outlook', JSON_OBJECT(
  'overall_risk', 'Moderate',
  'narrative', 'India maintains strong macroeconomic momentum (6.5%-7.0% GDP growth) and stable coalition governance, balancing border security vigilance along the LAC with China, regional stability in South Asia, and rapid manufacturing and digital expansion.'
), 'IMF WEO & PolicyDrift Risk Desk', 'https://www.imf.org/en/Countries/IND', 'verified', '2026-12-14', 'published'
WHERE NOT EXISTS (SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'risk_outlook');
