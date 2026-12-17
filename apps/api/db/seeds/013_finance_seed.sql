-- Idempotent seed for Finance & Investment (section_key = 'finance')
-- Sources: IMF WEO + World Bank + SWF Institute

INSERT INTO country_section_entries
  (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT
  'IND',
  'finance',
  JSON_OBJECT(
    'fdi_inflows_usd', 71000000000,
    'fdi_outflows_usd', 18000000000,
    'sovereign_wealth_fund_usd', 10000000000,
    'fx_reserves_usd', 680000000000,
    'external_debt_usd', 663000000000,
    'currency_stability_rating', 'stable',
    'banking_sector_note', 'India''s scheduled commercial banking sector has strengthened materially following multi-year balance-sheet cleanup, with gross non-performing assets declining to multi-year lows under Reserve Bank of India (RBI) supervision and robust capital adequacy ratios.',
    'sanctions_exposure_note', 'India faces no direct multilateral or unilateral sanctions, though domestic refiners and banks actively manage secondary compliance with G7/EU Russian oil price caps and OFAC correspondent banking rules using rupee-dirham settlement channels.',
    'sovereign_rating_sp', 'BBB- (Positive)',
    'sovereign_rating_moodys', 'Baa3 (Stable)',
    'sovereign_rating_fitch', 'BBB- (Stable)',
    'notes', 'Strong domestic institutional flows, inclusion in JPMorgan''s GBI-EM global bond index, and record foreign exchange reserves exceeding $680B underpin India''s external resilience and sovereign credit outlook.'
  ),
  'IMF WEO, World Bank & SWF Institute',
  'https://www.imf.org/en/Publications/WEO',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'finance'
);
