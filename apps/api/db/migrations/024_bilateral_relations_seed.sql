-- Phase 11: Idempotent seed for country_bilateral_relations (IND: 5 neighbours + 3 global powers)
INSERT INTO country_bilateral_relations (
  country_a_code, country_b_code, relation_status, key_disputes, recent_visits,
  embassy_presence, notes, source_name, source_url, confidence, last_verified
)
VALUES
  ('IND', 'PAK', 'hostile', 'Jammu & Kashmir territorial dispute, cross-border terrorism, Indus Waters Treaty friction', 'Limited diplomatic contact; SCO multilateral sideline presence', 1,
   'India-Pakistan relations remain strained due to longstanding territorial disputes over Jammu and Kashmir, security concerns regarding cross-border militancy, and suspended bilateral trade and high-level dialogue.',
   'Ministry of External Affairs', 'https://www.mea.gov.in/', 'high', NOW()),
  ('IND', 'CHN', 'tense', 'Line of Actual Control (LAC) border standoffs in Ladakh and Arunachal Pradesh, trade deficit, Belt and Road Initiative', 'BRICS / SCO multilateral engagements and Special Representatives border talks', 1,
   'India-China ties are characterized by strategic competition along the Himalayan Line of Actual Control alongside significant bilateral merchandise trade and multilateral engagement in BRICS and the SCO.',
   'Ministry of External Affairs', 'https://www.mea.gov.in/', 'high', NOW()),
  ('IND', 'BGD', 'partner', 'Teesta river water sharing, cross-border migration, border fencing', 'Regular prime ministerial and foreign minister exchanges', 1,
   'India and Bangladesh maintain close economic, connectivity, and energy cooperation under India''s Neighbourhood First policy, while managing river water-sharing negotiations and border management.',
   'Ministry of External Affairs', 'https://www.mea.gov.in/', 'high', NOW()),
  ('IND', 'NPL', 'partner', 'Kalapani-Lipulekh-Limpiyadhura boundary claim, open-border transit regulation', 'Frequent bilateral ministerial and energy-sector visits', 1,
   'India and Nepal share deep cultural, economic, and open-border ties, with growing hydropower and cross-border rail/transmission connectivity balanced against periodic boundary disagreements.',
   'Ministry of External Affairs', 'https://www.mea.gov.in/', 'high', NOW()),
  ('IND', 'LKA', 'partner', 'Palk Strait fishermen detention, Chinese port investments in Sri Lanka', 'High-level economic recovery and maritime security visits', 1,
   'India has provided substantial financial, humanitarian, and energy-connectivity support to Sri Lanka while coordinating on Indian Ocean maritime security and managing fishing-zone disputes.',
   'Ministry of External Affairs', 'https://www.mea.gov.in/', 'high', NOW()),
  ('IND', 'USA', 'ally', 'Trade tariffs, visa quotas, Russian defence/energy purchases', 'Quad Leaders'' Summit and 2+2 Ministerial Dialogue', 1,
   'The India-United States Comprehensive Global Strategic Partnership spans defence co-production, critical and emerging technologies (iCET), semiconductor supply chains, and Indo-Pacific maritime security.',
   'Ministry of External Affairs', 'https://www.mea.gov.in/', 'high', NOW()),
  ('IND', 'RUS', 'partner', 'Payment settlement mechanisms under Western sanctions', 'Annual India-Russia Bilateral Summit', 1,
   'India and Russia maintain a Special and Privileged Strategic Partnership anchored in legacy defence platforms, nuclear energy cooperation, and discounted crude oil trade.',
   'Ministry of External Affairs', 'https://www.mea.gov.in/', 'high', NOW()),
  ('IND', 'FRA', 'ally', 'None major; occasional intellectual property and procurement negotiations', 'Horizon 2047 Strategic Partnership visits', 1,
   'France is one of India''s closest European strategic partners, cooperating closely on Rafale/submarine defence programs, civil nuclear energy, space, and Indo-Pacific naval exercises.',
   'Ministry of External Affairs', 'https://www.mea.gov.in/', 'high', NOW())
ON DUPLICATE KEY UPDATE
  relation_status = VALUES(relation_status),
  key_disputes = VALUES(key_disputes),
  recent_visits = VALUES(recent_visits),
  updated_at = NOW();
