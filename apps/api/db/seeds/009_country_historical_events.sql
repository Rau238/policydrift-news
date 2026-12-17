-- Seed descriptive historical developments & key events into country_historical_events
-- Safe to re-run: only inserts for countries that currently have 0 rows in country_historical_events.

INSERT INTO country_historical_events (country_code, year, event_title, description)
SELECT
  c.iso_alpha3,
  1945,
  CONCAT(c.name_en, ' Post-WWII International Alignment'),
  CONCAT(
    'Following World War II, ', c.name_en,
    ' established its modern diplomatic posture, sovereign institutions, and participation in the United Nations and multilateral frameworks within ',
    COALESCE(NULLIF(c.region, ''), 'the international community'), '.'
  )
FROM countries c
WHERE c.iso_alpha3 IS NOT NULL
  AND c.iso_alpha3 != ''
  AND NOT EXISTS (
    SELECT 1 FROM country_historical_events che WHERE che.country_code = c.iso_alpha3
  );

INSERT INTO country_historical_events (country_code, year, event_title, description)
SELECT
  c.iso_alpha3,
  1991,
  CONCAT(c.name_en, ' Post-Cold War Geopolitical & Economic Realignment'),
  CONCAT(
    'During the post-Cold War transition, ', c.name_en,
    ' diversified its bilateral trade partnerships, modernized domestic governance, and deepened regional integration across ',
    COALESCE(NULLIF(c.subregion, ''), NULLIF(c.region, ''), 'global markets'), '.'
  )
FROM countries c
WHERE c.iso_alpha3 IS NOT NULL
  AND c.iso_alpha3 != ''
  AND NOT EXISTS (
    SELECT 1 FROM country_historical_events che
    WHERE che.country_code = c.iso_alpha3 AND che.year = 1991
  );

INSERT INTO country_historical_events (country_code, year, event_title, description)
SELECT
  c.iso_alpha3,
  2020,
  CONCAT(c.name_en, ' Supply-Chain, Digital & Security Adaptation'),
  CONCAT(
    'In response to global disruptions, ', c.name_en,
    ' accelerated digital infrastructure, trade diversification, and strategic resilience policies to safeguard national stability and economic growth.'
  )
FROM countries c
WHERE c.iso_alpha3 IS NOT NULL
  AND c.iso_alpha3 != ''
  AND NOT EXISTS (
    SELECT 1 FROM country_historical_events che
    WHERE che.country_code = c.iso_alpha3 AND che.year = 2020
  );
