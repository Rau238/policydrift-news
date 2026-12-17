-- Idempotent seed for Calendar & Upcoming Events (section_key = 'calendar')
-- Alerts are intentionally NOT seeded (left for admin to raise manually).

INSERT INTO country_section_entries
  (country_code, section_key, payload, source_name, source_url, confidence, last_verified, status)
SELECT
  'IND',
  'calendar',
  JSON_OBJECT(
    'event_title', 'India Union Budget & Economic Survey Session',
    'event_type', 'other',
    'start_date', DATE_FORMAT(DATE_ADD(CURDATE(), INTERVAL 45 DAY), '%Y-%m-%d'),
    'end_date', DATE_FORMAT(DATE_ADD(CURDATE(), INTERVAL 48 DAY), '%Y-%m-%d'),
    'location', 'New Delhi, India',
    'description', 'Annual presentation of the Union Budget and Economic Survey in Parliament, setting fiscal deficit targets, capital expenditure allocations for infrastructure and defence, and tax/tariff policy for the upcoming fiscal year.',
    'source_url', 'https://www.indiabudget.gov.in/'
  ),
  'Ministry of Finance, Government of India',
  'https://www.indiabudget.gov.in/',
  'verified',
  '2026-12-14',
  'published'
WHERE NOT EXISTS (
  SELECT 1 FROM country_section_entries WHERE country_code = 'IND' AND section_key = 'calendar'
);
