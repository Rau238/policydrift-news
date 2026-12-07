-- Phase 3: International Organizations Membership Seed (as of 2024)
-- Target: country_organizations (country_code, org_name, member_since)
-- Organizations: UN, NATO, EU, WTO, IMF, World Bank, G7, G20, BRICS, ASEAN, AU, OPEC, OECD, SCO, Mercosur, Arab League

INSERT IGNORE INTO country_organizations (country_code, org_name, member_since) VALUES
-- G20 (19 sovereign states; EU & AU are regional members)
('ARG', 'G20', 1999), ('AUS', 'G20', 1999), ('BRA', 'G20', 1999), ('CAN', 'G20', 1999),
('CHN', 'G20', 1999), ('FRA', 'G20', 1999), ('DEU', 'G20', 1999), ('IND', 'G20', 1999),
('IDN', 'G20', 1999), ('ITA', 'G20', 1999), ('JPN', 'G20', 1999), ('MEX', 'G20', 1999),
('RUS', 'G20', 1999), ('SAU', 'G20', 1999), ('ZAF', 'G20', 1999), ('KOR', 'G20', 1999),
('TUR', 'G20', 1999), ('GBR', 'G20', 1999), ('USA', 'G20', 1999),

-- G7
('CAN', 'G7', 1976), ('FRA', 'G7', 1975), ('DEU', 'G7', 1975), ('ITA', 'G7', 1975),
('JPN', 'G7', 1975), ('GBR', 'G7', 1975), ('USA', 'G7', 1975),

-- BRICS (as of 2024: Brazil, Russia, India, China, South Africa, Egypt, Ethiopia, Iran, UAE)
('BRA', 'BRICS', 2009), ('RUS', 'BRICS', 2009), ('IND', 'BRICS', 2009), ('CHN', 'BRICS', 2009),
('ZAF', 'BRICS', 2010), ('EGY', 'BRICS', 2024), ('ETH', 'BRICS', 2024), ('IRN', 'BRICS', 2024),
('ARE', 'BRICS', 2024),

-- NATO (32 members as of 2024)
('ALB', 'NATO', 2009), ('BEL', 'NATO', 1949), ('BGR', 'NATO', 2004), ('CAN', 'NATO', 1949),
('HRV', 'NATO', 2009), ('CZE', 'NATO', 1999), ('DNK', 'NATO', 1949), ('EST', 'NATO', 2004),
('FIN', 'NATO', 2023), ('FRA', 'NATO', 1949), ('DEU', 'NATO', 1955), ('GRC', 'NATO', 1952),
('HUN', 'NATO', 1999), ('ISL', 'NATO', 1949), ('ITA', 'NATO', 1949), ('LVA', 'NATO', 2004),
('LTU', 'NATO', 2004), ('LUX', 'NATO', 1949), ('MNE', 'NATO', 2017), ('NLD', 'NATO', 1949),
('MKD', 'NATO', 2020), ('NOR', 'NATO', 1949), ('POL', 'NATO', 1999), ('PRT', 'NATO', 1949),
('ROU', 'NATO', 2004), ('SVK', 'NATO', 2004), ('SVN', 'NATO', 2004), ('ESP', 'NATO', 1982),
('SWE', 'NATO', 2024), ('TUR', 'NATO', 1952), ('GBR', 'NATO', 1949), ('USA', 'NATO', 1949),

-- EU (27 members)
('AUT', 'EU', 1995), ('BEL', 'EU', 1957), ('BGR', 'EU', 2007), ('HRV', 'EU', 2013),
('CYP', 'EU', 2004), ('CZE', 'EU', 2004), ('DNK', 'EU', 1973), ('EST', 'EU', 2004),
('FIN', 'EU', 1995), ('FRA', 'EU', 1957), ('DEU', 'EU', 1957), ('GRC', 'EU', 1981),
('HUN', 'EU', 2004), ('IRL', 'EU', 1973), ('ITA', 'EU', 1957), ('LVA', 'EU', 2004),
('LTU', 'EU', 2004), ('LUX', 'EU', 1957), ('MLT', 'EU', 2004), ('NLD', 'EU', 1957),
('POL', 'EU', 2004), ('PRT', 'EU', 1986), ('ROU', 'EU', 2007), ('SVK', 'EU', 2004),
('SVN', 'EU', 2004), ('ESP', 'EU', 1986), ('SWE', 'EU', 1995),

-- ASEAN (10 members)
('BRN', 'ASEAN', 1984), ('KHM', 'ASEAN', 1999), ('IDN', 'ASEAN', 1967), ('LAO', 'ASEAN', 1997),
('MYS', 'ASEAN', 1967), ('MMR', 'ASEAN', 1997), ('PHL', 'ASEAN', 1967), ('SGP', 'ASEAN', 1967),
('THA', 'ASEAN', 1967), ('VNM', 'ASEAN', 1995),

-- OPEC (12 members as of 2024)
('DZA', 'OPEC', 1969), ('COG', 'OPEC', 2018), ('GNQ', 'OPEC', 2017), ('GAB', 'OPEC', 1975),
('IRN', 'OPEC', 1960), ('IRQ', 'OPEC', 1960), ('KWT', 'OPEC', 1960), ('LBY', 'OPEC', 1962),
('NGA', 'OPEC', 1971), ('SAU', 'OPEC', 1960), ('ARE', 'OPEC', 1967), ('VEN', 'OPEC', 1960),

-- OECD (38 members)
('AUS', 'OECD', 1971), ('AUT', 'OECD', 1961), ('BEL', 'OECD', 1961), ('CAN', 'OECD', 1961),
('CHL', 'OECD', 2010), ('COL', 'OECD', 2020), ('CRI', 'OECD', 2021), ('CZE', 'OECD', 1995),
('DNK', 'OECD', 1961), ('EST', 'OECD', 2010), ('FIN', 'OECD', 1969), ('FRA', 'OECD', 1961),
('DEU', 'OECD', 1961), ('GRC', 'OECD', 1961), ('HUN', 'OECD', 1996), ('ISL', 'OECD', 1961),
('IRL', 'OECD', 1961), ('ISR', 'OECD', 2010), ('ITA', 'OECD', 1962), ('JPN', 'OECD', 1964),
('KOR', 'OECD', 1996), ('LVA', 'OECD', 2016), ('LTU', 'OECD', 2018), ('LUX', 'OECD', 1961),
('MEX', 'OECD', 1994), ('NLD', 'OECD', 1961), ('NZL', 'OECD', 1973), ('NOR', 'OECD', 1961),
('POL', 'OECD', 1996), ('PRT', 'OECD', 1961), ('SVK', 'OECD', 2000), ('SVN', 'OECD', 2010),
('ESP', 'OECD', 1961), ('SWE', 'OECD', 1961), ('CHE', 'OECD', 1961), ('TUR', 'OECD', 1961),
('GBR', 'OECD', 1961), ('USA', 'OECD', 1961),

-- SCO (10 members as of 2024: China, Russia, Kazakhstan, Kyrgyzstan, Tajikistan, Uzbekistan, India, Pakistan, Iran, Belarus)
('CHN', 'SCO', 2001), ('RUS', 'SCO', 2001), ('KAZ', 'SCO', 2001), ('KGZ', 'SCO', 2001),
('TJK', 'SCO', 2001), ('UZB', 'SCO', 2001), ('IND', 'SCO', 2017), ('PAK', 'SCO', 2017),
('IRN', 'SCO', 2023), ('BLR', 'SCO', 2024),

-- Mercosur (5 full members as of 2024: Argentina, Brazil, Paraguay, Uruguay, Bolivia)
('ARG', 'Mercosur', 1991), ('BRA', 'Mercosur', 1991), ('PRY', 'Mercosur', 1991),
('URY', 'Mercosur', 1991), ('BOL', 'Mercosur', 2024),

-- Arab League (22 members)
('DZA', 'Arab League', 1962), ('BHR', 'Arab League', 1971), ('COM', 'Arab League', 1993),
('DJI', 'Arab League', 1977), ('EGY', 'Arab League', 1945), ('IRQ', 'Arab League', 1945),
('JOR', 'Arab League', 1945), ('KWT', 'Arab League', 1961), ('LBN', 'Arab League', 1945),
('LBY', 'Arab League', 1953), ('MRT', 'Arab League', 1973), ('MAR', 'Arab League', 1958),
('OMN', 'Arab League', 1971), ('PSE', 'Arab League', 1976), ('QAT', 'Arab League', 1971),
('SAU', 'Arab League', 1945), ('SOM', 'Arab League', 1974), ('SDN', 'Arab League', 1956),
('SYR', 'Arab League', 1945), ('TUN', 'Arab League', 1958), ('ARE', 'Arab League', 1971),
('YEM', 'Arab League', 1945),

-- African Union (AU - 55 members)
('DZA', 'AU', 2002), ('AGO', 'AU', 2002), ('BEN', 'AU', 2002), ('BWA', 'AU', 2002),
('BFA', 'AU', 2002), ('BDI', 'AU', 2002), ('CPV', 'AU', 2002), ('CMR', 'AU', 2002),
('CAF', 'AU', 2002), ('TCD', 'AU', 2002), ('COM', 'AU', 2002), ('COG', 'AU', 2002),
('COD', 'AU', 2002), ('CIV', 'AU', 2002), ('DJI', 'AU', 2002), ('EGY', 'AU', 2002),
('GNQ', 'AU', 2002), ('ERI', 'AU', 2002), ('SWZ', 'AU', 2002), ('ETH', 'AU', 2002),
('GAB', 'AU', 2002), ('GMB', 'AU', 2002), ('GHA', 'AU', 2002), ('GIN', 'AU', 2002),
('GNB', 'AU', 2002), ('KEN', 'AU', 2002), ('LSO', 'AU', 2002), ('LBR', 'AU', 2002),
('LBY', 'AU', 2002), ('MDG', 'AU', 2002), ('MWI', 'AU', 2002), ('MLI', 'AU', 2002),
('MRT', 'AU', 2002), ('MUS', 'AU', 2002), ('MAR', 'AU', 2017), ('MOZ', 'AU', 2002),
('NAM', 'AU', 2002), ('NER', 'AU', 2002), ('NGA', 'AU', 2002), ('RWA', 'AU', 2002),
('STP', 'AU', 2002), ('SEN', 'AU', 2002), ('SYC', 'AU', 2002), ('SLE', 'AU', 2002),
('SOM', 'AU', 2002), ('ZAF', 'AU', 2002), ('SSD', 'AU', 2011), ('SDN', 'AU', 2002),
('TZA', 'AU', 2002), ('TGO', 'AU', 2002), ('TUN', 'AU', 2002), ('UGA', 'AU', 2002),
('ZMB', 'AU', 2002), ('ZWE', 'AU', 2002),

-- UN, WTO, IMF, World Bank (broadest global memberships across G20 + major states)
('AFG', 'UN', 1946), ('ALB', 'UN', 1955), ('DZA', 'UN', 1962), ('AGO', 'UN', 1976),
('ARG', 'UN', 1945), ('ARM', 'UN', 1992), ('AUS', 'UN', 1945), ('AUT', 'UN', 1955),
('AZE', 'UN', 1992), ('BHR', 'UN', 1971), ('BGD', 'UN', 1974), ('BLR', 'UN', 1945),
('BEL', 'UN', 1945), ('BOL', 'UN', 1945), ('BRA', 'UN', 1945), ('BGR', 'UN', 1955),
('KHM', 'UN', 1955), ('CAN', 'UN', 1945), ('CHL', 'UN', 1945), ('CHN', 'UN', 1945),
('COL', 'UN', 1945), ('CRI', 'UN', 1945), ('HRV', 'UN', 1992), ('CUB', 'UN', 1945),
('CZE', 'UN', 1993), ('DNK', 'UN', 1945), ('ECU', 'UN', 1945), ('EGY', 'UN', 1945),
('EST', 'UN', 1991), ('ETH', 'UN', 1945), ('FIN', 'UN', 1955), ('FRA', 'UN', 1945),
('DEU', 'UN', 1973), ('GHA', 'UN', 1957), ('GRC', 'UN', 1945), ('HUN', 'UN', 1955),
('IND', 'UN', 1945), ('IDN', 'UN', 1950), ('IRN', 'UN', 1945), ('IRQ', 'UN', 1945),
('IRL', 'UN', 1955), ('ISR', 'UN', 1949), ('ITA', 'UN', 1955), ('JPN', 'UN', 1956),
('JOR', 'UN', 1955), ('KAZ', 'UN', 1992), ('KEN', 'UN', 1963), ('KOR', 'UN', 1991),
('KWT', 'UN', 1963), ('LVA', 'UN', 1991), ('LBN', 'UN', 1945), ('LBY', 'UN', 1955),
('LTU', 'UN', 1991), ('MYS', 'UN', 1957), ('MEX', 'UN', 1945), ('MAR', 'UN', 1956),
('NLD', 'UN', 1945), ('NZL', 'UN', 1945), ('NGA', 'UN', 1960), ('NOR', 'UN', 1945),
('OMN', 'UN', 1971), ('PAK', 'UN', 1947), ('PER', 'UN', 1945), ('PHL', 'UN', 1945),
('POL', 'UN', 1945), ('PRT', 'UN', 1955), ('QAT', 'UN', 1971), ('ROU', 'UN', 1955),
('RUS', 'UN', 1945), ('SAU', 'UN', 1945), ('SGP', 'UN', 1965), ('SVK', 'UN', 1993),
('SVN', 'UN', 1992), ('ZAF', 'UN', 1945), ('ESP', 'UN', 1955), ('LKA', 'UN', 1955),
('SWE', 'UN', 1946), ('CHE', 'UN', 2002), ('SYR', 'UN', 1945), ('THA', 'UN', 1946),
('TUN', 'UN', 1956), ('TUR', 'UN', 1945), ('UKR', 'UN', 1945), ('ARE', 'UN', 1971),
('GBR', 'UN', 1945), ('USA', 'UN', 1945), ('URY', 'UN', 1945), ('UZB', 'UN', 1992),
('VEN', 'UN', 1945), ('VNM', 'UN', 1977),

-- WTO (selected major economies + G20)
('ARG', 'WTO', 1995), ('AUS', 'WTO', 1995), ('AUT', 'WTO', 1995), ('BEL', 'WTO', 1995),
('BRA', 'WTO', 1995), ('CAN', 'WTO', 1995), ('CHL', 'WTO', 1995), ('CHN', 'WTO', 2001),
('COL', 'WTO', 1995), ('CZE', 'WTO', 1995), ('DNK', 'WTO', 1995), ('EGY', 'WTO', 1995),
('FIN', 'WTO', 1995), ('FRA', 'WTO', 1995), ('DEU', 'WTO', 1995), ('GRC', 'WTO', 1995),
('HUN', 'WTO', 1995), ('IND', 'WTO', 1995), ('IDN', 'WTO', 1995), ('IRL', 'WTO', 1995),
('ISR', 'WTO', 1995), ('ITA', 'WTO', 1995), ('JPN', 'WTO', 1995), ('KEN', 'WTO', 1995),
('KOR', 'WTO', 1995), ('MYS', 'WTO', 1995), ('MEX', 'WTO', 1995), ('MAR', 'WTO', 1995),
('NLD', 'WTO', 1995), ('NZL', 'WTO', 1995), ('NGA', 'WTO', 1995), ('NOR', 'WTO', 1995),
('PAK', 'WTO', 1995), ('PER', 'WTO', 1995), ('PHL', 'WTO', 1995), ('POL', 'WTO', 1995),
('PRT', 'WTO', 1995), ('QAT', 'WTO', 1996), ('ROU', 'WTO', 1995), ('RUS', 'WTO', 2012),
('SAU', 'WTO', 2005), ('SGP', 'WTO', 1995), ('ZAF', 'WTO', 1995), ('ESP', 'WTO', 1995),
('SWE', 'WTO', 1995), ('CHE', 'WTO', 1995), ('THA', 'WTO', 1995), ('TUR', 'WTO', 1995),
('UKR', 'WTO', 2008), ('ARE', 'WTO', 1996), ('GBR', 'WTO', 1995), ('USA', 'WTO', 1995),
('VNM', 'WTO', 2007),

-- IMF & World Bank (G20 + major economies)
('ARG', 'IMF', 1956), ('AUS', 'IMF', 1947), ('BRA', 'IMF', 1946), ('CAN', 'IMF', 1945),
('CHN', 'IMF', 1945), ('FRA', 'IMF', 1945), ('DEU', 'IMF', 1952), ('IND', 'IMF', 1945),
('IDN', 'IMF', 1954), ('ITA', 'IMF', 1947), ('JPN', 'IMF', 1952), ('MEX', 'IMF', 1945),
('RUS', 'IMF', 1992), ('SAU', 'IMF', 1957), ('ZAF', 'IMF', 1945), ('KOR', 'IMF', 1955),
('TUR', 'IMF', 1947), ('GBR', 'IMF', 1945), ('USA', 'IMF', 1945),

('ARG', 'World Bank', 1956), ('AUS', 'World Bank', 1947), ('BRA', 'World Bank', 1946), ('CAN', 'World Bank', 1945),
('CHN', 'World Bank', 1945), ('FRA', 'World Bank', 1945), ('DEU', 'World Bank', 1952), ('IND', 'World Bank', 1945),
('IDN', 'World Bank', 1954), ('ITA', 'World Bank', 1947), ('JPN', 'World Bank', 1952), ('MEX', 'World Bank', 1945),
('RUS', 'World Bank', 1992), ('SAU', 'World Bank', 1957), ('ZAF', 'World Bank', 1945), ('KOR', 'World Bank', 1955),
('TUR', 'World Bank', 1947), ('GBR', 'World Bank', 1945), ('USA', 'World Bank', 1945);
