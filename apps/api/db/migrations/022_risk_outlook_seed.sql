-- Phase 10: Risk & Outlook Seed (Idempotent)
-- Sources: US State Department Travel Advisories & UK FCDO

INSERT INTO country_section_entries (
  country_code,
  section_key,
  payload,
  source_name,
  source_url,
  confidence,
  last_verified,
  status
)
SELECT
  'USA',
  'risk_outlook',
  JSON_OBJECT(
    'overall_risk_tier', 'low',
    'political_risk_score', 24,
    'conflict_escalation_score', 18,
    'sovereign_rating', 'AA+',
    'next_election_date', '2028-11-07',
    'travel_advisory_level', '1',
    'scenario_base_case', 'Institutional continuity and resilient macroeconomic growth persist despite elevated partisan polarization and periodic fiscal brinkmanship over debt ceiling and appropriations. Trade policy remains focused on strategic decoupling in critical technologies, while alliance commitments in NATO and the Indo-Pacific remain intact.',
    'scenario_bull_case', 'Bipartisan consensus on permitting reform, energy infrastructure, and AI competitiveness accelerates productivity growth and eases inflationary pressures. Fiscal consolidation stabilizes long-term Treasury yields, while diplomatic de-escalation in key regional theaters lowers global supply chain risk premia.',
    'scenario_bear_case', 'Protracted legislative gridlock triggers a federal government shutdown or sovereign rating downgrade, coinciding with a sharp tariff escalation that reignites inflation. Simultaneous external crises in Eastern Europe or the Taiwan Strait strain defense bandwidth and unsettle global financial markets.',
    'watchlist_flags', JSON_ARRAY('Fiscal deficit trajectory', 'Trade tariff escalation', 'Critical mineral supply chains'),
    'analyst_notes', 'The United States maintains deep capital markets, strong rule-of-law institutions, and high energy self-sufficiency, keeping baseline sovereign and operational risk low. Primary medium-term watchpoints center on fiscal sustainability, regulatory predictability, and geopolitical competition.',
    'assessment_date', '2026-12-14'
  ),
  'US State Department & UK FCDO',
  'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'USA' AND section_key = 'risk_outlook'
);

INSERT INTO country_section_entries (
  country_code,
  section_key,
  payload,
  source_name,
  source_url,
  confidence,
  last_verified,
  status
)
SELECT
  'IND',
  'risk_outlook',
  JSON_OBJECT(
    'overall_risk_tier', 'medium',
    'political_risk_score', 36,
    'conflict_escalation_score', 38,
    'sovereign_rating', 'BBB-',
    'next_election_date', '2029-05-01',
    'travel_advisory_level', '2',
    'scenario_base_case', 'India sustains 6-7% real GDP growth driven by public infrastructure capex, manufacturing incentives, and resilient domestic consumption. Multi-aligned foreign policy balances ties with Western partners, Russia, and the Global South, while border tensions along the Line of Actual Control remain managed.',
    'scenario_bull_case', 'Accelerated private-sector investment, labor and land reforms, and global supply-chain diversification ("China+1") lift manufacturing share of GDP and attract record FDI. Sovereign credit rating upgrades follow sustained fiscal consolidation and improved external balances.',
    'scenario_bear_case', 'Severe monsoon disruption or global energy price spikes stoke food and fuel inflation, forcing tighter monetary policy and slower growth. Escalation along northern or western borders or heightened domestic communal tensions weigh on investor sentiment and capital inflows.',
    'watchlist_flags', JSON_ARRAY('LAC border posture', 'Monsoon & food inflation', 'Private capex recovery'),
    'analyst_notes', 'India combines strong demographic tailwinds and macro stability with moderate sub-national regulatory friction and regional security sensitivities. US State Department maintains a Level 2 advisory (Exercise Increased Caution) with localized higher-risk zones.',
    'assessment_date', '2026-12-14'
  ),
  'US State Department & UK FCDO',
  'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries
  WHERE country_code = 'IND' AND section_key = 'risk_outlook'
);
