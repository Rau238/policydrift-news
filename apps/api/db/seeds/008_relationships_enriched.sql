-- ============================================================================
-- 008_relationships_enriched.sql
-- Enriches existing country_relationships and seeds 20 additional pairs
-- (33 total pairs), >=8 events per pair, and 2021-2023 metrics.
-- ============================================================================

-- Pair: JPN-USA (Japan - United States)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'JPN', 'USA', 'allied', 'Japan and the United States maintain one of the world''s most consequential bilateral alliances, anchored by the 1960 Treaty of Mutual Cooperation and Security. Since the post-World War II era, Washington has provided a nuclear umbrella and forward-deployed forces in Japan, while Tokyo has served as the cornerstone of U.S. strategic posture in the Indo-Pacific.

In recent years, the alliance has deepened significantly in response to regional security challenges, including China''s military modernization, North Korea''s missile program, and tensions in the Taiwan Strait. Japan''s 2022 National Security Strategy committed to doubling defense spending to 2% of GDP and acquiring counterstrike capabilities, aligning closely with U.S. integrated deterrence.

Economically, both nations are top-tier trade and technology partners, collaborating on semiconductor supply chains, clean energy, artificial intelligence, and space exploration through frameworks such as the Indo-Pacific Economic Framework (IPEF) and the Quad.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Japan-United States Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-08-18: Camp David Trilateral Summit","2024-04-10: Washington State Visit & Command Upgrade"]}', '{"alignment":"treaty_ally","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN","G20/OECD/NATO/Quad"]}', '{"pact_type":"Mutual Defense / Strategic Pact","joint_exercises":true,"arms_trade_active":true,"notes":"Redefined alliance for post-Cold War regional stability."}',
  '{"bilateral_volume_2023_usd":147000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial or maritime border disputes.","status":"settled"}', '{"level":"low","flashpoints":[]}',
  '[{"year":1951,"name":"San Francisco Peace Treaty & Security Treaty","summary":"Signed postwar peace and initial bilateral security framework."},{"year":1960,"name":"Treaty of Mutual Cooperation and Security","summary":"Established the modern US-Japan mutual defense alliance."}]', '[{"date":"1951-09-08","event":"San Francisco Peace Treaty & Security Treaty","impact":"Signed postwar peace and initial bilateral security framework."},{"date":"1960-01-19","event":"Treaty of Mutual Cooperation and Security","impact":"Established the modern US-Japan mutual defense alliance."},{"date":"1972-05-15","event":"Reversion of Okinawa","impact":"United States returned administrative control of Okinawa to Japan."},{"date":"1996-04-17","event":"US-Japan Joint Declaration on Security","impact":"Redefined alliance for post-Cold War regional stability."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1951-09-08', 1951, 'treaty', 'San Francisco Peace Treaty & Security Treaty', 'Signed postwar peace and initial bilateral security framework.'
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1951-09-08' AND e.title = 'San Francisco Peace Treaty & Security Treaty'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1960-01-19', 1960, 'treaty', 'Treaty of Mutual Cooperation and Security', 'Established the modern US-Japan mutual defense alliance.'
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1960-01-19' AND e.title = 'Treaty of Mutual Cooperation and Security'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1972-05-15', 1972, 'diplomatic', 'Reversion of Okinawa', 'United States returned administrative control of Okinawa to Japan.'
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1972-05-15' AND e.title = 'Reversion of Okinawa'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1996-04-17', 1996, 'defence', 'US-Japan Joint Declaration on Security', 'Redefined alliance for post-Cold War regional stability.'
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1996-04-17' AND e.title = 'US-Japan Joint Declaration on Security'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2015-04-27', 2015, 'defence', 'Updated Defense Cooperation Guidelines', 'Expanded Japan Self-Defense Forces global support role.'
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2015-04-27' AND e.title = 'Updated Defense Cooperation Guidelines'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-12-16', 2022, 'defence', 'Japan National Security Strategy', 'Tokyo pledged 2% GDP defense spending and counterstrike capability.'
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-12-16' AND e.title = 'Japan National Security Strategy'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-08-18', 2023, 'diplomatic', 'Camp David Trilateral Summit', 'US, Japan, and South Korea institutionalized annual trilateral summits.'
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-08-18' AND e.title = 'Camp David Trilateral Summit'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-04-10', 2024, 'summit', 'Washington State Visit & Command Upgrade', 'Upgraded US Forces Japan command structure and co-production of missiles.'
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-04-10' AND e.title = 'Washington State Visit & Command Upgrade'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 145000000000, 3200000000, 18, 14, 84
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 148000000000, 3800000000, 22, 16, 86
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 147000000000, 4500000000, 25, 19, 87
FROM country_relationships
WHERE country_a = 'JPN' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: KOR-USA (South Korea - United States)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'KOR', 'USA', 'allied', 'The Republic of Korea and the United States share a Mutual Defense Treaty dating back to 1953, forged in the aftermath of the Korean War. Roughly 28,500 U.S. troops remain stationed in South Korea to deter aggression from North Korea and maintain stability on the Korean Peninsula.

Under the 2023 Washington Declaration, both nations strengthened extended deterrence through the Nuclear Consultative Group (NCG), regularizing U.S. strategic asset deployments—including ballistic missile submarines—while reaffirming South Korea''s commitment to the Nuclear Non-Proliferation Treaty.

Economically, the KORUS Free Trade Agreement underpins over $170 billion in annual bilateral trade, with South Korean conglomerates investing heavily in U.S. semiconductor, EV battery, and clean-energy manufacturing.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["South Korea-United States Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-04-26: Washington Declaration","2024-07-11: Joint Nuclear Deterrence Guidelines"]}', '{"alignment":"treaty_ally","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN","G20/OECD/NATO/Quad"]}', '{"pact_type":"Mutual Defense / Strategic Pact","joint_exercises":true,"arms_trade_active":true,"notes":"Created joint wartime command structure between US and South Korean forces."}',
  '{"bilateral_volume_2023_usd":174000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial or maritime border disputes.","status":"settled"}', '{"level":"low","flashpoints":[]}',
  '[{"year":1953,"name":"Mutual Defense Treaty Signed","summary":"Established the formal US-ROK military alliance after the Korean War armistice."},{"year":2023,"name":"Washington Declaration","summary":"Created the Nuclear Consultative Group to bolster extended deterrence."}]', '[{"date":"1953-10-01","event":"Mutual Defense Treaty Signed","impact":"Established the formal US-ROK military alliance after the Korean War armistice."},{"date":"1978-11-07","event":"Combined Forces Command Established","impact":"Created joint wartime command structure between US and South Korean forces."},{"date":"2007-06-30","event":"KORUS FTA Signed","impact":"Signed comprehensive bilateral free trade agreement."},{"date":"2012-03-15","event":"KORUS FTA Entered Into Force","impact":"Eliminated tariffs on the vast majority of bilateral goods."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1953-10-01', 1953, 'treaty', 'Mutual Defense Treaty Signed', 'Established the formal US-ROK military alliance after the Korean War armistice.'
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1953-10-01' AND e.title = 'Mutual Defense Treaty Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1978-11-07', 1978, 'defence', 'Combined Forces Command Established', 'Created joint wartime command structure between US and South Korean forces.'
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1978-11-07' AND e.title = 'Combined Forces Command Established'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2007-06-30', 2007, 'trade', 'KORUS FTA Signed', 'Signed comprehensive bilateral free trade agreement.'
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2007-06-30' AND e.title = 'KORUS FTA Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2012-03-15', 2012, 'trade', 'KORUS FTA Entered Into Force', 'Eliminated tariffs on the vast majority of bilateral goods.'
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2012-03-15' AND e.title = 'KORUS FTA Entered Into Force'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2017-04-26', 2017, 'defence', 'THAAD Deployment in Seongju', 'Deployed US missile defense battery to counter DPRK ballistic missiles.'
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2017-04-26' AND e.title = 'THAAD Deployment in Seongju'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-05-21', 2022, 'summit', 'Seoul Summit & Chip Alliance', 'Expanded cooperation on semiconductors, AI, and supply chains.'
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-05-21' AND e.title = 'Seoul Summit & Chip Alliance'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-04-26', 2023, 'treaty', 'Washington Declaration', 'Created the Nuclear Consultative Group to bolster extended deterrence.'
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-04-26' AND e.title = 'Washington Declaration'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-07-11', 2024, 'defence', 'Joint Nuclear Deterrence Guidelines', 'Signed first formal guidelines for integrated conventional-nuclear planning.'
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-07-11' AND e.title = 'Joint Nuclear Deterrence Guidelines'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 160000000000, 2100000000, 15, 12, 81
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 187000000000, 2600000000, 19, 15, 83
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 174000000000, 3100000000, 21, 18, 84
FROM country_relationships
WHERE country_a = 'KOR' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: AUS-USA (Australia - United States)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'AUS', 'USA', 'allied', 'Australia and the United States are treaty allies under the 1951 ANZUS Security Treaty and core members of the Five Eyes intelligence-sharing network. Australian and American forces have fought alongside each other in every major conflict since World War I.

In 2021, the two countries—together with the United Kingdom—launched AUKUS, a landmark trilateral security pact to equip Australia with conventionally armed, nuclear-powered submarines and collaborate on hypersonics, quantum computing, and cyber capabilities.

Bilateral economic ties are governed by the 2005 Australia-United States Free Trade Agreement (AUSFTA), with growing cooperation on critical minerals, rare earths processing, and clean-energy transition technologies.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Australia-United States Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-10-25: Critical Minerals & Clean Energy Compact","2024-08-06: AUSMIN 2024 Consultations"]}', '{"alignment":"treaty_ally","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN","G20/OECD/NATO/Quad"]}', '{"pact_type":"Mutual Defense / Strategic Pact","joint_exercises":true,"arms_trade_active":true,"notes":"Established joint satellite surveillance and intelligence facility in central Australia."}',
  '{"bilateral_volume_2023_usd":73000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial or maritime border disputes.","status":"settled"}', '{"level":"low","flashpoints":[]}',
  '[{"year":1951,"name":"ANZUS Treaty Signed","summary":"Established trilateral security treaty between Australia, New Zealand, and US."},{"year":2021,"name":"AUKUS Pact Announced","summary":"US, UK, and Australia launched nuclear-powered submarine and tech pact."}]', '[{"date":"1951-09-01","event":"ANZUS Treaty Signed","impact":"Established trilateral security treaty between Australia, New Zealand, and US."},{"date":"1967-09-16","event":"Pine Gap Facility Agreement","impact":"Established joint satellite surveillance and intelligence facility in central Australia."},{"date":"2005-01-01","event":"AUSFTA Entered Into Force","impact":"Deepened bilateral trade and investment across services and agriculture."},{"date":"2011-11-16","event":"US Marine Rotational Force Darwin","impact":"Initiated annual US Marine rotations in northern Australia."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1951-09-01', 1951, 'treaty', 'ANZUS Treaty Signed', 'Established trilateral security treaty between Australia, New Zealand, and US.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1951-09-01' AND e.title = 'ANZUS Treaty Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1967-09-16', 1967, 'defence', 'Pine Gap Facility Agreement', 'Established joint satellite surveillance and intelligence facility in central Australia.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1967-09-16' AND e.title = 'Pine Gap Facility Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2005-01-01', 2005, 'trade', 'AUSFTA Entered Into Force', 'Deepened bilateral trade and investment across services and agriculture.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2005-01-01' AND e.title = 'AUSFTA Entered Into Force'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2011-11-16', 2011, 'defence', 'US Marine Rotational Force Darwin', 'Initiated annual US Marine rotations in northern Australia.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2011-11-16' AND e.title = 'US Marine Rotational Force Darwin'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-09-15', 2021, 'treaty', 'AUKUS Pact Announced', 'US, UK, and Australia launched nuclear-powered submarine and tech pact.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-09-15' AND e.title = 'AUKUS Pact Announced'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-03-13', 2023, 'defence', 'AUKUS Optimal Pathway Unveiled', 'Detailed Virginia-class submarine sales and SSN-AUKUS build plan.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-03-13' AND e.title = 'AUKUS Optimal Pathway Unveiled'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-10-25', 2023, 'summit', 'Critical Minerals & Clean Energy Compact', 'Expanded joint investment in critical minerals supply chains.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-10-25' AND e.title = 'Critical Minerals & Clean Energy Compact'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-08-06', 2024, 'defence', 'AUSMIN 2024 Consultations', 'Expanded US bomber and submarine rotational presence in Australia.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-08-06' AND e.title = 'AUSMIN 2024 Consultations'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 62000000000, 2800000000, 14, 11, 86
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 71000000000, 3400000000, 16, 13, 87
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 73000000000, 4100000000, 18, 15, 88
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'USA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: CHN-JPN (China - Japan)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'CHN', 'JPN', 'tense', 'China and Japan share deep economic interdependence alongside persistent geopolitical friction. Normalized diplomatic ties in 1972 enabled massive Japanese investment in China''s modernization, making China Japan''s largest trading partner.

However, relations are strained by the territorial dispute over the Senkaku/Diaoyu Islands in the East China Sea, frequent Chinese Coast Guard patrols near the islands, and Japan''s closer alignment with U.S. semiconductor export controls and Taiwan Strait security.

Despite political tensions, both governments maintain high-level diplomatic channels, maritime crisis-communication hotlines, and substantial bilateral trade exceeding $300 billion annually.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["China-Japan Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-08-24: Fukushima Seafood Import Ban","2024-09-20: Agreement to Gradually Resume Seafood"]}', '{"alignment":"competitive_managed","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":false,"arms_trade_active":false,"notes":"Launched bilateral defense hotline to prevent accidental clashes."}',
  '{"bilateral_volume_2023_usd":318000000000,"trend":"contracting","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":true,"description":"Disputed sovereignty over the Senkaku/Diaoyu Islands in the East China Sea.","status":"managed_or_contested"}', '{"level":"moderate","flashpoints":["Senkaku/Diaoyu Nationalization Crisis","East China Sea ADIZ Declared"]}',
  '[{"year":1978,"name":"Treaty of Peace and Friendship","summary":"Formalized peaceful bilateral relations and economic cooperation."}]', '[{"date":"1972-09-29","event":"Japan-China Joint Communiqué","impact":"Normalized diplomatic relations between Tokyo and Beijing."},{"date":"1978-08-12","event":"Treaty of Peace and Friendship","impact":"Formalized peaceful bilateral relations and economic cooperation."},{"date":"2012-09-11","event":"Senkaku/Diaoyu Nationalization Crisis","impact":"Japanese government purchase of islands sparked major diplomatic crisis."},{"date":"2013-11-23","event":"East China Sea ADIZ Declared","impact":"China declared Air Defense Identification Zone overlapping Senkaku Islands."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1972-09-29', 1972, 'diplomatic', 'Japan-China Joint Communiqué', 'Normalized diplomatic relations between Tokyo and Beijing.'
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1972-09-29' AND e.title = 'Japan-China Joint Communiqué'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1978-08-12', 1978, 'treaty', 'Treaty of Peace and Friendship', 'Formalized peaceful bilateral relations and economic cooperation.'
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1978-08-12' AND e.title = 'Treaty of Peace and Friendship'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2012-09-11', 2012, 'diplomatic', 'Senkaku/Diaoyu Nationalization Crisis', 'Japanese government purchase of islands sparked major diplomatic crisis.'
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2012-09-11' AND e.title = 'Senkaku/Diaoyu Nationalization Crisis'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2013-11-23', 2013, 'diplomatic', 'East China Sea ADIZ Declared', 'China declared Air Defense Identification Zone overlapping Senkaku Islands.'
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2013-11-23' AND e.title = 'East China Sea ADIZ Declared'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2018-06-08', 2018, 'defence', 'Maritime and Aerial Communication Mechanism', 'Launched bilateral defense hotline to prevent accidental clashes.'
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2018-06-08' AND e.title = 'Maritime and Aerial Communication Mechanism'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-05-16', 2023, 'defence', 'Direct Defense Hotline Operational', 'Defense ministers held inaugural call on new direct hotline.'
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-05-16' AND e.title = 'Direct Defense Hotline Operational'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-08-24', 2023, 'trade', 'Fukushima Seafood Import Ban', 'China banned Japanese seafood imports following treated water release.'
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-08-24' AND e.title = 'Fukushima Seafood Import Ban'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-09-20', 2024, 'trade', 'Agreement to Gradually Resume Seafood', 'Both sides agreed to independent monitoring and gradual resumption of imports.'
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-09-20' AND e.title = 'Agreement to Gradually Resume Seafood'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 371000000000, 0, 4, 0, 42
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 357000000000, 0, 6, 0, 40
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 318000000000, 0, 8, 0, 39
FROM country_relationships
WHERE country_a = 'CHN' AND country_b = 'JPN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: AUS-CHN (Australia - China)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'AUS', 'CHN', 'tense', 'Australia and China have a complex relationship defined by massive resource trade—China is Australia''s largest buyer of iron ore, LNG, and agricultural exports—paired with sharp strategic divergence.

Relations deteriorated sharply in 2020 after Canberra called for an independent inquiry into the origins of COVID-19 and banned Huawei from 5G networks, prompting Beijing to impose punitive tariffs on Australian wine, barley, coal, and lobsters.

Since 2022, diplomatic stabilization has led to the lifting of most trade restrictions and the resumption of ministerial dialogues, though Australia''s AUKUS submarine pact and Pacific Islands competition remain major sources of tension.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Australia-China Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-11-04: PM Albanese Visits Beijing","2024-03-29: Wine Tariffs Removed"]}', '{"alignment":"competitive_managed","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":false,"arms_trade_active":false,"notes":"Standard military-to-military channels."}',
  '{"bilateral_volume_2023_usd":229000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No direct territorial border disputes, though maritime friction exists in the South China Sea.","status":"settled"}', '{"level":"moderate","flashpoints":["Huawei 5G Ban","AUKUS Announcement Criticism"]}',
  '[]', '[{"date":"1972-12-21","event":"Diplomatic Relations Established","impact":"Australia and the PRC established formal diplomatic ties."},{"date":"2015-12-20","event":"ChAFTA Entered Into Force","impact":"China-Australia Free Trade Agreement eliminated tariffs on key exports."},{"date":"2018-08-23","event":"Huawei 5G Ban","impact":"Australia excluded Huawei and ZTE from its 5G telecommunications network."},{"date":"2020-05-19","event":"Chinese Tariffs on Australian Goods","impact":"Beijing imposed heavy tariffs on barley, wine, and other Australian exports."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1972-12-21', 1972, 'diplomatic', 'Diplomatic Relations Established', 'Australia and the PRC established formal diplomatic ties.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1972-12-21' AND e.title = 'Diplomatic Relations Established'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2015-12-20', 2015, 'trade', 'ChAFTA Entered Into Force', 'China-Australia Free Trade Agreement eliminated tariffs on key exports.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2015-12-20' AND e.title = 'ChAFTA Entered Into Force'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2018-08-23', 2018, 'diplomatic', 'Huawei 5G Ban', 'Australia excluded Huawei and ZTE from its 5G telecommunications network.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2018-08-23' AND e.title = 'Huawei 5G Ban'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2020-05-19', 2020, 'trade', 'Chinese Tariffs on Australian Goods', 'Beijing imposed heavy tariffs on barley, wine, and other Australian exports.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2020-05-19' AND e.title = 'Chinese Tariffs on Australian Goods'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-09-15', 2021, 'diplomatic', 'AUKUS Announcement Criticism', 'Beijing strongly condemned Australia’s nuclear-powered submarine pact.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-09-15' AND e.title = 'AUKUS Announcement Criticism'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-08-05', 2023, 'trade', 'Barley Tariffs Lifted', 'China lifted 80.5% tariffs on Australian barley following WTO mediation.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-08-05' AND e.title = 'Barley Tariffs Lifted'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-11-04', 2023, 'diplomatic', 'PM Albanese Visits Beijing', 'First visit by an Australian Prime Minister to China in seven years.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-11-04' AND e.title = 'PM Albanese Visits Beijing'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-03-29', 2024, 'trade', 'Wine Tariffs Removed', 'China lifted remaining anti-dumping tariffs on Australian wine.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-03-29' AND e.title = 'Wine Tariffs Removed'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 214000000000, 0, 1, 0, 38
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 220000000000, 0, 3, 0, 37
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 229000000000, 0, 7, 0, 38
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'CHN'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: DEU-RUS (Germany - Russia)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'DEU', 'RUS', 'hostile', 'Germany and Russia once maintained a deep energy and industrial partnership—epitomized by Ostpolitik and the Nord Stream pipelines—that made Germany Europe''s largest importer of Russian natural gas.

Following Russia''s full-scale invasion of Ukraine in February 2022, Berlin declared a historic Zeitenwende (turning point), halting Nord Stream 2, phasing out Russian fossil fuel imports, joining sweeping EU sanctions, and becoming Ukraine''s second-largest supplier of military aid.

Relations are now at their lowest point since the Cold War, marked by diplomatic expulsions, cyberattacks, and Moscow''s designation of Germany as an unfriendly state.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Germany-Russia Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-04-22: Mass Diplomatic Expulsions","2024-05-03: Cyberattack Attribution"]}', '{"alignment":"adversarial","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":false,"arms_trade_active":false,"notes":"Chancellor Scholz announced €100B defense fund and weapons for Ukraine."}',
  '{"bilateral_volume_2023_usd":10000000000,"trend":"contracting","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial border disputes.","status":"settled"}', '{"level":"high","flashpoints":["Crimea Sanctions Imposed","Nord Stream 2 Halted","Nord Stream Sabotage","Cyberattack Attribution"]}',
  '[{"year":1990,"name":"Two Plus Four Treaty","summary":"Paved the way for German reunification with Soviet consent."}]', '[{"date":"1990-09-12","event":"Two Plus Four Treaty","impact":"Paved the way for German reunification with Soviet consent."},{"date":"2011-11-08","event":"Nord Stream 1 Operational","impact":"Direct Baltic Sea gas pipeline from Russia to Germany began operations."},{"date":"2014-03-17","event":"Crimea Sanctions Imposed","impact":"Germany backed EU sanctions after Russia annexed Crimea."},{"date":"2022-02-22","event":"Nord Stream 2 Halted","impact":"Berlin suspended certification of Nord Stream 2 ahead of Ukraine invasion."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1990-09-12', 1990, 'treaty', 'Two Plus Four Treaty', 'Paved the way for German reunification with Soviet consent.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1990-09-12' AND e.title = 'Two Plus Four Treaty'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2011-11-08', 2011, 'trade', 'Nord Stream 1 Operational', 'Direct Baltic Sea gas pipeline from Russia to Germany began operations.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2011-11-08' AND e.title = 'Nord Stream 1 Operational'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2014-03-17', 2014, 'diplomatic', 'Crimea Sanctions Imposed', 'Germany backed EU sanctions after Russia annexed Crimea.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2014-03-17' AND e.title = 'Crimea Sanctions Imposed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-02-22', 2022, 'diplomatic', 'Nord Stream 2 Halted', 'Berlin suspended certification of Nord Stream 2 ahead of Ukraine invasion.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-02-22' AND e.title = 'Nord Stream 2 Halted'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-02-27', 2022, 'defence', 'Zeitenwende Speech', 'Chancellor Scholz announced €100B defense fund and weapons for Ukraine.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-02-27' AND e.title = 'Zeitenwende Speech'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-09-26', 2022, 'diplomatic', 'Nord Stream Sabotage', 'Underwater explosions ruptured Nord Stream 1 and 2 pipelines.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-09-26' AND e.title = 'Nord Stream Sabotage'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-04-22', 2023, 'diplomatic', 'Mass Diplomatic Expulsions', 'Both countries expelled dozens of diplomats in tit-for-tat moves.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-04-22' AND e.title = 'Mass Diplomatic Expulsions'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-05-03', 2024, 'diplomatic', 'Cyberattack Attribution', 'Germany blamed Russian APT28 for cyberattacks on SPD and defense firms.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-05-03' AND e.title = 'Cyberattack Attribution'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 59000000000, 0, 5, 0, 22
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 38000000000, 0, 1, 0, 12
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 10000000000, 0, 0, 0, 10
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: FRA-RUS (France - Russia)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'FRA', 'RUS', 'hostile', 'France and Russia historically maintained a distinct diplomatic dialogue, with Paris often seeking strategic autonomy and a European security architecture that engaged Moscow.

That approach collapsed after Russia''s 2022 invasion of Ukraine. France has since supplied Ukraine with CAESAR howitzers, SCALP long-range missiles, and Mirage 2000 fighter jets, while supporting strict EU sanctions.

Tensions have also escalated in Africa, where Russian Wagner/Africa Corps mercenaries have displaced French military presence in Mali, Burkina Faso, and Niger, alongside French accusations of Russian disinformation and cyber operations.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["France-Russia Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2024-02-16: France-Ukraine Security Agreement","2024-06-06: Mirage 2000-5 Fighter Pledge"]}', '{"alignment":"adversarial","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":false,"arms_trade_active":false,"notes":"France halted delivery of two Mistral amphibious ships after Crimea annexation."}',
  '{"bilateral_volume_2023_usd":6000000000,"trend":"contracting","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial border disputes.","status":"settled"}', '{"level":"high","flashpoints":["Sahel Influence Clash"]}',
  '[{"year":1992,"name":"Franco-Russian Treaty of Entente","summary":"Established post-Soviet diplomatic and cooperation framework."},{"year":2024,"name":"France-Ukraine Security Agreement","summary":"Signed 10-year bilateral security pact with €3B in annual aid."}]', '[{"date":"1992-02-07","event":"Franco-Russian Treaty of Entente","impact":"Established post-Soviet diplomatic and cooperation framework."},{"date":"2014-11-25","event":"Mistral Warship Sale Suspended","impact":"France halted delivery of two Mistral amphibious ships after Crimea annexation."},{"date":"2022-02-07","event":"Macron-Putin Kremlin Talks","impact":"Last-ditch diplomatic effort in Moscow before Ukraine invasion."},{"date":"2022-04-22","event":"CAESAR Howitzers Sent to Ukraine","impact":"France began supplying heavy artillery to Ukrainian forces."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1992-02-07', 1992, 'treaty', 'Franco-Russian Treaty of Entente', 'Established post-Soviet diplomatic and cooperation framework.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1992-02-07' AND e.title = 'Franco-Russian Treaty of Entente'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2014-11-25', 2014, 'defence', 'Mistral Warship Sale Suspended', 'France halted delivery of two Mistral amphibious ships after Crimea annexation.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2014-11-25' AND e.title = 'Mistral Warship Sale Suspended'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-02-07', 2022, 'diplomatic', 'Macron-Putin Kremlin Talks', 'Last-ditch diplomatic effort in Moscow before Ukraine invasion.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-02-07' AND e.title = 'Macron-Putin Kremlin Talks'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-04-22', 2022, 'defence', 'CAESAR Howitzers Sent to Ukraine', 'France began supplying heavy artillery to Ukrainian forces.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-04-22' AND e.title = 'CAESAR Howitzers Sent to Ukraine'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-07-11', 2023, 'defence', 'SCALP Long-Range Missiles Supplied', 'Paris announced delivery of long-range cruise missiles to Kyiv.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-07-11' AND e.title = 'SCALP Long-Range Missiles Supplied'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-08-15', 2023, 'diplomatic', 'Sahel Influence Clash', 'French forces withdrew from Niger amid rising Russian Africa Corps presence.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-08-15' AND e.title = 'Sahel Influence Clash'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-02-16', 2024, 'treaty', 'France-Ukraine Security Agreement', 'Signed 10-year bilateral security pact with €3B in annual aid.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-02-16' AND e.title = 'France-Ukraine Security Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-06-06', 2024, 'defence', 'Mirage 2000-5 Fighter Pledge', 'Macron announced transfer of Mirage jets and pilot training for Ukraine.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-06-06' AND e.title = 'Mirage 2000-5 Fighter Pledge'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 20000000000, 0, 4, 0, 24
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 14000000000, 0, 2, 0, 13
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 6000000000, 0, 0, 0, 11
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'RUS'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: FRA-GBR (France - United Kingdom)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'FRA', 'GBR', 'allied', 'France and the United Kingdom are nuclear-armed NATO allies and permanent members of the UN Security Council, bound by the 1904 Entente Cordiale and the 2010 Lancaster House Treaties on defense and nuclear cooperation.

Although post-Brexit disputes over fishing rights and small-boat Channel crossings strained ties between 2016 and 2022, the 2023 UK-France Summit marked a decisive reset, restoring high-level defense, energy, and border-security coordination.

Both nations are leading European supporters of Ukraine, jointly supplying Storm Shadow/SCALP cruise missiles and coordinating NATO''s eastern flank deterrence.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["France-United Kingdom Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-05-11: Joint Storm Shadow/SCALP Aid","2024-07-18: European Political Community Summit"]}', '{"alignment":"treaty_ally","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN","G20/OECD/NATO/Quad"]}', '{"pact_type":"Mutual Defense / Strategic Pact","joint_exercises":true,"arms_trade_active":true,"notes":"Coordinated delivery of long-range cruise missiles to Ukraine."}',
  '{"bilateral_volume_2023_usd":124000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"Minor maritime fishing-rights friction around Jersey, resolved via Brexit TCA mechanisms.","status":"settled"}', '{"level":"low","flashpoints":["Brexit Transition","Jersey Fishing Dispute"]}',
  '[{"year":1904,"name":"Entente Cordiale Signed","summary":"Ended centuries of rivalry and laid the foundation for modern alliance."},{"year":2010,"name":"Lancaster House Treaties","summary":"Established deep defense, nuclear testing, and joint force cooperation."}]', '[{"date":"1904-04-08","event":"Entente Cordiale Signed","impact":"Ended centuries of rivalry and laid the foundation for modern alliance."},{"date":"1994-05-06","event":"Channel Tunnel Opened","impact":"Connected UK and France by high-speed rail link."},{"date":"2010-11-02","event":"Lancaster House Treaties","impact":"Established deep defense, nuclear testing, and joint force cooperation."},{"date":"2020-01-31","event":"Brexit Transition","impact":"UK formally left the European Union, reshaping trade and border rules."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1904-04-08', 1904, 'treaty', 'Entente Cordiale Signed', 'Ended centuries of rivalry and laid the foundation for modern alliance.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1904-04-08' AND e.title = 'Entente Cordiale Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1994-05-06', 1994, 'trade', 'Channel Tunnel Opened', 'Connected UK and France by high-speed rail link.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1994-05-06' AND e.title = 'Channel Tunnel Opened'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2010-11-02', 2010, 'treaty', 'Lancaster House Treaties', 'Established deep defense, nuclear testing, and joint force cooperation.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2010-11-02' AND e.title = 'Lancaster House Treaties'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2020-01-31', 2020, 'diplomatic', 'Brexit Transition', 'UK formally left the European Union, reshaping trade and border rules.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2020-01-31' AND e.title = 'Brexit Transition'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-05-06', 2021, 'diplomatic', 'Jersey Fishing Dispute', 'Brief maritime standoff over post-Brexit fishing licenses.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-05-06' AND e.title = 'Jersey Fishing Dispute'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-03-10', 2023, 'diplomatic', 'Paris UK-France Summit', 'Reset bilateral ties with €540M Channel migration & defense pact.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-03-10' AND e.title = 'Paris UK-France Summit'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-05-11', 2023, 'defence', 'Joint Storm Shadow/SCALP Aid', 'Coordinated delivery of long-range cruise missiles to Ukraine.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-05-11' AND e.title = 'Joint Storm Shadow/SCALP Aid'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-07-18', 2024, 'diplomatic', 'European Political Community Summit', 'Starmer and Macron reaffirmed defense and energy security pact at Blenheim.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-07-18' AND e.title = 'European Political Community Summit'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 108000000000, 1100000000, 16, 10, 89
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 118000000000, 1300000000, 18, 12, 90
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 124000000000, 1500000000, 22, 14, 91
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: DEU-GBR (Germany - United Kingdom)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'DEU', 'GBR', 'allied', 'Germany and the United Kingdom are Europe''s two largest defense spenders and key NATO allies, sharing deep industrial, financial, and security ties.

Following Brexit, bilateral relations focused on stabilizing trade under the EU-UK Trade and Cooperation Agreement. Russia''s invasion of Ukraine catalyzed closer defense alignment, culminating in the landmark October 2024 Trinity House Agreement—the first comprehensive bilateral defense pact between London and Berlin.

The pact covers joint development of deep-precision strike weapons, German P-8A Poseidon patrols from Scotland, and Rheinmetall artillery manufacturing in the UK.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Germany-United Kingdom Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2024-08-28: Starmer Visits Berlin","2024-10-23: Trinity House Agreement"]}', '{"alignment":"treaty_ally","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN","G20/OECD/NATO/Quad"]}', '{"pact_type":"Mutual Defense / Strategic Pact","joint_exercises":true,"arms_trade_active":true,"notes":"Cooperated on European air-defense and Ukraine artillery support."}',
  '{"bilateral_volume_2023_usd":155000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial or maritime border disputes.","status":"settled"}', '{"level":"low","flashpoints":[]}',
  '[{"year":1955,"name":"West Germany Joins NATO","summary":"Anchored UK-German collective defense in Europe."},{"year":2024,"name":"Trinity House Agreement","summary":"Signed historic bilateral defense pact covering missiles, drones, and NATO patrols."}]', '[{"date":"1955-05-05","event":"West Germany Joins NATO","impact":"Anchored UK-German collective defense in Europe."},{"date":"2010-11-02","event":"UK-Germany Strategic Dialogue","impact":"Expanded bilateral foreign and economic policy coordination."},{"date":"2020-12-24","event":"EU-UK Trade and Cooperation Agreement","impact":"Preserved tariff-free goods trade post-Brexit."},{"date":"2021-06-30","event":"Joint Foreign Policy Declaration","impact":"Committed to regular cabinet-level bilateral consultations."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1955-05-05', 1955, 'treaty', 'West Germany Joins NATO', 'Anchored UK-German collective defense in Europe.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1955-05-05' AND e.title = 'West Germany Joins NATO'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2010-11-02', 2010, 'diplomatic', 'UK-Germany Strategic Dialogue', 'Expanded bilateral foreign and economic policy coordination.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2010-11-02' AND e.title = 'UK-Germany Strategic Dialogue'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2020-12-24', 2020, 'trade', 'EU-UK Trade and Cooperation Agreement', 'Preserved tariff-free goods trade post-Brexit.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2020-12-24' AND e.title = 'EU-UK Trade and Cooperation Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-06-30', 2021, 'diplomatic', 'Joint Foreign Policy Declaration', 'Committed to regular cabinet-level bilateral consultations.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-06-30' AND e.title = 'Joint Foreign Policy Declaration'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-03-29', 2023, 'defence', 'Joint Sky Sabre / Air Defense', 'Cooperated on European air-defense and Ukraine artillery support.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-03-29' AND e.title = 'Joint Sky Sabre / Air Defense'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-04-24', 2024, 'defence', 'Berlin Defense Partnership Pledge', 'Sunak and Scholz agreed on joint remote-controlled howitzer development.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-04-24' AND e.title = 'Berlin Defense Partnership Pledge'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-08-28', 2024, 'diplomatic', 'Starmer Visits Berlin', 'Launched negotiations on a comprehensive bilateral cooperation treaty.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-08-28' AND e.title = 'Starmer Visits Berlin'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-10-23', 2024, 'treaty', 'Trinity House Agreement', 'Signed historic bilateral defense pact covering missiles, drones, and NATO patrols.'
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-10-23' AND e.title = 'Trinity House Agreement'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 142000000000, 900000000, 15, 9, 88
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 151000000000, 1200000000, 17, 11, 89
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 155000000000, 1600000000, 21, 13, 90
FROM country_relationships
WHERE country_a = 'DEU' AND country_b = 'GBR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: AUS-IND (Australia - India)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'AUS', 'IND', 'friendly', 'Australia and India have elevated their relationship into a Comprehensive Strategic Partnership, driven by shared democratic values, Quad membership, and converging Indo-Pacific security interests.

In 2022, the two countries signed the Economic Cooperation and Trade Agreement (ECTA), eliminating tariffs on over 85% of Australian exports to India and boosting bilateral trade in coal, critical minerals, education, and IT services.

Defense cooperation has expanded rapidly through Malabar naval exercises, mutual logistics support (MLSA), and regular 2+2 Foreign and Defense Ministerial dialogues.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Australia-India Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-05-24: PM Modi Visits Sydney","2024-11-19: 2nd India-Australia Annual Summit"]}', '{"alignment":"strategic_partner","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"Defense Cooperation & Exercises","joint_exercises":true,"arms_trade_active":true,"notes":"All four Quad navies conducted joint exercises in the Indian Ocean."}',
  '{"bilateral_volume_2023_usd":29000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial or maritime border disputes.","status":"settled"}', '{"level":"low","flashpoints":[]}',
  '[{"year":2014,"name":"Civil Nuclear Cooperation Agreement","summary":"Enabled Australian uranium exports to India for civil power."},{"year":2020,"name":"Comprehensive Strategic Partnership","summary":"Signed Mutual Logistics Support Agreement (MLSA) at virtual summit."}]', '[{"date":"2009-11-12","event":"Strategic Partnership Established","impact":"Elevated bilateral ties during PM Rudd visit to New Delhi."},{"date":"2014-09-05","event":"Civil Nuclear Cooperation Agreement","impact":"Enabled Australian uranium exports to India for civil power."},{"date":"2020-06-04","event":"Comprehensive Strategic Partnership","impact":"Signed Mutual Logistics Support Agreement (MLSA) at virtual summit."},{"date":"2020-11-03","event":"Australia Rejoins Malabar Exercise","impact":"All four Quad navies conducted joint exercises in the Indian Ocean."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2009-11-12', 2009, 'diplomatic', 'Strategic Partnership Established', 'Elevated bilateral ties during PM Rudd visit to New Delhi.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2009-11-12' AND e.title = 'Strategic Partnership Established'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2014-09-05', 2014, 'treaty', 'Civil Nuclear Cooperation Agreement', 'Enabled Australian uranium exports to India for civil power.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2014-09-05' AND e.title = 'Civil Nuclear Cooperation Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2020-06-04', 2020, 'treaty', 'Comprehensive Strategic Partnership', 'Signed Mutual Logistics Support Agreement (MLSA) at virtual summit.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2020-06-04' AND e.title = 'Comprehensive Strategic Partnership'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2020-11-03', 2020, 'defence', 'Australia Rejoins Malabar Exercise', 'All four Quad navies conducted joint exercises in the Indian Ocean.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2020-11-03' AND e.title = 'Australia Rejoins Malabar Exercise'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-04-02', 2022, 'trade', 'IndAus ECTA Signed', 'Signed interim free trade agreement reducing tariffs on key goods.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-04-02' AND e.title = 'IndAus ECTA Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-12-29', 2022, 'trade', 'ECTA Entered Into Force', 'Bilateral trade surged following tariff reductions.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-12-29' AND e.title = 'ECTA Entered Into Force'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-05-24', 2023, 'diplomatic', 'PM Modi Visits Sydney', 'Signed migration, mobility, and green hydrogen taskforce agreements.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-05-24' AND e.title = 'PM Modi Visits Sydney'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-11-19', 2024, 'summit', '2nd India-Australia Annual Summit', 'Expanded renewable energy and defense industry collaboration.'
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-11-19' AND e.title = '2nd India-Australia Annual Summit'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 24000000000, 100000000, 10, 6, 62
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 27000000000, 200000000, 14, 8, 64
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 29000000000, 200000000, 16, 10, 65
FROM country_relationships
WHERE country_a = 'AUS' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: FRA-IND (France - India)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'FRA', 'IND', 'allied', 'France was the first Western nation to establish a Strategic Partnership with India in 1998 and has remained New Delhi''s most reliable European defense and aerospace partner—notably refusing to sanction India after its 1998 nuclear tests.

Under the Horizon 2047 roadmap adopted in 2023, both nations are co-developing jet engines, Scorpène submarines, and Rafale fighter jets, while cooperating closely on space launch systems, civil nuclear energy (Jaitapur), and Indo-Pacific maritime security.

Politically, France consistently supports India''s bid for a permanent seat on the UN Security Council and collaborates with India on the International Solar Alliance.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["France-India Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2024-01-26: Macron Chief Guest at Republic Day","2024-07-26: AI & Digital Infrastructure Pact"]}', '{"alignment":"treaty_ally","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN","G20/OECD/NATO/Quad"]}', '{"pact_type":"Mutual Defense / Strategic Pact","joint_exercises":true,"arms_trade_active":true,"notes":"Signed €7.8B intergovernmental agreement for Rafale jets."}',
  '{"bilateral_volume_2023_usd":16000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial or maritime border disputes.","status":"settled"}', '{"level":"low","flashpoints":[]}',
  '[{"year":1998,"name":"Strategic Partnership Established","summary":"France became India’s first Western strategic partner."},{"year":2008,"name":"Civil Nuclear Cooperation Pact","summary":"First nuclear cooperation agreement signed after NSG waiver."},{"year":2023,"name":"Horizon 2047 Roadmap Adopted","summary":"PM Modi guest of honor at Bastille Day; agreed on 26 Rafale-M & 3 Scorpènes."}]', '[{"date":"1998-01-26","event":"Strategic Partnership Established","impact":"France became India’s first Western strategic partner."},{"date":"2008-09-30","event":"Civil Nuclear Cooperation Pact","impact":"First nuclear cooperation agreement signed after NSG waiver."},{"date":"2015-11-30","event":"International Solar Alliance Launched","impact":"PM Modi and President Hollande co-launched ISA at COP21."},{"date":"2016-09-23","event":"36 Rafale Fighter Jet Deal","impact":"Signed €7.8B intergovernmental agreement for Rafale jets."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1998-01-26', 1998, 'treaty', 'Strategic Partnership Established', 'France became India’s first Western strategic partner.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1998-01-26' AND e.title = 'Strategic Partnership Established'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2008-09-30', 2008, 'treaty', 'Civil Nuclear Cooperation Pact', 'First nuclear cooperation agreement signed after NSG waiver.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2008-09-30' AND e.title = 'Civil Nuclear Cooperation Pact'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2015-11-30', 2015, 'summit', 'International Solar Alliance Launched', 'PM Modi and President Hollande co-launched ISA at COP21.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2015-11-30' AND e.title = 'International Solar Alliance Launched'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2016-09-23', 2016, 'defence', '36 Rafale Fighter Jet Deal', 'Signed €7.8B intergovernmental agreement for Rafale jets.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2016-09-23' AND e.title = '36 Rafale Fighter Jet Deal'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2018-03-10', 2018, 'defence', 'Reciprocal Logistics Support Pact', 'Opened naval bases to each other’s fleets across the Indo-Pacific.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2018-03-10' AND e.title = 'Reciprocal Logistics Support Pact'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-07-14', 2023, 'treaty', 'Horizon 2047 Roadmap Adopted', 'PM Modi guest of honor at Bastille Day; agreed on 26 Rafale-M & 3 Scorpènes.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-07-14' AND e.title = 'Horizon 2047 Roadmap Adopted'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-01-26', 2024, 'diplomatic', 'Macron Chief Guest at Republic Day', 'Signed defense space partnership and helicopter assembly line deal.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-01-26' AND e.title = 'Macron Chief Guest at Republic Day'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-07-26', 2024, 'summit', 'AI & Digital Infrastructure Pact', 'Expanded joint AI governance and UPI payment acceptance in France.'
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-07-26' AND e.title = 'AI & Digital Infrastructure Pact'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 14000000000, 1800000000, 12, 7, 68
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 15000000000, 2100000000, 15, 8, 70
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 16000000000, 2400000000, 17, 9, 71
FROM country_relationships
WHERE country_a = 'FRA' AND country_b = 'IND'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: ARG-BRA (Argentina - Brazil)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'ARG', 'BRA', 'friendly', 'Argentina and Brazil are South America''s two largest economies and the founding pillars of Mercosur. Since transitioning to democracy in the 1980s, the two neighbors replaced decades of military rivalry with deep economic integration and nuclear transparency through ABACC.

Brazil is Argentina''s largest trading partner, with deeply integrated automotive, agricultural, and energy supply chains.

Although ideological differences between Presidents Javier Milei and Luiz Inácio Lula da Silva have created periodic diplomatic friction since late 2023, pragmatic trade, Mercosur negotiations, and energy infrastructure ties remain intact.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Argentina-Brazil Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-12-10: Ideological Friction Under Milei","2024-11-18: Vaca Muerta Gas Pipeline MOU"]}', '{"alignment":"strategic_partner","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"Defense Cooperation & Exercises","joint_exercises":true,"arms_trade_active":true,"notes":"Standard military-to-military channels."}',
  '{"bilateral_volume_2023_usd":28000000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial border disputes; minor historical maritime delimitation resolved.","status":"settled"}', '{"level":"low","flashpoints":["Ideological Friction Under Milei"]}',
  '[{"year":1985,"name":"Declaration of Iguaçu","summary":"Launched bilateral economic integration and nuclear confidence-building."},{"year":1991,"name":"Treaty of Asunción (Mercosur)","summary":"Co-founded the Southern Common Market trade bloc."},{"year":1991,"name":"ABACC Nuclear Agency Created","summary":"Established bilateral nuclear inspection agency renouncing nuclear weapons."}]', '[{"date":"1985-11-30","event":"Declaration of Iguaçu","impact":"Launched bilateral economic integration and nuclear confidence-building."},{"date":"1991-03-26","event":"Treaty of Asunción (Mercosur)","impact":"Co-founded the Southern Common Market trade bloc."},{"date":"1991-07-18","event":"ABACC Nuclear Agency Created","impact":"Established bilateral nuclear inspection agency renouncing nuclear weapons."},{"date":"2003-10-16","event":"Buenos Aires Consensus","impact":"Deepened political and infrastructure integration across South America."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1985-11-30', 1985, 'treaty', 'Declaration of Iguaçu', 'Launched bilateral economic integration and nuclear confidence-building.'
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1985-11-30' AND e.title = 'Declaration of Iguaçu'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1991-03-26', 1991, 'treaty', 'Treaty of Asunción (Mercosur)', 'Co-founded the Southern Common Market trade bloc.'
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1991-03-26' AND e.title = 'Treaty of Asunción (Mercosur)'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1991-07-18', 1991, 'treaty', 'ABACC Nuclear Agency Created', 'Established bilateral nuclear inspection agency renouncing nuclear weapons.'
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1991-07-18' AND e.title = 'ABACC Nuclear Agency Created'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2003-10-16', 2003, 'diplomatic', 'Buenos Aires Consensus', 'Deepened political and infrastructure integration across South America.'
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2003-10-16' AND e.title = 'Buenos Aires Consensus'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2019-06-28', 2019, 'trade', 'Mercosur-EU Trade Deal Agreed', 'Reached political agreement on landmark trans-Atlantic trade pact.'
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2019-06-28' AND e.title = 'Mercosur-EU Trade Deal Agreed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-01-23', 2023, 'diplomatic', 'CELAC Summit & Currency Talks', 'Discussed common South American settlement unit and energy links.'
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-01-23' AND e.title = 'CELAC Summit & Currency Talks'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-12-10', 2023, 'diplomatic', 'Ideological Friction Under Milei', 'Political tensions rose following inauguration of President Javier Milei.'
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-12-10' AND e.title = 'Ideological Friction Under Milei'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-11-18', 2024, 'trade', 'Vaca Muerta Gas Pipeline MOU', 'Signed agreement to export Argentine shale gas to Brazil.'
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-11-18' AND e.title = 'Vaca Muerta Gas Pipeline MOU'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 26000000000, 50000000, 10, 4, 74
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 29000000000, 50000000, 12, 4, 73
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 28000000000, 50000000, 9, 3, 68
FROM country_relationships
WHERE country_a = 'ARG' AND country_b = 'BRA'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: IRN-SAU (Iran - Saudi Arabia)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'IRN', 'SAU', 'tense', 'Iran and Saudi Arabia have long competed for geopolitical and religious leadership in the Middle East, backing opposing sides in proxy conflicts across Yemen, Syria, Lebanon, and Iraq.

Diplomatic ties were severed in 2016 after attacks on Saudi diplomatic missions in Iran. However, in March 2023, China brokered a landmark détente in Beijing, leading to the reopening of embassies in Riyadh and Tehran.

While direct diplomatic channels remain open and de-escalation efforts continue, deep mistrust persists over Iran''s nuclear program, Houthi Red Sea attacks, and the broader regional conflict following the October 2023 Gaza war.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Iran-Saudi Arabia Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-06-06: Iranian Embassy Reopens in Riyadh","2024-10-09: Regional De-escalation Talks"]}', '{"alignment":"competitive_managed","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":false,"arms_trade_active":false,"notes":"Standard military-to-military channels."}',
  '{"bilateral_volume_2023_usd":300000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No land border disputes; maritime median-line delimitation in the Persian Gulf.","status":"settled"}', '{"level":"moderate","flashpoints":["Yemen Intervention Begins","Diplomatic Ties Severed","Abqaiq-Khurais Oil Attacks"]}',
  '[{"year":2001,"name":"Bilateral Security Agreement","summary":"Signed cooperation pact on border security and counter-narcotics."},{"year":2023,"name":"Beijing Rapprochement Deal","summary":"China brokered agreement to restore diplomatic relations within two months."}]', '[{"date":"2001-04-17","event":"Bilateral Security Agreement","impact":"Signed cooperation pact on border security and counter-narcotics."},{"date":"2015-03-26","event":"Yemen Intervention Begins","impact":"Saudi-led coalition intervened against Iran-backed Houthi forces."},{"date":"2016-01-03","event":"Diplomatic Ties Severed","impact":"Riyadh cut ties after protesters stormed Saudi embassy in Tehran."},{"date":"2019-09-14","event":"Abqaiq-Khurais Oil Attacks","impact":"Drone/missile strikes temporarily halved Saudi oil output."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2001-04-17', 2001, 'treaty', 'Bilateral Security Agreement', 'Signed cooperation pact on border security and counter-narcotics.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2001-04-17' AND e.title = 'Bilateral Security Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2015-03-26', 2015, 'diplomatic', 'Yemen Intervention Begins', 'Saudi-led coalition intervened against Iran-backed Houthi forces.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2015-03-26' AND e.title = 'Yemen Intervention Begins'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2016-01-03', 2016, 'diplomatic', 'Diplomatic Ties Severed', 'Riyadh cut ties after protesters stormed Saudi embassy in Tehran.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2016-01-03' AND e.title = 'Diplomatic Ties Severed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2019-09-14', 2019, 'diplomatic', 'Abqaiq-Khurais Oil Attacks', 'Drone/missile strikes temporarily halved Saudi oil output.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2019-09-14' AND e.title = 'Abqaiq-Khurais Oil Attacks'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-04-09', 2021, 'diplomatic', 'Baghdad Exploratory Talks', 'Iraq hosted secret bilateral intelligence talks to reduce tensions.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-04-09' AND e.title = 'Baghdad Exploratory Talks'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-03-10', 2023, 'treaty', 'Beijing Rapprochement Deal', 'China brokered agreement to restore diplomatic relations within two months.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-03-10' AND e.title = 'Beijing Rapprochement Deal'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-06-06', 2023, 'diplomatic', 'Iranian Embassy Reopens in Riyadh', 'Officially restored diplomatic missions after seven-year freeze.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-06-06' AND e.title = 'Iranian Embassy Reopens in Riyadh'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-10-09', 2024, 'diplomatic', 'Regional De-escalation Talks', 'Foreign ministers met in Riyadh amid Israel-Iran-Lebanon escalation.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-10-09' AND e.title = 'Regional De-escalation Talks'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 100000000, 0, 0, 0, 51
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 100000000, 0, 0, 0, 52
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 300000000, 0, 6, 0, 56
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'SAU'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: ISR-PSE (Israel - Palestine)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'ISR', 'PSE', 'at_war', 'The Israeli-Palestinian conflict is one of the world''s most protracted territorial and political disputes, centered on sovereignty, borders, Jerusalem, refugees, and security.

The 1993–1995 Oslo Accords established the Palestinian Authority with limited self-governance in parts of the West Bank, while Hamas took control of the Gaza Strip in 2007, leading to an Israeli-Egyptian blockade and recurring wars.

On October 7, 2023, Hamas-led militants launched a deadly cross-border attack on southern Israel, triggering an ongoing full-scale war in Gaza, massive humanitarian devastation, and escalated violence across the West Bank.',
  '{"embassies":true,"ambassador_level":"downgraded_or_suspended","bilateral_forums":["Israel-Palestine Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-10-07: October 7 Attack & Gaza War","2024-05-24: ICJ Provisional Measures Order"]}', '{"alignment":"adversarial","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":false,"arms_trade_active":false,"notes":"Standard military-to-military channels."}',
  '{"bilateral_volume_2023_usd":3100000000,"trend":"contracting","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":true,"description":"Core territorial dispute over the West Bank, East Jerusalem, and Gaza Strip.","status":"active_conflict"}', '{"level":"critical","flashpoints":["Hamas Takeover of Gaza","2014 Gaza War","2021 Gaza-Israel Escalation","October 7 Attack & Gaza War"]}',
  '[{"year":1993,"name":"Oslo I Accord Signed","summary":"Mutual recognition between Israel and PLO; created Palestinian Authority."},{"year":1995,"name":"Oslo II Interim Agreement","summary":"Divided West Bank into Areas A, B, and C."}]', '[{"date":"1993-09-13","event":"Oslo I Accord Signed","impact":"Mutual recognition between Israel and PLO; created Palestinian Authority."},{"date":"1995-09-28","event":"Oslo II Interim Agreement","impact":"Divided West Bank into Areas A, B, and C."},{"date":"2005-08-15","event":"Israeli Disengagement from Gaza","impact":"Israel withdrew settlements and troops from Gaza Strip."},{"date":"2007-06-14","event":"Hamas Takeover of Gaza","impact":"Split Palestinian governance between West Bank PA and Gaza Hamas."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1993-09-13', 1993, 'treaty', 'Oslo I Accord Signed', 'Mutual recognition between Israel and PLO; created Palestinian Authority.'
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1993-09-13' AND e.title = 'Oslo I Accord Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1995-09-28', 1995, 'treaty', 'Oslo II Interim Agreement', 'Divided West Bank into Areas A, B, and C.'
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1995-09-28' AND e.title = 'Oslo II Interim Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2005-08-15', 2005, 'diplomatic', 'Israeli Disengagement from Gaza', 'Israel withdrew settlements and troops from Gaza Strip.'
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2005-08-15' AND e.title = 'Israeli Disengagement from Gaza'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2007-06-14', 2007, 'diplomatic', 'Hamas Takeover of Gaza', 'Split Palestinian governance between West Bank PA and Gaza Hamas.'
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2007-06-14' AND e.title = 'Hamas Takeover of Gaza'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2014-07-08', 2014, 'diplomatic', '2014 Gaza War', 'Seven-week conflict between Israel and Hamas in Gaza.'
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2014-07-08' AND e.title = '2014 Gaza War'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-05-10', 2021, 'diplomatic', '2021 Gaza-Israel Escalation', '11-day conflict triggered by Jerusalem tensions and rocket fire.'
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-05-10' AND e.title = '2021 Gaza-Israel Escalation'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-10-07', 2023, 'diplomatic', 'October 7 Attack & Gaza War', 'Hamas attack on southern Israel sparked ongoing full-scale war in Gaza.'
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-10-07' AND e.title = 'October 7 Attack & Gaza War'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-05-24', 2024, 'diplomatic', 'ICJ Provisional Measures Order', 'International Court of Justice ordered halt to Rafah military offensive.'
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-05-24' AND e.title = 'ICJ Provisional Measures Order'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 4200000000, 0, 2, 0, 5
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 4500000000, 0, 1, 0, 4
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 3100000000, 0, 0, 0, 3
FROM country_relationships
WHERE country_a = 'ISR' AND country_b = 'PSE'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: GRC-TUR (Greece - Turkey)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'GRC', 'TUR', 'tense', 'Greece and Turkey are both NATO allies, yet their bilateral relationship has been shaped for decades by Aegean Sea maritime boundary disputes, airspace violations, the status of Cyprus, and Eastern Mediterranean energy exploration.

Tensions peaked in 2020 over Turkish seismic survey vessels in contested waters. However, following devastating earthquakes in Turkey in February 2023, Greece''s rapid humanitarian aid catalyzed "earthquake diplomacy."

In December 2023, both countries signed the Athens Declaration on Friendly Relations and Good-Neighbourliness, establishing a positive agenda on trade, tourism, and migration while keeping core sovereignty disputes managed.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Greece-Turkey Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2023-12-07: Athens Declaration Signed","2024-05-13: Mitsotakis Visits Ankara"]}', '{"alignment":"competitive_managed","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":true,"arms_trade_active":false,"notes":"Standard military-to-military channels."}',
  '{"bilateral_volume_2023_usd":5900000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":true,"description":"Disputed maritime boundaries, continental shelf, and airspace in the Aegean and Eastern Mediterranean.","status":"managed_or_contested"}', '{"level":"moderate","flashpoints":["Cyprus Crisis","Imia/Kardak Crisis","Oruç Reis Maritime Standoff"]}',
  '[{"year":1952,"name":"Both Join NATO","summary":"Greece and Turkey entered NATO together for collective defense."},{"year":2016,"name":"EU-Turkey Migration Statement","summary":"Managed irregular migration flows across the Aegean Sea."},{"year":2023,"name":"Athens Declaration Signed","summary":"Erdogan and Mitsotakis pledged non-escalation and €10B trade target."}]', '[{"date":"1952-02-18","event":"Both Join NATO","impact":"Greece and Turkey entered NATO together for collective defense."},{"date":"1974-07-20","event":"Cyprus Crisis","impact":"Turkish intervention in Cyprus deepened long-term bilateral rift."},{"date":"1996-01-31","event":"Imia/Kardak Crisis","impact":"Naval standoff over uninhabited Aegean islets nearly sparked war."},{"date":"2016-03-18","event":"EU-Turkey Migration Statement","impact":"Managed irregular migration flows across the Aegean Sea."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1952-02-18', 1952, 'treaty', 'Both Join NATO', 'Greece and Turkey entered NATO together for collective defense.'
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1952-02-18' AND e.title = 'Both Join NATO'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1974-07-20', 1974, 'diplomatic', 'Cyprus Crisis', 'Turkish intervention in Cyprus deepened long-term bilateral rift.'
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1974-07-20' AND e.title = 'Cyprus Crisis'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1996-01-31', 1996, 'diplomatic', 'Imia/Kardak Crisis', 'Naval standoff over uninhabited Aegean islets nearly sparked war.'
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1996-01-31' AND e.title = 'Imia/Kardak Crisis'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2016-03-18', 2016, 'treaty', 'EU-Turkey Migration Statement', 'Managed irregular migration flows across the Aegean Sea.'
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2016-03-18' AND e.title = 'EU-Turkey Migration Statement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2020-08-10', 2020, 'diplomatic', 'Oruç Reis Maritime Standoff', 'Turkish energy exploration vessel sparked naval mobilization.'
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2020-08-10' AND e.title = 'Oruç Reis Maritime Standoff'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-02-06', 2023, 'diplomatic', 'Earthquake Diplomacy', 'Greece sent immediate rescue teams to Turkey, thawing bilateral ties.'
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-02-06' AND e.title = 'Earthquake Diplomacy'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-12-07', 2023, 'treaty', 'Athens Declaration Signed', 'Erdogan and Mitsotakis pledged non-escalation and €10B trade target.'
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-12-07' AND e.title = 'Athens Declaration Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-05-13', 2024, 'diplomatic', 'Mitsotakis Visits Ankara', 'Reaffirmed positive agenda and visa-on-arrival scheme for Aegean islands.'
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-05-13' AND e.title = 'Mitsotakis Visits Ankara'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 5400000000, 0, 2, 1, 54
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 5800000000, 0, 1, 1, 52
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 5900000000, 0, 6, 2, 55
FROM country_relationships
WHERE country_a = 'GRC' AND country_b = 'TUR'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: EGY-ETH (Egypt - Ethiopia)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'EGY', 'ETH', 'tense', 'Egypt and Ethiopia are locked in a decade-long strategic dispute over the Grand Ethiopian Renaissance Dam (GERD) on the Blue Nile, which provides roughly 85% of Egypt''s freshwater.

Ethiopia views the $4.2 billion hydroelectric dam as vital for national electrification and development, while Egypt considers unilateral filling and operation without a legally binding water-sharing treaty an existential threat to its water security.

Multiple rounds of African Union, U.S., and UAE-mediated talks have failed to yield a binding agreement, and tensions widened in 2024 as Egypt signed a defense pact with Somalia amid Ethiopia''s Red Sea port deal with Somaliland.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Egypt-Ethiopia Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2024-01-21: Somalia-Egypt Alignment","2024-08-14: Egypt-Somalia Defense Pact"]}', '{"alignment":"competitive_managed","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":false,"arms_trade_active":false,"notes":"Standard military-to-military channels."}',
  '{"bilateral_volume_2023_usd":240000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No land border dispute; acute hydrological dispute over the Grand Ethiopian Renaissance Dam (GERD) on the Blue Nile.","status":"settled"}', '{"level":"moderate","flashpoints":["GERD Construction Launched","First Filling of GERD","GERD Begins Power Generation","Fourth Filling Completed","Somalia-Egypt Alignment","Egypt-Somalia Defense Pact"]}',
  '[{"year":2015,"name":"Declaration of Principles Signed","summary":"Egypt, Ethiopia, and Sudan agreed on cooperative GERD framework."}]', '[{"date":"2011-04-02","event":"GERD Construction Launched","impact":"Ethiopia began building Africa’s largest hydroelectric dam on Blue Nile."},{"date":"2015-03-23","event":"Declaration of Principles Signed","impact":"Egypt, Ethiopia, and Sudan agreed on cooperative GERD framework."},{"date":"2020-07-21","event":"First Filling of GERD","impact":"Ethiopia completed initial reservoir filling without a binding treaty."},{"date":"2021-07-08","event":"UN Security Council Session on GERD","impact":"Egypt and Sudan urged binding mediation; UNSC referred back to AU."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2011-04-02', 2011, 'diplomatic', 'GERD Construction Launched', 'Ethiopia began building Africa’s largest hydroelectric dam on Blue Nile.'
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2011-04-02' AND e.title = 'GERD Construction Launched'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2015-03-23', 2015, 'treaty', 'Declaration of Principles Signed', 'Egypt, Ethiopia, and Sudan agreed on cooperative GERD framework.'
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2015-03-23' AND e.title = 'Declaration of Principles Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2020-07-21', 2020, 'diplomatic', 'First Filling of GERD', 'Ethiopia completed initial reservoir filling without a binding treaty.'
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2020-07-21' AND e.title = 'First Filling of GERD'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-07-08', 2021, 'diplomatic', 'UN Security Council Session on GERD', 'Egypt and Sudan urged binding mediation; UNSC referred back to AU.'
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-07-08' AND e.title = 'UN Security Council Session on GERD'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-02-20', 2022, 'diplomatic', 'GERD Begins Power Generation', 'First turbine activated amid ongoing Egyptian protests.'
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-02-20' AND e.title = 'GERD Begins Power Generation'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-09-10', 2023, 'diplomatic', 'Fourth Filling Completed', 'Ethiopia completed fourth reservoir filling; talks collapsed in Dec 2023.'
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-09-10' AND e.title = 'Fourth Filling Completed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-01-21', 2024, 'diplomatic', 'Somalia-Egypt Alignment', 'Egypt backed Somalia against Ethiopia-Somaliland port MOU.'
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-01-21' AND e.title = 'Somalia-Egypt Alignment'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-08-14', 2024, 'diplomatic', 'Egypt-Somalia Defense Pact', 'Cairo deployed military advisers and hardware to Mogadishu.'
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-08-14' AND e.title = 'Egypt-Somalia Defense Pact'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 220000000, 0, 2, 0, 61
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 250000000, 0, 1, 0, 60
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 240000000, 0, 2, 0, 58
FROM country_relationships
WHERE country_a = 'EGY' AND country_b = 'ETH'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: NGA-ZAF (Nigeria - South Africa)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'NGA', 'ZAF', 'friendly', 'Nigeria and South Africa are Sub-Saharan Africa''s two largest economies and primary diplomatic heavyweights, sharing a relationship marked by both continental leadership cooperation and economic competition.

South African firms—including MTN, Shoprite, and MultiChoice—have major investments in Nigeria, while Nigerian banks and diaspora communities play a prominent role in South Africa. Both nations co-lead the African Union''s Peace and Security Council and G20/BRICS+ outreach.

Periodic xenophobic attacks against Nigerian nationals in South Africa in 2019 strained ties, prompting the creation of the Bi-National Commission at presidential level to manage consular, trade, and visa issues.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Nigeria-South Africa Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2021-11-30: 10th Bi-National Commission in Abuja","2024-12-03: 11th Bi-National Commission in Cape Town"]}', '{"alignment":"strategic_partner","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"Defense Cooperation & Exercises","joint_exercises":true,"arms_trade_active":true,"notes":"Standard military-to-military channels."}',
  '{"bilateral_volume_2023_usd":4300000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"No territorial or maritime border disputes.","status":"settled"}', '{"level":"low","flashpoints":["Xenophobic Violence Crisis"]}',
  '[{"year":1999,"name":"Bi-National Commission (BNC) Launched","summary":"Created institutional framework for bilateral trade and security."}]', '[{"date":"1994-02-21","event":"Full Diplomatic Relations Established","impact":"Normalized ties following the end of apartheid in South Africa."},{"date":"1999-10-04","event":"Bi-National Commission (BNC) Launched","impact":"Created institutional framework for bilateral trade and security."},{"date":"2001-07-11","event":"NEPAD Co-Founded","impact":"Obasanjo and Mbeki co-championed the New Partnership for Africa’s Development."},{"date":"2013-05-07","event":"Visa & Trade Facilitation Pact","impact":"Signed 9 bilateral agreements in Cape Town."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1994-02-21', 1994, 'diplomatic', 'Full Diplomatic Relations Established', 'Normalized ties following the end of apartheid in South Africa.'
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1994-02-21' AND e.title = 'Full Diplomatic Relations Established'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1999-10-04', 1999, 'treaty', 'Bi-National Commission (BNC) Launched', 'Created institutional framework for bilateral trade and security.'
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1999-10-04' AND e.title = 'Bi-National Commission (BNC) Launched'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2001-07-11', 2001, 'summit', 'NEPAD Co-Founded', 'Obasanjo and Mbeki co-championed the New Partnership for Africa’s Development.'
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2001-07-11' AND e.title = 'NEPAD Co-Founded'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2013-05-07', 2013, 'diplomatic', 'Visa & Trade Facilitation Pact', 'Signed 9 bilateral agreements in Cape Town.'
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2013-05-07' AND e.title = 'Visa & Trade Facilitation Pact'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2019-09-02', 2019, 'diplomatic', 'Xenophobic Violence Crisis', 'Attacks on foreign-owned businesses in South Africa triggered diplomatic recall.'
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2019-09-02' AND e.title = 'Xenophobic Violence Crisis'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2019-10-03', 2019, 'diplomatic', 'Pretoria Presidential Summit', 'Presidents Buhari and Ramaphosa launched early-warning mechanism.'
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2019-10-03' AND e.title = 'Pretoria Presidential Summit'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-11-30', 2021, 'trade', '10th Bi-National Commission in Abuja', 'Signed AfCFTA implementation and digital economy agreements.'
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-11-30' AND e.title = '10th Bi-National Commission in Abuja'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-12-03', 2024, 'diplomatic', '11th Bi-National Commission in Cape Town', 'Ramaphosa and Tinubu signed mining, energy, and visa-waiver pacts.'
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-12-03' AND e.title = '11th Bi-National Commission in Cape Town'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 3600000000, 50000000, 6, 1, 79
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 4100000000, 50000000, 7, 1, 80
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 4300000000, 50000000, 8, 2, 81
FROM country_relationships
WHERE country_a = 'NGA' AND country_b = 'ZAF'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: AFG-PAK (Afghanistan - Pakistan)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'AFG', 'PAK', 'hostile', 'Afghanistan and Pakistan share a 2,640-kilometer border—the Durand Line—which Kabul has never formally recognized, creating a foundational sovereignty dispute.

Following the Taliban''s return to power in August 2021, Islamabad initially expected improved security cooperation. Instead, cross-border attacks by the Tehrik-i-Taliban Pakistan (TTP) surged dramatically, with Pakistan accusing Kabul of harboring TTP militants.

Relations deteriorated sharply in 2023–2024 amid Pakistan''s mass deportation of undocumented Afghan refugees, repeated border closures at Torkham and Chaman, and Pakistani airstrikes inside Afghan territory.',
  '{"embassies":true,"ambassador_level":"downgraded_or_suspended","bilateral_forums":["Afghanistan-Pakistan Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2024-03-18: Cross-Border Airstrikes & Clashes","2024-12-24: Paktika Airstrikes Escalation"]}', '{"alignment":"adversarial","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"None / Adversarial","joint_exercises":false,"arms_trade_active":false,"notes":"Standard military-to-military channels."}',
  '{"bilateral_volume_2023_usd":1400000000,"trend":"contracting","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":true,"description":"Afghanistan does not recognize the 1893 Durand Line as the international border with Pakistan.","status":"managed_or_contested"}', '{"level":"high","flashpoints":["Afghanistan Votes Against Pakistan UN Entry","Pakistani Airstrikes in Khost & Kunar","Mass Deportation of Afghan Refugees","Cross-Border Airstrikes & Clashes","Paktika Airstrikes Escalation"]}',
  '[{"year":2010,"name":"APTTA Transit Trade Agreement","summary":"Updated bilateral transit trade framework for landlocked Afghanistan."}]', '[{"date":"1893-11-12","event":"Durand Line Agreement","impact":"British India and Afghanistan demarcated boundary still disputed by Kabul."},{"date":"1947-09-30","event":"Afghanistan Votes Against Pakistan UN Entry","impact":"Kabul objected over Pashtunistan and Durand Line dispute."},{"date":"2010-07-18","event":"APTTA Transit Trade Agreement","impact":"Updated bilateral transit trade framework for landlocked Afghanistan."},{"date":"2021-08-15","event":"Taliban Return to Power","impact":"Reshaped regional security and cross-border militancy dynamics."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1893-11-12', 1893, 'diplomatic', 'Durand Line Agreement', 'British India and Afghanistan demarcated boundary still disputed by Kabul.'
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1893-11-12' AND e.title = 'Durand Line Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1947-09-30', 1947, 'diplomatic', 'Afghanistan Votes Against Pakistan UN Entry', 'Kabul objected over Pashtunistan and Durand Line dispute.'
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1947-09-30' AND e.title = 'Afghanistan Votes Against Pakistan UN Entry'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2010-07-18', 2010, 'treaty', 'APTTA Transit Trade Agreement', 'Updated bilateral transit trade framework for landlocked Afghanistan.'
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2010-07-18' AND e.title = 'APTTA Transit Trade Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-08-15', 2021, 'diplomatic', 'Taliban Return to Power', 'Reshaped regional security and cross-border militancy dynamics.'
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-08-15' AND e.title = 'Taliban Return to Power'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2022-04-16', 2022, 'diplomatic', 'Pakistani Airstrikes in Khost & Kunar', 'Strikes targeting TTP hideouts sparked fierce Taliban condemnation.'
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2022-04-16' AND e.title = 'Pakistani Airstrikes in Khost & Kunar'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-10-03', 2023, 'diplomatic', 'Mass Deportation of Afghan Refugees', 'Pakistan ordered 1.7 million undocumented Afghans to leave.'
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-10-03' AND e.title = 'Mass Deportation of Afghan Refugees'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-03-18', 2024, 'diplomatic', 'Cross-Border Airstrikes & Clashes', 'Pakistani strikes in Paktika and Khost triggered artillery exchanges.'
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-03-18' AND e.title = 'Cross-Border Airstrikes & Clashes'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-12-24', 2024, 'diplomatic', 'Paktika Airstrikes Escalation', 'Deadly strikes on alleged TTP camps further froze bilateral ties.'
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-12-24' AND e.title = 'Paktika Airstrikes Escalation'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 1500000000, 0, 3, 0, 45
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 1800000000, 0, 2, 0, 40
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 1400000000, 0, 1, 0, 35
FROM country_relationships
WHERE country_a = 'AFG' AND country_b = 'PAK'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: IRN-IRQ (Iran - Iraq)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'IRN', 'IRQ', 'friendly', 'Iran and Iraq fought a devastating eight-year war from 1980 to 1988, but their relationship transformed completely after the 2003 U.S.-led invasion of Iraq brought Shia-led governments to power in Baghdad.

Today, Iran is Iraq''s largest supplier of natural gas and electricity and a major trading partner, with over $10 billion in non-oil trade and millions of Iranian pilgrims visiting Najaf and Karbala annually.

Politically and militarily, Iran wields immense influence in Iraq through allied Popular Mobilization Forces (PMF) factions, though Baghdad carefully balances its ties between Tehran and Washington.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Iran-Iraq Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2024-03-27: 5-Year Gas Export Extension","2024-09-11: President Pezeshkian Visits Baghdad"]}', '{"alignment":"strategic_partner","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"Defense Cooperation & Exercises","joint_exercises":true,"arms_trade_active":true,"notes":"Iranian advisers and weapons backed Iraqi forces against ISIS."}',
  '{"bilateral_volume_2023_usd":11200000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":false,"description":"Shatt al-Arab / Arvand Rud boundary governed by the 1975 Algiers Agreement, though minor demarcation issues remain.","status":"settled"}', '{"level":"low","flashpoints":[]}',
  '[{"year":1975,"name":"Algiers Agreement Signed","summary":"Delimited Shatt al-Arab river border between Iran and Iraq."},{"year":2023,"name":"Border Security Agreement","summary":"Signed pact to disarm Kurdish opposition groups in northern Iraq."}]', '[{"date":"1975-03-06","event":"Algiers Agreement Signed","impact":"Delimited Shatt al-Arab river border between Iran and Iraq."},{"date":"1980-09-22","event":"Iran-Iraq War Began","impact":"Eight-year conflict caused hundreds of thousands of casualties."},{"date":"2003-11-01","event":"Post-Saddam Ties Normalized","impact":"Reopened embassies and began deep political-economic ties."},{"date":"2014-06-15","event":"Anti-ISIS Security Cooperation","impact":"Iranian advisers and weapons backed Iraqi forces against ISIS."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1975-03-06', 1975, 'treaty', 'Algiers Agreement Signed', 'Delimited Shatt al-Arab river border between Iran and Iraq.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1975-03-06' AND e.title = 'Algiers Agreement Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1980-09-22', 1980, 'diplomatic', 'Iran-Iraq War Began', 'Eight-year conflict caused hundreds of thousands of casualties.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1980-09-22' AND e.title = 'Iran-Iraq War Began'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2003-11-01', 2003, 'diplomatic', 'Post-Saddam Ties Normalized', 'Reopened embassies and began deep political-economic ties.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2003-11-01' AND e.title = 'Post-Saddam Ties Normalized'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2014-06-15', 2014, 'defence', 'Anti-ISIS Security Cooperation', 'Iranian advisers and weapons backed Iraqi forces against ISIS.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2014-06-15' AND e.title = 'Anti-ISIS Security Cooperation'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2019-03-11', 2019, 'trade', 'Visa-Free & Rail Agreements', 'President Rouhani visited Baghdad to sign energy and transit deals.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2019-03-11' AND e.title = 'Visa-Free & Rail Agreements'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2023-03-19', 2023, 'treaty', 'Border Security Agreement', 'Signed pact to disarm Kurdish opposition groups in northern Iraq.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2023-03-19' AND e.title = 'Border Security Agreement'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-03-27', 2024, 'trade', '5-Year Gas Export Extension', 'Extended Iranian natural gas supply contract to Iraqi power plants.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-03-27' AND e.title = '5-Year Gas Export Extension'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-09-11', 2024, 'diplomatic', 'President Pezeshkian Visits Baghdad', 'Signed 14 MOUs on trade, security, and Shalamcheh-Basra railway.'
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-09-11' AND e.title = 'President Pezeshkian Visits Baghdad'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 9500000000, 200000000, 14, 1, 72
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 10500000000, 200000000, 16, 1, 74
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 11200000000, 200000000, 18, 2, 75
FROM country_relationships
WHERE country_a = 'IRN' AND country_b = 'IRQ'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Pair: PHL-VNM (Philippines - Vietnam)
INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness, updated_by
) VALUES (
  'PHL', 'VNM', 'friendly', 'The Philippines and Vietnam are ASEAN members and Strategic Partners whose bilateral ties have grown significantly closer due to shared concerns over China''s assertiveness in the South China Sea.

Although both countries maintain overlapping claims in the Spratly Islands, they have committed to peaceful dispute resolution under UNCLOS and signed landmark coast guard cooperation and incident-prevention agreements in 2024.

Economically, Vietnam is the Philippines'' primary supplier of rice under a five-year food-security pact, alongside expanding bilateral trade and joint naval/coast guard port calls.',
  '{"embassies":true,"ambassador_level":"full_ambassador","bilateral_forums":["Philippines-Vietnam Strategic Dialogue","UN & Multilateral Consultations"],"recent_summits":["2024-08-09: First Joint Coast Guard Exercise","2024-08-30: Defense Cooperation Pact Signed"]}', '{"alignment":"strategic_partner","key_pillars":["Regional Security","Trade & Supply Chains","Multilateral Diplomacy"],"shared_groupings":["UN"]}', '{"pact_type":"Defense Cooperation & Exercises","joint_exercises":true,"arms_trade_active":false,"notes":"Expanded maritime domain awareness sharing."}',
  '{"bilateral_volume_2023_usd":7400000000,"trend":"growing","key_sectors":["Energy & Resources","Technology & Manufacturing","Agriculture & Services"]}', '{"has_dispute":true,"description":"Overlapping maritime and island claims in the Spratly Islands (South China Sea), managed peacefully.","status":"managed_or_contested"}', '{"level":"low","flashpoints":[]}',
  '[{"year":2015,"name":"Strategic Partnership Signed","summary":"Elevated bilateral ties at APEC summit in Manila."},{"year":2024,"name":"Coast Guard & Rice Trade Pacts","summary":"President Marcos Jr. visited Hanoi; signed 5-year rice & maritime deals."}]', '[{"date":"1976-07-12","event":"Diplomatic Relations Established","impact":"Manila and Hanoi established formal diplomatic ties."},{"date":"2015-11-17","event":"Strategic Partnership Signed","impact":"Elevated bilateral ties at APEC summit in Manila."},{"date":"2016-07-12","event":"South China Sea Arbitral Ruling","impact":"UNCLOS tribunal ruling supported rules-based maritime order."},{"date":"2021-10-28","event":"Naval & Coast Guard Dialogue","impact":"Expanded maritime domain awareness sharing."}]', 100, NULL
) ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  relationship_summary = IF(relationship_summary IS NULL OR CHAR_LENGTH(TRIM(relationship_summary)) = 0, VALUES(relationship_summary), relationship_summary),
  diplomatic_relations = IF(diplomatic_relations IS NULL OR JSON_LENGTH(diplomatic_relations) = 0, VALUES(diplomatic_relations), diplomatic_relations),
  strategic_partnership = IF(strategic_partnership IS NULL OR JSON_LENGTH(strategic_partnership) = 0, VALUES(strategic_partnership), strategic_partnership),
  defence_cooperation = IF(defence_cooperation IS NULL OR JSON_LENGTH(defence_cooperation) = 0, VALUES(defence_cooperation), defence_cooperation),
  trade_relations = IF(trade_relations IS NULL OR JSON_LENGTH(trade_relations) = 0, VALUES(trade_relations), trade_relations),
  border_disputes = IF(border_disputes IS NULL OR JSON_LENGTH(border_disputes) = 0, VALUES(border_disputes), border_disputes),
  political_tensions = IF(political_tensions IS NULL OR JSON_LENGTH(political_tensions) = 0, VALUES(political_tensions), political_tensions),
  treaties = IF(treaties IS NULL OR JSON_LENGTH(treaties) = 0, VALUES(treaties), treaties),
  historical_developments = IF(historical_developments IS NULL OR JSON_LENGTH(historical_developments) = 0, VALUES(historical_developments), historical_developments),
  updated_by = COALESCE(updated_by, NULL);

INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '1976-07-12', 1976, 'diplomatic', 'Diplomatic Relations Established', 'Manila and Hanoi established formal diplomatic ties.'
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '1976-07-12' AND e.title = 'Diplomatic Relations Established'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2015-11-17', 2015, 'treaty', 'Strategic Partnership Signed', 'Elevated bilateral ties at APEC summit in Manila.'
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2015-11-17' AND e.title = 'Strategic Partnership Signed'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2016-07-12', 2016, 'diplomatic', 'South China Sea Arbitral Ruling', 'UNCLOS tribunal ruling supported rules-based maritime order.'
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2016-07-12' AND e.title = 'South China Sea Arbitral Ruling'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2021-10-28', 2021, 'defence', 'Naval & Coast Guard Dialogue', 'Expanded maritime domain awareness sharing.'
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2021-10-28' AND e.title = 'Naval & Coast Guard Dialogue'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-01-30', 2024, 'treaty', 'Coast Guard & Rice Trade Pacts', 'President Marcos Jr. visited Hanoi; signed 5-year rice & maritime deals.'
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-01-30' AND e.title = 'Coast Guard & Rice Trade Pacts'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-06-11', 2024, 'diplomatic', 'Joint Continental Shelf Filing', 'Both submitted overlapping ECS claims to UN, pledging peaceful talks.'
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-06-11' AND e.title = 'Joint Continental Shelf Filing'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-08-09', 2024, 'defence', 'First Joint Coast Guard Exercise', 'Vietnamese coast guard ship visited Manila for joint drills.'
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-08-09' AND e.title = 'First Joint Coast Guard Exercise'
  );
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description)
SELECT id, '2024-08-30', 2024, 'defence', 'Defense Cooperation Pact Signed', 'Defense ministers signed LOI on military medicine and maritime security.'
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_events e
    WHERE e.relationship_id = country_relationships.id AND e.event_date = '2024-08-30' AND e.title = 'Defense Cooperation Pact Signed'
  );

INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2021, 6200000000, 0, 6, 2, 76
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2021
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2022, 7100000000, 0, 7, 2, 77
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2022
  );
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT id, 2023, 7400000000, 0, 9, 3, 78
FROM country_relationships
WHERE country_a = 'PHL' AND country_b = 'VNM'
  AND NOT EXISTS (
    SELECT 1 FROM country_relationship_metrics m
    WHERE m.relationship_id = country_relationships.id AND m.year = 2023
  );

-- Recompute data_completeness for all rows based on 8 dimension JSON fields
UPDATE country_relationships
SET data_completeness = ROUND((
  (CASE WHEN diplomatic_relations IS NOT NULL AND JSON_LENGTH(diplomatic_relations) > 0 THEN 1 ELSE 0 END) +
  (CASE WHEN strategic_partnership IS NOT NULL AND JSON_LENGTH(strategic_partnership) > 0 THEN 1 ELSE 0 END) +
  (CASE WHEN defence_cooperation IS NOT NULL AND JSON_LENGTH(defence_cooperation) > 0 THEN 1 ELSE 0 END) +
  (CASE WHEN trade_relations IS NOT NULL AND JSON_LENGTH(trade_relations) > 0 THEN 1 ELSE 0 END) +
  (CASE WHEN border_disputes IS NOT NULL AND JSON_LENGTH(border_disputes) > 0 THEN 1 ELSE 0 END) +
  (CASE WHEN political_tensions IS NOT NULL AND JSON_LENGTH(political_tensions) > 0 THEN 1 ELSE 0 END) +
  (CASE WHEN treaties IS NOT NULL AND JSON_LENGTH(treaties) > 0 THEN 1 ELSE 0 END) +
  (CASE WHEN historical_developments IS NOT NULL AND JSON_LENGTH(historical_developments) > 0 THEN 1 ELSE 0 END)
) / 8 * 100);