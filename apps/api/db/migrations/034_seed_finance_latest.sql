-- Phase S3: Latest Finance Seed (Idempotent, Provenance-Tagged)
-- Sources:
--   - IMF World Economic Outlook (WEO Oct 2024, published 2024-10-22)
--   - World Bank International Debt Statistics (IDS 2024, published 2024-12-03)
--   - SWF Institute (2024-11-01)
--   - S&P / Moody's / Fitch Sovereign Ratings (2024-10-01)

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'USA', 'finance',
  JSON_OBJECT(
    'fdi_inflows_usd', 311000000000,
    'external_debt_usd', 26900000000000,
    'fx_reserves_usd', 243000000000,
    'sovereign_rating', 'AA+ (S&P) / Aaa (Moody''s) / AA+ (Fitch)',
    'currency_stability', 'high',
    'methodology', 'Currency stability is derived from IMF International Financial Statistics (IFS) 12-month realized nominal effective exchange rate (NEER) volatility, central bank reserve adequacy, and inflation differential against G10 peers.',
    'banking_sector_note', 'Deepest capital markets globally, with Federal Reserve supervising systemically important banks with Tier 1 capital ratios above Basel III minimums.'
  ),
  'IMF WEO & S&P / Moody''s / Fitch',
  'https://www.imf.org/en/Publications/WEO',
  '2024-10-22', 'official', '2024-10-22', 'estimated', '2026-12-15', 'published',
  TRUE, '034_seed_finance_latest.sql', DATEDIFF('2026-12-15', '2024-10-22')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'USA' AND section_key = 'finance'
);

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'NOR', 'finance',
  JSON_OBJECT(
    'fdi_inflows_usd', 14200000000,
    'fx_reserves_usd', 84000000000,
    'sovereign_wealth_fund_usd', 1740000000000,
    'sovereign_wealth_fund_name', 'Government Pension Fund Global (NBIM)',
    'sovereign_rating', 'AAA (S&P) / Aaa (Moody''s) / AAA (Fitch)',
    'currency_stability', 'high',
    'methodology', 'Currency stability is derived from IMF International Financial Statistics (IFS) 12-month realized nominal effective exchange rate (NEER) volatility, Norges Bank policy credibility, and sovereign net asset position.',
    'banking_sector_note', 'Well-capitalized Nordic banking sector anchored by DNB, with strong macroprudential buffers and low non-performing loan ratios.'
  ),
  'IMF WEO & SWF Institute',
  'https://www.swfinstitute.org/fund-rankings/sovereign-wealth-fund',
  '2024-11-01', 'official', '2024-11-01', 'estimated', '2026-12-15', 'published',
  TRUE, '034_seed_finance_latest.sql', DATEDIFF('2026-12-15', '2024-11-01')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'NOR' AND section_key = 'finance'
);

INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  'IND', 'finance',
  JSON_OBJECT(
    'fdi_inflows_usd', 71000000000,
    'external_debt_usd', 663000000000,
    'fx_reserves_usd', 682000000000,
    'sovereign_rating', 'BBB- (S&P) / Baa3 (Moody''s) / BBB- (Fitch)',
    'currency_stability', 'moderate',
    'methodology', 'Currency stability is derived from IMF International Financial Statistics (IFS) 12-month realized INR/USD volatility, Reserve Bank of India FX reserve import-cover ratio, and current account balance.',
    'banking_sector_note', 'Public and private sector banks have strengthened balance sheets with multi-year lows in gross non-performing assets and healthy capital adequacy.'
  ),
  'IMF WEO & World Bank IDS',
  'https://www.imf.org/en/Publications/WEO',
  '2024-10-22', 'official', '2024-10-22', 'estimated', '2026-12-15', 'published',
  TRUE, '034_seed_finance_latest.sql', DATEDIFF('2026-12-15', '2024-10-22')
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'finance'
);

-- Remaining countries: draft placeholder with provenance (no null written as 0 or "N/A")
INSERT INTO country_section_entries (
  country_code, section_key, payload, source_name, source_url,
  source_published_at, source_type, as_of, confidence, last_verified, status,
  seeded, seed_file, data_age_days
)
SELECT
  c.code, 'finance',
  JSON_OBJECT(
    'methodology', 'Currency stability and external financial indicators are pending country-level extraction from IMF WEO, World Bank IDS, and national central bank statistics. Entry is held in draft until >70% of core fields are populated.',
    'notes', CONCAT('Pending full financial & sovereign risk profile extraction for ', c.name_en, '.')
  ),
  'IMF WEO & World Bank IDS',
  'https://www.imf.org/en/Publications/WEO',
  '2024-10-22', 'official', '2024-10-22', 'estimated', '2026-12-15', 'draft',
  TRUE, '034_seed_finance_latest.sql', DATEDIFF('2026-12-15', '2024-10-22')
FROM countries c
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries e
  WHERE e.country_code = c.code AND e.section_key = 'finance'
);
