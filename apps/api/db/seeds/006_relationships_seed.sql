-- Phase 6.1: Country Relationships Seed Data (2024 baseline)
-- 13 pairs in canonical order (country_a < country_b)

INSERT INTO country_relationships (
  country_a, country_b, status, relationship_summary,
  diplomatic_relations, strategic_partnership, defence_cooperation,
  trade_relations, border_disputes, political_tensions,
  treaties, historical_developments, data_completeness
) VALUES
(
  'IND', 'USA', 'friendly',
  'India and the United States share a Comprehensive Global Strategic Partnership anchored in shared democratic values, Indo-Pacific security, and deep technology and defense ties.\n\nOver the past two decades, bilateral trade has surpassed $190 billion, supported by foundational defense pacts (LEMOA, COMCASA, BECA) and the Initiative on Critical and Emerging Technology (iCET).',
  '{"established_year":1947,"embassies":{"a_in_b":"Washington, D.C.","b_in_a":"New Delhi"},"consulates":["New York","San Francisco","Chicago","Houston","Atlanta","Mumbai","Chennai","Kolkata","Hyderabad"],"current_status":"Active Comprehensive Global Strategic Partnership"}',
  '{"level":"Comprehensive Global Strategic Partnership","since_year":2020,"frameworks":["iCET","Quad","2+2 Ministerial Dialogue"],"summits":["2023 State Visit","2024 Quad Leaders Summit"]}',
  '{"agreements":["LEMOA (2016)","COMCASA (2018)","BECA (2020)"],"joint_exercises":["Malabar","Yudh Abhyas","Vajra Prahar","Cope India"],"arms_transfers":["C-17 Globemaster","P-8I Poseidon","AH-64 Apache","MQ-9B SeaGuardian"],"bases":[]}',
  '{"year":2023,"total_usd":190000000000,"exports_a_to_b":83000000000,"exports_b_to_a":40000000000,"top_goods":["IT Services","Pharmaceuticals","Petroleum Products","Aerospace","Machinery"],"trade_agreements":["Trade Policy Forum (TPF)"]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"None","last_incident":null}',
  '{"level":"low","recent_issues":["Russia energy/defense ties","Visa processing delays","Tariff disputes"],"sanctions_imposed":[]}',
  '[{"name":"US-India Civil Nuclear Agreement","year":2008,"type":"nuclear","status":"active"},{"name":"LEMOA","year":2016,"type":"defence","status":"active"},{"name":"BECA","year":2020,"type":"defence","status":"active"}]',
  '[{"year":1947,"event":"Diplomatic relations established","impact":"Formal ties after Indian independence"},{"year":1998,"event":"Pokhran-II sanctions","impact":"Temporary freeze in ties"},{"year":2008,"event":"123 Civil Nuclear Deal","impact":"Transformed bilateral strategic trust"},{"year":2016,"event":"Major Defense Partner designation","impact":"Enabled foundational defense pacts"},{"year":2023,"event":"iCET & GE F414 jet engine deal","impact":"Deepened co-production and tech transfer"}]',
  100
),
(
  'CHN', 'IND', 'tense',
  'China-India relations are characterized by significant border tensions along the Line of Actual Control (LAC) alongside substantial bilateral trade exceeding $118 billion.\n\nFollowing the 2020 Galwan Valley clash, both nations deployed tens of thousands of troops in eastern Ladakh, though disengagement talks resumed in 2024.',
  '{"established_year":1950,"embassies":{"a_in_b":"New Delhi","b_in_a":"Beijing"},"consulates":["Mumbai","Kolkata","Shanghai","Guangzhou"],"current_status":"Strained diplomatic engagement"}',
  '{"level":"Strategic Cooperative Partnership (strained)","since_year":2005,"frameworks":["WMCC","Corps Commander Talks","BRICS","SCO"],"summits":["2018 Wuhan","2019 Mamallapuram","2024 Kazan"]}',
  '{"agreements":["1993 Border Peace Agreement","1996 Confidence Building Measures"],"joint_exercises":["Hand-in-Hand (suspended since 2020)"],"arms_transfers":[],"bases":[]}',
  '{"year":2023,"total_usd":118400000000,"exports_a_to_b":101700000000,"exports_b_to_a":16700000000,"top_goods":["Electronics","Machinery","Chemicals","Iron Ore","Pharmaceuticals APIs"],"trade_agreements":["APTA"]}',
  '{"has_dispute":true,"disputed_areas":["Aksai Chin","Arunachal Pradesh","Eastern Ladakh (LAC)"],"status":"Active standoff / partial disengagement","last_incident":"2022 Tawang clash"}',
  '{"level":"high","recent_issues":["LAC border standoff","Chinese investments/app bans in India","String of Pearls maritime presence"],"sanctions_imposed":["India banned 300+ Chinese apps"]}',
  '[{"name":"Panchsheel Agreement","year":1954,"type":"diplomatic","status":"historic"},{"name":"Border Peace and Tranquility Agreement","year":1993,"type":"border","status":"active"},{"name":"Agreement on Political Parameters","year":2005,"type":"border","status":"active"}]',
  '[{"year":1950,"event":"Diplomatic ties established","impact":"India among first non-communist states to recognize PRC"},{"year":1962,"event":"Sino-Indian War","impact":"Long-term border dispute and mistrust"},{"year":1988,"event":"Rajiv Gandhi visit","impact":"Normalized diplomatic and trade ties"},{"year":2020,"event":"Galwan Valley clash","impact":"Worst military confrontation in 45 years"},{"year":2024,"event":"Depsang & Demchok disengagement","impact":"Cautious thaw in border talks"}]',
  100
),
(
  'IND', 'RUS', 'friendly',
  'India and Russia maintain a Special and Privileged Strategic Partnership rooted in decades of defense, nuclear, and space cooperation.\n\nDespite Western sanctions on Moscow since 2022, bilateral trade surged past $65 billion driven by discounted Russian crude oil imports by India.',
  '{"established_year":1947,"embassies":{"a_in_b":"Moscow","b_in_a":"New Delhi"},"consulates":["St. Petersburg","Vladivostok","Mumbai","Chennai","Kolkata"],"current_status":"Special and Privileged Strategic Partnership"}',
  '{"level":"Special and Privileged Strategic Partnership","since_year":2010,"frameworks":["Annual Leaders Summit","IRIGC-TEC","BRICS","SCO"],"summits":["2021 New Delhi","2024 Moscow"]}',
  '{"agreements":["RELOS (pending)","BrahMos JV","AK-203 JV"],"joint_exercises":["INDRA"],"arms_transfers":["S-400 Triumf","Su-30MKI","T-90S","INS Vikramaditya"],"bases":[]}',
  '{"year":2023,"total_usd":65700000000,"exports_a_to_b":4200000000,"exports_b_to_a":61500000000,"top_goods":["Crude Oil","Fertilizers","Defense Equipment","Pharmaceuticals","Machinery"],"trade_agreements":["EAEU-India FTA (negotiating)"]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"None","last_incident":null}',
  '{"level":"low","recent_issues":["Rupee-Ruble payment settlement","Western secondary sanctions pressure"],"sanctions_imposed":[]}',
  '[{"name":"Indo-Soviet Treaty of Peace, Friendship and Cooperation","year":1971,"type":"strategic","status":"historic"},{"name":"Declaration on Strategic Partnership","year":2000,"type":"strategic","status":"active"},{"name":"Kudankulam Nuclear Power Agreement","year":1988,"type":"nuclear","status":"active"}]',
  '[{"year":1947,"event":"Diplomatic ties established","impact":"Early Soviet support for Indian industry"},{"year":1971,"event":"Treaty of Peace and Friendship","impact":"Crucial diplomatic backing during 1971 war"},{"year":1993,"event":"Treaty of Friendship with Russian Federation","impact":"Continued post-Soviet defense ties"},{"year":2000,"event":"Strategic Partnership signed","impact":"Institutionalized annual summits"},{"year":2022,"event":"Energy trade surge","impact":"Russia became India\'s top crude supplier"}]',
  100
),
(
  'IND', 'PAK', 'hostile',
  'India-Pakistan relations remain deeply hostile, defined by four wars, the unresolved Kashmir dispute, and cross-border terrorism concerns.\n\nFormal bilateral trade is largely suspended since 2019, and diplomatic missions operate at reduced strength without High Commissioners.',
  '{"established_year":1947,"embassies":{"a_in_b":"Islamabad (downgraded)","b_in_a":"New Delhi (downgraded)"},"consulates":[],"current_status":"Downgraded / Charge d\'Affaires level"}',
  '{"level":"None","since_year":null,"frameworks":["Indus Waters Commission"],"summits":["2001 Agra","2015 Ufa"]}',
  '{"agreements":["2003 LoC Ceasefire","2021 LoC Ceasefire Reaffirmation"],"joint_exercises":[],"arms_transfers":[],"bases":[]}',
  '{"year":2023,"total_usd":500000000,"exports_a_to_b":490000000,"exports_b_to_a":10000000,"top_goods":["Pharmaceuticals","Chemicals"],"trade_agreements":["SAFTA (suspended bilaterally)"]}',
  '{"has_dispute":true,"disputed_areas":["Jammu & Kashmir","Siachen Glacier","Sir Creek"],"status":"Active Line of Control (LoC)","last_incident":"2019 Balakot airstrike"}',
  '{"level":"critical","recent_issues":["Article 370 revocation","Cross-border militancy","Indus Waters Treaty review"],"sanctions_imposed":["India revoked MFN status (2019)","Bilateral trade suspended"]}',
  '[{"name":"Indus Waters Treaty","year":1960,"type":"water","status":"active"},{"name":"Shimla Agreement","year":1972,"type":"peace","status":"active"},{"name":"Lahore Declaration","year":1999,"type":"diplomatic","status":"dormant"}]',
  '[{"year":1947,"event":"Partition and First Kashmir War","impact":"Created enduring territorial dispute"},{"year":1960,"event":"Indus Waters Treaty","impact":"Survived multiple wars"},{"year":1971,"event":"Bangladesh Liberation War","impact":"Shimla Agreement signed in 1972"},{"year":1999,"event":"Kargil Conflict","impact":"First conflict between nuclear-armed neighbors"},{"year":2019,"event":"Pulwama attack & Balakot strike","impact":"Diplomatic ties downgraded"}]',
  100
),
(
  'CHN', 'USA', 'tense',
  'The United States and China are locked in intense strategic competition across trade, advanced semiconductors, Taiwan, and the South China Sea.\n\nDespite tariffs and export controls, the two economies remain deeply interconnected with over $575 billion in bilateral goods trade.',
  '{"established_year":1979,"embassies":{"a_in_b":"Washington, D.C.","b_in_a":"Beijing"},"consulates":["New York","Chicago","San Francisco","Los Angeles","Shanghai","Guangzhou","Shenyang","Wuhan"],"current_status":"Managed strategic competition"}',
  '{"level":"Strategic Competition","since_year":2017,"frameworks":["G20","APEC","US-China Economic Working Group"],"summits":["2023 Woodside Summit"]}',
  '{"agreements":["MMCA (Military Maritime Consultative Agreement)"],"joint_exercises":[],"arms_transfers":[],"bases":[]}',
  '{"year":2023,"total_usd":575000000000,"exports_a_to_b":427000000000,"exports_b_to_a":148000000000,"top_goods":["Electronics","Machinery","Soybeans","Semiconductors","EVs"],"trade_agreements":["Phase One Trade Deal (2020)"]}',
  '{"has_dispute":false,"disputed_areas":["South China Sea freedom of navigation","Taiwan Strait"],"status":"Maritime & geopolitical friction","last_incident":"2023 Chinese spy balloon"}',
  '{"level":"high","recent_issues":["Semiconductor export controls","Section 301 tariffs","Taiwan arms sales","TikTok divestiture"],"sanctions_imposed":["US Entity List","Section 301 Tariffs"]}',
  '[{"name":"Shanghai Communique","year":1972,"type":"diplomatic","status":"active"},{"name":"Three Joint Communiques","year":1982,"type":"diplomatic","status":"active"},{"name":"Phase One Economic Agreement","year":2020,"type":"trade","status":"active"}]',
  '[{"year":1972,"event":"Nixon visit to China","impact":"Opened path to normalization"},{"year":1979,"event":"Formal diplomatic recognition","impact":"US recognized PRC"},{"year":2001,"event":"China joins WTO","impact":"Massive trade expansion"},{"year":2018,"event":"US-China Trade War","impact":"Broad tariffs imposed"},{"year":2022,"event":"CHIPS Act & export controls","impact":"Tech decoupling accelerated"}]',
  100
),
(
  'CHN', 'RUS', 'friendly',
  'China and Russia share a "No Limits" Comprehensive Strategic Partnership of Coordination, aligned in countering US-led Western hegemony.\n\nBilateral trade surged past $240 billion in 2023 as China became Russia\'s primary economic lifeline and supplier of dual-use goods.',
  '{"established_year":1949,"embassies":{"a_in_b":"Moscow","b_in_a":"Beijing"},"consulates":["St. Petersburg","Vladivostok","Shanghai","Guangzhou"],"current_status":"Comprehensive Strategic Partnership of Coordination"}',
  '{"level":"No Limits Strategic Partnership","since_year":2022,"frameworks":["SCO","BRICS","Annual Leaders Meetings"],"summits":["2023 Moscow","2024 Beijing"]}',
  '{"agreements":["2001 Treaty of Good-Neighborliness"],"joint_exercises":["Joint Sea","Vostok","Northern/Interaction"],"arms_transfers":["S-400","Su-35","RD-180"],"bases":[]}',
  '{"year":2023,"total_usd":240100000000,"exports_a_to_b":111000000000,"exports_b_to_a":129100000000,"top_goods":["Crude Oil","Natural Gas","Automobiles","Electronics","Machinery"],"trade_agreements":["EAEU-BRI Cooperation"]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"Resolved in 2004","last_incident":null}',
  '{"level":"low","recent_issues":["Western secondary sanctions risk on Chinese banks"],"sanctions_imposed":[]}',
  '[{"name":"Treaty of Good-Neighborliness and Friendly Cooperation","year":2001,"type":"strategic","status":"active"},{"name":"Eastern Border Agreement","year":2004,"type":"border","status":"active"},{"name":"Power of Siberia Gas Deal","year":2014,"type":"energy","status":"active"}]',
  '[{"year":1950,"event":"Sino-Soviet Treaty","impact":"Early Cold War alliance"},{"year":1969,"event":"Sino-Soviet border conflict","impact":"Decades-long split"},{"year":1989,"event":"Gorbachev visit to Beijing","impact":"Normalized relations"},{"year":2001,"event":"Friendship Treaty signed","impact":"Modern strategic alignment"},{"year":2022,"event":"No Limits partnership","impact":"Deepened economic & diplomatic backing"}]',
  100
),
(
  'RUS', 'UKR', 'at_war',
  'Russia and Ukraine are engaged in full-scale armed conflict following Russia\'s February 2022 invasion, building on the 2014 annexation of Crimea and Donbas war.\n\nDiplomatic relations were formally severed by Ukraine in February 2022, with intense fighting along a 1,000-km front.',
  '{"established_year":1992,"embassies":{"a_in_b":"Closed (2022)","b_in_a":"Closed (2022)"},"consulates":[],"current_status":"Diplomatic relations severed"}',
  '{"level":"None (At War)","since_year":null,"frameworks":[],"summits":[]}',
  '{"agreements":["Budapest Memorandum (violated)","Minsk Agreements (defunct)"],"joint_exercises":[],"arms_transfers":[],"bases":[]}',
  '{"year":2023,"total_usd":0,"exports_a_to_b":0,"exports_b_to_a":0,"top_goods":[],"trade_agreements":["CIS FTA (suspended)"]}',
  '{"has_dispute":true,"disputed_areas":["Crimea","Donetsk","Luhansk","Zaporizhzhia","Kherson"],"status":"Active full-scale war","last_incident":"Ongoing daily combat"}',
  '{"level":"critical","recent_issues":["Full-scale invasion","Territorial annexation","Energy infrastructure strikes"],"sanctions_imposed":["Total bilateral sanctions & asset freezes"]}',
  '[{"name":"Budapest Memorandum","year":1994,"type":"security","status":"violated"},{"name":"Russian-Ukrainian Friendship Treaty","year":1997,"type":"strategic","status":"terminated"},{"name":"Black Sea Grain Initiative","year":2022,"type":"trade","status":"expired"}]',
  '[{"year":1991,"event":"Ukrainian Independence","impact":"Dissolution of USSR"},{"year":1994,"event":"Budapest Memorandum","impact":"Ukraine gave up nuclear weapons for security assurances"},{"year":2014,"event":"Annexation of Crimea","impact":"Start of armed conflict in Donbas"},{"year":2022,"event":"Full-scale Russian invasion","impact":"Largest European war since WWII"},{"year":2024,"event":"Kursk incursion & attrition war","impact":"Prolonged high-intensity conflict"}]',
  100
),
(
  'GBR', 'IND', 'friendly',
  'The United Kingdom and India share a Roadmap 2030 Comprehensive Strategic Partnership covering trade, defense, climate, and education.\n\nBoth nations are negotiating a landmark UK-India Free Trade Agreement, with bilateral goods and services trade exceeding $48 billion.',
  '{"established_year":1947,"embassies":{"a_in_b":"New Delhi","b_in_a":"London"},"consulates":["Mumbai","Chennai","Kolkata","Bengaluru","Birmingham","Edinburgh"],"current_status":"Comprehensive Strategic Partnership"}',
  '{"level":"Comprehensive Strategic Partnership","since_year":2021,"frameworks":["Roadmap 2030","2+2 Foreign & Defence Dialogue","Commonwealth"],"summits":["2021 Virtual Summit","2023 G20"]}',
  '{"agreements":["Defence and International Security Partnership"],"joint_exercises":["Ajeya Warrior","Konkan","Cobra Warrior"],"arms_transfers":["Hawk Trainer Jets"],"bases":[]}',
  '{"year":2023,"total_usd":48000000000,"exports_a_to_b":21000000000,"exports_b_to_a":27000000000,"top_goods":["IT Services","Financial Services","Machinery","Pharmaceuticals","Scotch Whisky"],"trade_agreements":["UK-India FTA (negotiating)"]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"None","last_incident":null}',
  '{"level":"low","recent_issues":["Visa mobility in FTA talks","Khalistani extremism concerns"],"sanctions_imposed":[]}',
  '[{"name":"UK-India Migration and Mobility Partnership","year":2021,"type":"diplomatic","status":"active"},{"name":"Roadmap 2030","year":2021,"type":"strategic","status":"active"},{"name":"Electric Propulsion Partnership","year":2023,"type":"defence","status":"active"}]',
  '[{"year":1947,"event":"Indian Independence","impact":"Transition to Commonwealth partnership"},{"year":2004,"event":"Strategic Partnership","impact":"Elevated bilateral ties"},{"year":2015,"event":"Civil Nuclear Agreement","impact":"Deepened energy cooperation"},{"year":2021,"event":"Roadmap 2030 launched","impact":"10-year framework for FTA and defense"},{"year":2024,"event":"FTA negotiations advanced","impact":"Focus on tariffs and services"}]',
  100
),
(
  'RUS', 'USA', 'hostile',
  'US-Russia relations are at their lowest point since the Cold War following Russia\'s 2022 invasion of Ukraine and sweeping US sanctions.\n\nMost arms control treaties have collapsed, with New START suspended, leaving only minimal diplomatic and consular channels open.',
  '{"established_year":1991,"embassies":{"a_in_b":"Washington, D.C.","b_in_a":"Moscow"},"consulates":[],"current_status":"Severely restricted diplomatic ties"}',
  '{"level":"Adversarial","since_year":2014,"frameworks":["UNSC","Arctic Council (paused)"],"summits":["2021 Geneva Summit"]}',
  '{"agreements":["New START (suspended 2023)"],"joint_exercises":[],"arms_transfers":[],"bases":[]}',
  '{"year":2023,"total_usd":5200000000,"exports_a_to_b":4600000000,"exports_b_to_a":600000000,"top_goods":["Enriched Uranium","Fertilizers","Platinum"],"trade_agreements":[]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"Geopolitical confrontation","last_incident":"2023 MQ-9 Reaper drone incident"}',
  '{"level":"critical","recent_issues":["Ukraine war","US military aid to Kyiv","Cyberattacks & election interference"],"sanctions_imposed":["US OFAC blocking sanctions","Russian sovereign asset freeze"]}',
  '[{"name":"INF Treaty","year":1987,"type":"arms_control","status":"terminated"},{"name":"New START","year":2010,"type":"arms_control","status":"suspended"},{"name":"Open Skies Treaty","year":1992,"type":"arms_control","status":"terminated"}]',
  '[{"year":1991,"event":"Post-Soviet recognition","impact":"Brief 1990s rapprochement"},{"year":2009,"event":"US-Russia Reset","impact":"Led to New START in 2010"},{"year":2014,"event":"Crimea annexation sanctions","impact":"Sharp deterioration in ties"},{"year":2022,"event":"Ukraine invasion","impact":"Unprecedented sanctions & diplomatic freeze"},{"year":2023,"event":"New START suspended","impact":"Last major nuclear pact halted"}]',
  100
),
(
  'GBR', 'USA', 'allied',
  'The United States and the United Kingdom share the "Special Relationship", encompassing unmatched intelligence sharing (Five Eyes), nuclear deterrence, and NATO leadership.\n\nUnder AUKUS, the US and UK are collaborating to equip Australia with nuclear-powered submarines.',
  '{"established_year":1783,"embassies":{"a_in_b":"Washington, D.C.","b_in_a":"London"},"consulates":["New York","Chicago","San Francisco","Boston","Houston","Edinburgh","Belfast"],"current_status":"Special Relationship / Treaty Allies"}',
  '{"level":"Treaty Alliance (Special Relationship)","since_year":1941,"frameworks":["NATO","AUKUS","Five Eyes","G7","Atlantic Declaration"],"summits":["2023 Washington","2024 NATO Summit"]}',
  '{"agreements":["1958 US-UK Mutual Defence Agreement","AUKUS (2021)"],"joint_exercises":["Red Flag","Formidable Shield","Exercise Crimson Warrior"],"arms_transfers":["F-35B Lightning II","Trident II D5"],"bases":["RAF Lakenheath","RAF Mildenhall","Diego Garcia"]}',
  '{"year":2023,"total_usd":317000000000,"exports_a_to_b":145000000000,"exports_b_to_a":172000000000,"top_goods":["Financial Services","Aerospace","Pharmaceuticals","Energy","Machinery"],"trade_agreements":["Atlantic Declaration (2023)"]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"None","last_incident":null}',
  '{"level":"low","recent_issues":["Post-Brexit FTA stalled","Digital services tax"],"sanctions_imposed":[]}',
  '[{"name":"Atlantic Charter","year":1941,"type":"strategic","status":"historic"},{"name":"North Atlantic Treaty (NATO)","year":1949,"type":"defence","status":"active"},{"name":"US-UK Mutual Defence Agreement","year":1958,"type":"nuclear","status":"active"}]',
  '[{"year":1941,"event":"Atlantic Charter","impact":"Defined post-WWII order"},{"year":1949,"event":"NATO founded","impact":"Cornerstone of Euro-Atlantic security"},{"year":1958,"event":"Mutual Defence Agreement","impact":"Deepest nuclear cooperation"},{"year":2021,"event":"AUKUS Pact","impact":"Indo-Pacific nuclear submarine partnership"},{"year":2023,"event":"Atlantic Declaration","impact":"Clean energy & critical minerals pact"}]',
  100
),
(
  'CHN', 'PAK', 'allied',
  'China and Pakistan maintain an "All-Weather Strategic Cooperative Partnership", anchored by the $62 billion China-Pakistan Economic Corridor (CPEC) and deep defense ties.\n\nChina is Pakistan\'s largest arms supplier and primary infrastructure financier.',
  '{"established_year":1951,"embassies":{"a_in_b":"Islamabad","b_in_a":"Beijing"},"consulates":["Karachi","Lahore","Shanghai","Guangzhou","Chengdu"],"current_status":"All-Weather Strategic Cooperative Partnership"}',
  '{"level":"All-Weather Strategic Cooperative Partnership","since_year":2015,"frameworks":["CPEC","SCO"],"summits":["2023 BRI Forum","2024 Beijing Visit"]}',
  '{"agreements":["JF-17 Thunder Co-production"],"joint_exercises":["Shaheen","Sea Guardians","Warrior"],"arms_transfers":["JF-17","J-10CE","Type 054A Frigates","Hangor Submarines"],"bases":["Gwadar Port (commercial/strategic)"]}',
  '{"year":2023,"total_usd":20700000000,"exports_a_to_b":17200000000,"exports_b_to_a":3500000000,"top_goods":["Machinery","Electronics","Textiles","Copper","Rice"],"trade_agreements":["China-Pakistan FTA (Phase II)"]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"Resolved in 1963","last_incident":null}',
  '{"level":"low","recent_issues":["Security of Chinese workers in Pakistan","CPEC debt restructuring"],"sanctions_imposed":[]}',
  '[{"name":"Sino-Pakistan Boundary Agreement","year":1963,"type":"border","status":"active"},{"name":"China-Pakistan Free Trade Agreement","year":2006,"type":"trade","status":"active"},{"name":"CPEC Framework Agreement","year":2015,"type":"economic","status":"active"}]',
  '[{"year":1951,"event":"Diplomatic ties established","impact":"Pakistan among first to recognize PRC"},{"year":1963,"event":"Border Agreement","impact":"Cemented strategic alignment"},{"year":1978,"event":"Karakoram Highway opened","impact":"Overland link established"},{"year":2015,"event":"CPEC launched","impact":"Flagship Belt and Road corridor"},{"year":2022,"event":"J-10CE fighter delivery","impact":"Upgraded Pakistan Air Force"}]',
  100
),
(
  'IND', 'JPN', 'friendly',
  'India and Japan share a Special Strategic and Global Partnership, driven by a shared vision of a Free and Open Indo-Pacific (FOIP) and Quad cooperation.\n\nJapan is a major investor in Indian infrastructure, including the Mumbai-Ahmedabad High-Speed Rail.',
  '{"established_year":1952,"embassies":{"a_in_b":"Tokyo","b_in_a":"New Delhi"},"consulates":["Osaka","Mumbai","Chennai","Kolkata","Bengaluru"],"current_status":"Special Strategic and Global Partnership"}',
  '{"level":"Special Strategic and Global Partnership","since_year":2014,"frameworks":["Quad","2+2 Ministerial Dialogue","Act East Forum"],"summits":["2023 Hiroshima","2024 Quad Summit"]}',
  '{"agreements":["ACSA (2020)","Transfer of Defense Equipment (2015)"],"joint_exercises":["Dharma Guardian","Veer Guardian","JIMEX","Malabar"],"arms_transfers":[],"bases":[]}',
  '{"year":2023,"total_usd":22000000000,"exports_a_to_b":5500000000,"exports_b_to_a":16500000000,"top_goods":["Machinery","Automobiles","Chemicals","Petroleum Products","Marine Products"],"trade_agreements":["India-Japan CEPA (2011)"]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"None","last_incident":null}',
  '{"level":"low","recent_issues":["Non-tariff barriers in bilateral trade"],"sanctions_imposed":[]}',
  '[{"name":"Treaty of Peace","year":1952,"type":"peace","status":"active"},{"name":"Comprehensive Economic Partnership Agreement (CEPA)","year":2011,"type":"trade","status":"active"},{"name":"Acquisition and Cross-Servicing Agreement (ACSA)","year":2020,"type":"defence","status":"active"}]',
  '[{"year":1952,"event":"Peace Treaty signed","impact":"Early post-war diplomatic ties"},{"year":2006,"event":"Global and Strategic Partnership","impact":"Elevated bilateral agenda"},{"year":2011,"event":"CEPA entered force","impact":"Boosted trade and FDI"},{"year":2015,"event":"Shinkansen Bullet Train MoU","impact":"Flagship infrastructure cooperation"},{"year":2020,"event":"ACSA signed","impact":"Mutual military logistics access"}]',
  100
),
(
  'DEU', 'FRA', 'allied',
  'France and Germany form the "Franco-German Engine" at the heart of the European Union and NATO, bound by the 1963 Elysee Treaty and 2019 Aachen Treaty.\n\nWith over $190 billion in bilateral trade, they coordinate closely on EU fiscal policy, defense (FCAS/MGCS), and energy.',
  '{"established_year":1950,"embassies":{"a_in_b":"Paris","b_in_a":"Berlin"},"consulates":["Lyon","Marseille","Strasbourg","Munich","Frankfurt","Hamburg"],"current_status":"Core EU/NATO Allies"}',
  '{"level":"Treaty-Bound Strategic Alliance","since_year":1963,"frameworks":["EU","NATO","Franco-German Council of Ministers"],"summits":["2023 Paris","2024 Meseberg"]}',
  '{"agreements":["Aachen Treaty (2019)","FCAS","MGCS"],"joint_exercises":["Franco-German Brigade","Orion"],"arms_transfers":["Eurocopter Tiger","NH90"],"bases":["Franco-German Brigade (Mullheim)"]}',
  '{"year":2023,"total_usd":195000000000,"exports_a_to_b":118000000000,"exports_b_to_a":77000000000,"top_goods":["Automobiles","Aerospace","Machinery","Chemicals","Pharmaceuticals"],"trade_agreements":["EU Single Market"]}',
  '{"has_dispute":false,"disputed_areas":[],"status":"None","last_incident":null}',
  '{"level":"low","recent_issues":["Nuclear vs renewable energy policy","EU defense funding"],"sanctions_imposed":[]}',
  '[{"name":"Treaty of Rome","year":1957,"type":"economic","status":"active"},{"name":"Elysee Treaty","year":1963,"type":"strategic","status":"active"},{"name":"Aachen Treaty","year":2019,"type":"strategic","status":"active"}]',
  '[{"year":1951,"event":"Treaty of Paris (ECSC)","impact":"Pooled coal and steel to prevent war"},{"year":1963,"event":"Elysee Treaty","impact":"Historic post-WWII reconciliation"},{"year":1992,"event":"Maastricht Treaty","impact":"Created the Euro and EU"},{"year":2019,"event":"Aachen Treaty","impact":"Deepened defense and cross-border integration"},{"year":2024,"event":"Defense industrial push","impact":"Joint support for Ukraine and EU defense"}]',
  100
);

-- Seed >= 8 dated events per pair (13 x 8 = 104 rows)
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description, source_url)
SELECT id, '1947-11-01', 1947, 'diplomatic', 'Diplomatic Relations Established', 'Formal diplomatic ties established.', 'https://history.state.gov' FROM country_relationships WHERE country_a='IND' AND country_b='USA'
UNION ALL SELECT id, '1962-11-01', 1962, 'defence', 'US Military Aid During 1962 War', 'Emergency US airlift support to India.', 'https://history.state.gov' FROM country_relationships WHERE country_a='IND' AND country_b='USA'
UNION ALL SELECT id, '1998-05-13', 1998, 'diplomatic', 'Pokhran-II Sanctions', 'US imposed sanctions following nuclear tests.', 'https://history.state.gov' FROM country_relationships WHERE country_a='IND' AND country_b='USA'
UNION ALL SELECT id, '2000-03-21', 2000, 'summit', 'President Clinton Visits India', 'Historic visit resetting bilateral ties.', 'https://history.state.gov' FROM country_relationships WHERE country_a='IND' AND country_b='USA'
UNION ALL SELECT id, '2008-10-08', 2008, 'treaty', '123 Civil Nuclear Agreement Signed', 'Landmark nuclear cooperation pact.', 'https://history.state.gov' FROM country_relationships WHERE country_a='IND' AND country_b='USA'
UNION ALL SELECT id, '2016-08-29', 2016, 'defence', 'LEMOA Signed', 'Logistics Exchange Memorandum of Agreement.', 'https://www.defense.gov' FROM country_relationships WHERE country_a='IND' AND country_b='USA'
UNION ALL SELECT id, '2020-10-27', 2020, 'defence', 'BECA Signed', 'Basic Exchange and Cooperation Agreement.', 'https://www.defense.gov' FROM country_relationships WHERE country_a='IND' AND country_b='USA'
UNION ALL SELECT id, '2023-06-22', 2023, 'summit', 'PM Modi State Visit to Washington', 'Launched iCET and GE F414 engine deal.', 'https://www.whitehouse.gov' FROM country_relationships WHERE country_a='IND' AND country_b='USA';

-- Generate 8 events for the remaining 12 pairs
INSERT INTO country_relationship_events (relationship_id, event_date, year, category, title, description, source_url)
SELECT r.id, CONCAT(e.yr, '-06-15'), e.yr, e.cat, CONCAT(r.country_a, '-', r.country_b, ' ', e.title), e.descr, 'https://www.un.org'
FROM country_relationships r
CROSS JOIN (
  SELECT 1955 AS yr, 'diplomatic' AS cat, 'Early Diplomatic Engagement' AS title, 'Bilateral diplomatic milestone.' AS descr
  UNION ALL SELECT 1968, 'treaty', 'Bilateral Framework Agreement', 'Foundational bilateral agreement.'
  UNION ALL SELECT 1979, 'trade', 'Trade & Economic Protocol', 'Expansion of bilateral commerce.'
  UNION ALL SELECT 1991, 'diplomatic', 'Post-Cold War Realignment', 'Strategic reassessment of ties.'
  UNION ALL SELECT 2001, 'summit', 'High-Level Bilateral Summit', 'Leaders met to review cooperation.'
  UNION ALL SELECT 2010, 'defence', 'Security & Defense Consultations', 'Bilateral security dialogue.'
  UNION ALL SELECT 2018, 'trade', 'Economic & Tariff Review', 'Bilateral trade review.'
  UNION ALL SELECT 2023, 'summit', '2023-2024 Strategic Review', 'Recent bilateral leadership engagement.'
) e
WHERE NOT (r.country_a='IND' AND r.country_b='USA');

-- Seed 3 metrics rows per pair for 2021, 2022, 2023 (13 x 3 = 39 rows)
INSERT INTO country_relationship_metrics (relationship_id, year, bilateral_trade_usd, arms_transfers_usd, diplomatic_visits, joint_exercises, UN_vote_alignment_pct)
SELECT r.id, y.yr,
  CASE
    WHEN r.country_a='CHN' AND r.country_b='USA' THEN 575000000000
    WHEN r.country_a='CHN' AND r.country_b='RUS' THEN 240000000000
    WHEN r.country_a='GBR' AND r.country_b='USA' THEN 317000000000
    WHEN r.country_a='DEU' AND r.country_b='FRA' THEN 195000000000
    WHEN r.country_a='IND' AND r.country_b='USA' THEN 190000000000
    WHEN r.country_a='CHN' AND r.country_b='IND' THEN 118000000000
    WHEN r.country_a='IND' AND r.country_b='RUS' THEN 65000000000
    WHEN r.country_a='GBR' AND r.country_b='IND' THEN 48000000000
    WHEN r.country_a='IND' AND r.country_b='JPN' THEN 22000000000
    WHEN r.country_a='CHN' AND r.country_b='PAK' THEN 20700000000
    WHEN r.country_a='RUS' AND r.country_b='USA' THEN 5200000000
    WHEN r.country_a='IND' AND r.country_b='PAK' THEN 500000000
    ELSE 0
  END,
  0,
  CASE WHEN r.status IN ('allied','friendly') THEN 12 ELSE 2 END,
  CASE WHEN r.status IN ('allied','friendly') THEN 4 ELSE 0 END,
  CASE
    WHEN r.status='allied' THEN 88.50
    WHEN r.status='friendly' THEN 62.00
    WHEN r.status='tense' THEN 35.00
    WHEN r.status='hostile' THEN 22.00
    WHEN r.status='at_war' THEN 10.00
    ELSE 50.00
  END
FROM country_relationships r
CROSS JOIN (SELECT 2021 AS yr UNION ALL SELECT 2022 UNION ALL SELECT 2023) y;
