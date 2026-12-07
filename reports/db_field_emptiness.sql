-- SQL-level Field Emptiness Audit
-- Generated: 2026-12-07T09:55:04.511Z
-- Target: MariaDB 10.11+

-- ============================================================
-- TABLE: countries
-- ============================================================
-- countries.name_en (countries.name) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (c.name IS NULL OR TRIM(c.name) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.name_local (countries.name_official) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (c.name_official IS NULL OR TRIM(c.name_official) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.region (countries.region) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (c.region IS NULL OR TRIM(c.region) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.subregion (countries.subregion) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (c.subregion IS NULL OR TRIM(c.subregion) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.flag_url (countries.flag_path) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (c.flag_path IS NULL OR TRIM(c.flag_path) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.overview (country_profiles.overview) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.overview IS NULL OR TRIM(p.overview) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.capital (country_profiles.capital) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.capital IS NULL OR TRIM(p.capital) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.geography (country_profiles.geography) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.geography IS NULL OR TRIM(p.geography) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.head_of_state (country_profiles.head_of_state) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.head_of_state IS NULL OR TRIM(p.head_of_state) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.head_of_government (country_profiles.head_of_government) | Expected: total=195, empty=186 (JS missing=186)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.head_of_government IS NULL OR TRIM(p.head_of_government) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.political_system (country_profiles.political_system) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.political_system IS NULL OR TRIM(p.political_system) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.political_parties (country_profiles.political_parties) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.political_parties IS NULL OR TRIM(p.political_parties) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.elections (country_profiles.elections) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.elections IS NULL OR TRIM(p.elections) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.economy_gdp (country_profiles.economy_gdp) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.economy_gdp IS NULL OR TRIM(p.economy_gdp) = '' OR JSON_LENGTH(p.economy_gdp) = 0 OR p.economy_gdp IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.military_expenditure (country_profiles.military_expenditure) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.military_expenditure IS NULL OR TRIM(p.military_expenditure) = '' OR JSON_LENGTH(p.military_expenditure) = 0 OR p.military_expenditure IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.imports_exports (country_profiles.imports_exports) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.imports_exports IS NULL OR TRIM(p.imports_exports) = '' OR JSON_LENGTH(p.imports_exports) = 0 OR p.imports_exports IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.international_relations (country_profiles.international_relations) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.international_relations IS NULL OR TRIM(p.international_relations) = '') THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.sanctions (country_profiles.sanctions) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.sanctions IS NULL OR TRIM(p.sanctions) = '' OR JSON_LENGTH(p.sanctions) = 0 OR p.sanctions IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.historical_developments (country_profiles.historical_developments) | Expected: total=195, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (p.historical_developments IS NULL OR TRIM(p.historical_developments) = '' OR JSON_LENGTH(p.historical_developments) = 0 OR p.historical_developments IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3;

-- countries.organizations (country_organizations collection) | Expected: total=195, empty=48 (JS missing=48)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN COALESCE(cnt, 0) = 0 THEN 1 ELSE 0 END) AS empty_count FROM (SELECT c.iso_alpha3, COUNT(rel.country_code) AS cnt FROM countries c LEFT JOIN country_organizations rel ON rel.country_code = c.iso_alpha3 GROUP BY c.iso_alpha3) t;

-- countries.events (country_historical_events collection) | Expected: total=195, empty=185 (JS missing=185)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN COALESCE(cnt, 0) = 0 THEN 1 ELSE 0 END) AS empty_count FROM (SELECT c.iso_alpha3, COUNT(rel.country_code) AS cnt FROM countries c LEFT JOIN country_historical_events rel ON rel.country_code = c.iso_alpha3 GROUP BY c.iso_alpha3) t;

-- ============================================================
-- TABLE: country_relationships
-- ============================================================
-- country_relationships.status | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (status IS NULL OR TRIM(status) = '') THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.relationship_summary | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (relationship_summary IS NULL OR TRIM(relationship_summary) = '') THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.diplomatic_relations | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (diplomatic_relations IS NULL OR TRIM(diplomatic_relations) = '' OR JSON_LENGTH(diplomatic_relations) = 0 OR diplomatic_relations IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.strategic_partnership | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (strategic_partnership IS NULL OR TRIM(strategic_partnership) = '' OR JSON_LENGTH(strategic_partnership) = 0 OR strategic_partnership IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.treaties | Expected: total=33, empty=1 (JS missing=1)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (treaties IS NULL OR TRIM(treaties) = '' OR JSON_LENGTH(treaties) = 0 OR treaties IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.defence_cooperation | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (defence_cooperation IS NULL OR TRIM(defence_cooperation) = '' OR JSON_LENGTH(defence_cooperation) = 0 OR defence_cooperation IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.trade_relations | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (trade_relations IS NULL OR TRIM(trade_relations) = '' OR JSON_LENGTH(trade_relations) = 0 OR trade_relations IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.border_disputes | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (border_disputes IS NULL OR TRIM(border_disputes) = '' OR JSON_LENGTH(border_disputes) = 0 OR border_disputes IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.political_tensions | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (political_tensions IS NULL OR TRIM(political_tensions) = '' OR JSON_LENGTH(political_tensions) = 0 OR political_tensions IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- country_relationships.historical_developments | Expected: total=33, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (historical_developments IS NULL OR TRIM(historical_developments) = '' OR JSON_LENGTH(historical_developments) = 0 OR historical_developments IN ('{}', '[]', 'null')) THEN 1 ELSE 0 END) AS empty_count FROM country_relationships;

-- ============================================================
-- TABLE: summits
-- ============================================================
-- summits.name | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (name IS NULL OR TRIM(CAST(name AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- summits.summit_type | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (summit_type IS NULL OR TRIM(CAST(summit_type AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- summits.host_country | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (host_country IS NULL OR TRIM(CAST(host_country AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- summits.start_date | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (start_date IS NULL OR TRIM(CAST(start_date AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- summits.location | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (location IS NULL OR TRIM(CAST(location AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- summits.participating_countries | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (participating_countries IS NULL OR TRIM(CAST(participating_countries AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- summits.description | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (description IS NULL OR TRIM(CAST(description AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- summits.source_url | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (source_url IS NULL OR TRIM(CAST(source_url AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- summits.status | Expected: total=39, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (status IS NULL OR TRIM(CAST(status AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM summits;

-- ============================================================
-- TABLE: security_events
-- ============================================================
-- security_events.event_date | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (event_date IS NULL OR TRIM(CAST(event_date AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- security_events.country_code | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (country_code IS NULL OR TRIM(CAST(country_code AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- security_events.event_type | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (event_type IS NULL OR TRIM(CAST(event_type AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- security_events.description | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (description IS NULL OR TRIM(CAST(description AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- security_events.region | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (region IS NULL OR TRIM(CAST(region AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- security_events.actor1 | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (actor1 IS NULL OR TRIM(CAST(actor1 AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- security_events.actor2 | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (actor2 IS NULL OR TRIM(CAST(actor2 AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- security_events.fatalities | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (fatalities IS NULL) THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- security_events.source_url | Expected: total=71, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (source_url IS NULL OR TRIM(CAST(source_url AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM security_events;

-- ============================================================
-- TABLE: posts
-- ============================================================
-- posts.title (posts.title) | Expected: total=12377, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (title IS NULL OR TRIM(CAST(title AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM posts;

-- posts.summary (posts.excerpt) | Expected: total=12377, empty=1 (JS missing=1)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (excerpt IS NULL OR TRIM(CAST(excerpt AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM posts;

-- posts.published_at (posts.published_at) | Expected: total=12377, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (published_at IS NULL OR TRIM(CAST(published_at AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM posts;

-- posts.country_tags (posts.country_tags) | Expected: total=12377, empty=9107 (JS missing=9107)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (country_tags IS NULL OR TRIM(CAST(country_tags AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM posts;

-- posts.relationship_tags (posts.tags) | Expected: total=12377, empty=12377 (JS missing=12377)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (tags IS NULL OR TRIM(CAST(tags AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM posts;

-- posts.url (posts.original_url) | Expected: total=12377, empty=0 (JS missing=0)
SELECT COUNT(*) AS total_rows, SUM(CASE WHEN (original_url IS NULL OR TRIM(CAST(original_url AS CHAR)) = '') THEN 1 ELSE 0 END) AS empty_count FROM posts;
