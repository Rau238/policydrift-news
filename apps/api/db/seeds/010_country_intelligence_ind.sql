-- Seed Phase 1-4 Country Intelligence Dossier fields for IND (India)
UPDATE country_profiles
SET
  risk_outlook = JSON_OBJECT(
    'overall_risk', 'Moderate',
    'political_stability', 'Stable coalition governance (NDA)',
    'economic_outlook', 'Strong growth (6.5%–7.0% projected)',
    'summary', 'India maintains strong macroeconomic momentum and strategic autonomy, balancing border security vigilance along the LAC with China, regional stability in South Asia, and rapid digital/manufacturing expansion.'
  ),
  demographics_society = JSON_OBJECT(
    'population', '1.44 billion',
    'urbanization_pct', '36.4%',
    'median_age', '28.4 years',
    'summary', 'World''s most populous nation with a large working-age demographic dividend, 22 scheduled languages, and rapid digital financial inclusion.'
  ),
  resources_environment = JSON_OBJECT(
    'natural_resources', 'Coal, iron ore, manganese, mica, bauxite, rare earth elements, arable land',
    'climate_risks', 'Extreme heatwaves, monsoon variability, Himalayan glacial melt, urban water stress'
  ),
  energy_minerals = JSON_OBJECT(
    'energy_mix', 'Coal ~55%, Renewables & Hydro ~22%, Oil & Gas ~23%',
    'critical_minerals', 'Lithium (J&K/exploration), rare earth elements, graphite, titanium',
    'summary', 'Targeting 500 GW non-fossil fuel capacity by 2030 while managing crude oil import dependency.'
  ),
  tech_cyber_space = JSON_OBJECT(
    'cyber_posture', 'NCIIPC, CERT-In, Defence Cyber Agency',
    'space_ai', 'ISRO (Chandrayaan, Gaganyaan, PSLV/LVM3), IndiaAI Mission, Semiconductor Mission',
    'summary', 'Rapidly expanding domestic semiconductor fabrication, DPI (UPI/Aadhaar), and space launch capabilities.'
  ),
  human_rights_governance = JSON_OBJECT(
    'press_freedom', 'RSF 2024: 159/180',
    'cpi_score', '39/100 (TI 2023)',
    'rule_of_law', 'Independent Supreme Court, federal parliamentary system',
    'summary', 'Vibrant electoral democracy with ongoing debates around digital regulation, media freedom, and judicial backlog.'
  ),
  infrastructure_connectivity = JSON_OBJECT(
    'logistics_ports', 'Sagarmala ports, Dedicated Freight Corridors, World Bank LPI Rank 38',
    'digital_connectivity', '5G nationwide rollout, subsea cables (Mumbai/Chennai), UPI',
    'summary', 'Massive public capex in highways, high-speed rail, and IMEEC/INSTC strategic corridors.'
  ),
  health_pandemic = JSON_OBJECT(
    'capacity', 'Global hub for generic pharmaceuticals & vaccine manufacturing',
    'risks', 'Vector-borne diseases, antimicrobial resistance, air quality',
    'summary', 'Strong vaccine/API production capacity; expanding public health insurance (Ayushman Bharat).'
  ),
  sources_methodology = JSON_OBJECT(
    'primary_sources', 'World Bank, IMF, SIPRI, RBI, Ministry of External Affairs, RSF, Transparency International',
    'confidence', 'Verified',
    'methodology', 'Cross-referenced from official national statistics, multilateral indices, and open-source defence/economic databases.'
  )
WHERE country_code = 'IND';
