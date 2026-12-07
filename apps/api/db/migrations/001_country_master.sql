-- Phase 1: Country Master Data Foundation
-- MariaDB 10.11.8

CREATE TABLE IF NOT EXISTS countries (
    code CHAR(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PRIMARY KEY, -- ISO 3166-1 alpha-3
    code_alpha2 CHAR(2) UNIQUE,
    name_en VARCHAR(150) NOT NULL,
    name_local VARCHAR(150),
    region VARCHAR(80),
    subregion VARCHAR(80),
    flag_url VARCHAR(500),
    is_active TINYINT(1) DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS country_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    country_code CHAR(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    overview LONGTEXT,
    capital VARCHAR(120),
    geography LONGTEXT,
    head_of_state VARCHAR(200),
    head_of_government VARCHAR(200),
    political_system LONGTEXT,
    political_parties LONGTEXT,
    elections LONGTEXT,
    economy_gdp JSON, -- {year, gdp_usd, gdp_growth_pct, gdp_per_capita_usd}
    military_expenditure JSON, -- {year, usd, pct_gdp}
    imports_exports JSON, -- {year, imports_usd, exports_usd, top_partners:[]}
    international_relations LONGTEXT,
    sanctions JSON, -- {count, top_entities:[], last_checked}
    historical_developments JSON, -- [{year, event, description}]
    data_completeness TINYINT DEFAULT 0, -- 0-100 computed
    updated_by BIGINT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (country_code) REFERENCES countries (iso_alpha3) ON DELETE CASCADE,
    UNIQUE KEY uq_country (country_code)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS country_organizations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    country_code CHAR(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    org_name VARCHAR(120) NOT NULL,
    member_since YEAR,
    FOREIGN KEY (country_code) REFERENCES countries (iso_alpha3) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS country_historical_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    country_code CHAR(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    year INT,
    event_title VARCHAR(300),
    description TEXT,
    FOREIGN KEY (country_code) REFERENCES countries (iso_alpha3) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS country_sources (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    country_code CHAR(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
    field_name VARCHAR(80),
    source_name VARCHAR(120),
    source_url VARCHAR(500),
    fetched_at DATETIME
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- Seed ~195 UN-recognized countries (ISO 3166-1 alpha-3, alpha-2, name_en, region, subregion)
INSERT IGNORE INTO
    countries (
        code,
        code_alpha2,
        name_en,
        region,
        subregion
    )
VALUES (
        'AFG',
        'AF',
        'Afghanistan',
        'Asia',
        'Southern Asia'
    ),
    (
        'ALB',
        'AL',
        'Albania',
        'Europe',
        'Southern Europe'
    ),
    (
        'DZA',
        'DZ',
        'Algeria',
        'Africa',
        'Northern Africa'
    ),
    (
        'AND',
        'AD',
        'Andorra',
        'Europe',
        'Southern Europe'
    ),
    (
        'AGO',
        'AO',
        'Angola',
        'Africa',
        'Middle Africa'
    ),
    (
        'ATG',
        'AG',
        'Antigua and Barbuda',
        'Americas',
        'Caribbean'
    ),
    (
        'ARG',
        'AR',
        'Argentina',
        'Americas',
        'South America'
    ),
    (
        'ARM',
        'AM',
        'Armenia',
        'Asia',
        'Western Asia'
    ),
    (
        'AUS',
        'AU',
        'Australia',
        'Oceania',
        'Australia and New Zealand'
    ),
    (
        'AUT',
        'AT',
        'Austria',
        'Europe',
        'Western Europe'
    ),
    (
        'AZE',
        'AZ',
        'Azerbaijan',
        'Asia',
        'Western Asia'
    ),
    (
        'BHS',
        'BS',
        'Bahamas',
        'Americas',
        'Caribbean'
    ),
    (
        'BHR',
        'BH',
        'Bahrain',
        'Asia',
        'Western Asia'
    ),
    (
        'BGD',
        'BD',
        'Bangladesh',
        'Asia',
        'Southern Asia'
    ),
    (
        'BRB',
        'BB',
        'Barbados',
        'Americas',
        'Caribbean'
    ),
    (
        'BLR',
        'BY',
        'Belarus',
        'Europe',
        'Eastern Europe'
    ),
    (
        'BEL',
        'BE',
        'Belgium',
        'Europe',
        'Western Europe'
    ),
    (
        'BLZ',
        'BZ',
        'Belize',
        'Americas',
        'Central America'
    ),
    (
        'BEN',
        'BJ',
        'Benin',
        'Africa',
        'Western Africa'
    ),
    (
        'BTN',
        'BT',
        'Bhutan',
        'Asia',
        'Southern Asia'
    ),
    (
        'BOL',
        'BO',
        'Bolivia',
        'Americas',
        'South America'
    ),
    (
        'BIH',
        'BA',
        'Bosnia and Herzegovina',
        'Europe',
        'Southern Europe'
    ),
    (
        'BWA',
        'BW',
        'Botswana',
        'Africa',
        'Southern Africa'
    ),
    (
        'BRA',
        'BR',
        'Brazil',
        'Americas',
        'South America'
    ),
    (
        'BRN',
        'BN',
        'Brunei Darussalam',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'BGR',
        'BG',
        'Bulgaria',
        'Europe',
        'Eastern Europe'
    ),
    (
        'BFA',
        'BF',
        'Burkina Faso',
        'Africa',
        'Western Africa'
    ),
    (
        'BDI',
        'BI',
        'Burundi',
        'Africa',
        'Eastern Africa'
    ),
    (
        'CPV',
        'CV',
        'Cabo Verde',
        'Africa',
        'Western Africa'
    ),
    (
        'KHM',
        'KH',
        'Cambodia',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'CMR',
        'CM',
        'Cameroon',
        'Africa',
        'Middle Africa'
    ),
    (
        'CAN',
        'CA',
        'Canada',
        'Americas',
        'Northern America'
    ),
    (
        'CAF',
        'CF',
        'Central African Republic',
        'Africa',
        'Middle Africa'
    ),
    (
        'TCD',
        'TD',
        'Chad',
        'Africa',
        'Middle Africa'
    ),
    (
        'CHL',
        'CL',
        'Chile',
        'Americas',
        'South America'
    ),
    (
        'CHN',
        'CN',
        'China',
        'Asia',
        'Eastern Asia'
    ),
    (
        'COL',
        'CO',
        'Colombia',
        'Americas',
        'South America'
    ),
    (
        'COM',
        'KM',
        'Comoros',
        'Africa',
        'Eastern Africa'
    ),
    (
        'COG',
        'CG',
        'Congo',
        'Africa',
        'Middle Africa'
    ),
    (
        'COD',
        'CD',
        'Congo, Democratic Republic of the',
        'Africa',
        'Middle Africa'
    ),
    (
        'CRI',
        'CR',
        'Costa Rica',
        'Americas',
        'Central America'
    ),
    (
        'CIV',
        'CI',
        'Cote d''Ivoire',
        'Africa',
        'Western Africa'
    ),
    (
        'HRV',
        'HR',
        'Croatia',
        'Europe',
        'Southern Europe'
    ),
    (
        'CUB',
        'CU',
        'Cuba',
        'Americas',
        'Caribbean'
    ),
    (
        'CYP',
        'CY',
        'Cyprus',
        'Asia',
        'Western Asia'
    ),
    (
        'CZE',
        'CZ',
        'Czechia',
        'Europe',
        'Eastern Europe'
    ),
    (
        'DNK',
        'DK',
        'Denmark',
        'Europe',
        'Northern Europe'
    ),
    (
        'DJI',
        'DJ',
        'Djibouti',
        'Africa',
        'Eastern Africa'
    ),
    (
        'DMA',
        'DM',
        'Dominica',
        'Americas',
        'Caribbean'
    ),
    (
        'DOM',
        'DO',
        'Dominican Republic',
        'Americas',
        'Caribbean'
    ),
    (
        'ECU',
        'EC',
        'Ecuador',
        'Americas',
        'South America'
    ),
    (
        'EGY',
        'EG',
        'Egypt',
        'Africa',
        'Northern Africa'
    ),
    (
        'SLV',
        'SV',
        'El Salvador',
        'Americas',
        'Central America'
    ),
    (
        'GNQ',
        'GQ',
        'Equatorial Guinea',
        'Africa',
        'Middle Africa'
    ),
    (
        'ERI',
        'ER',
        'Eritrea',
        'Africa',
        'Eastern Africa'
    ),
    (
        'EST',
        'EE',
        'Estonia',
        'Europe',
        'Northern Europe'
    ),
    (
        'SWZ',
        'SZ',
        'Eswatini',
        'Africa',
        'Southern Africa'
    ),
    (
        'ETH',
        'ET',
        'Ethiopia',
        'Africa',
        'Eastern Africa'
    ),
    (
        'FJI',
        'FJ',
        'Fiji',
        'Oceania',
        'Melanesia'
    ),
    (
        'FIN',
        'FI',
        'Finland',
        'Europe',
        'Northern Europe'
    ),
    (
        'FRA',
        'FR',
        'France',
        'Europe',
        'Western Europe'
    ),
    (
        'GAB',
        'GA',
        'Gabon',
        'Africa',
        'Middle Africa'
    ),
    (
        'GMB',
        'GM',
        'Gambia',
        'Africa',
        'Western Africa'
    ),
    (
        'GEO',
        'GE',
        'Georgia',
        'Asia',
        'Western Asia'
    ),
    (
        'DEU',
        'DE',
        'Germany',
        'Europe',
        'Western Europe'
    ),
    (
        'GHA',
        'GH',
        'Ghana',
        'Africa',
        'Western Africa'
    ),
    (
        'GRC',
        'GR',
        'Greece',
        'Europe',
        'Southern Europe'
    ),
    (
        'GRD',
        'GD',
        'Grenada',
        'Americas',
        'Caribbean'
    ),
    (
        'GTM',
        'GT',
        'Guatemala',
        'Americas',
        'Central America'
    ),
    (
        'GIN',
        'GN',
        'Guinea',
        'Africa',
        'Western Africa'
    ),
    (
        'GNB',
        'GW',
        'Guinea-Bissau',
        'Africa',
        'Western Africa'
    ),
    (
        'GUY',
        'GY',
        'Guyana',
        'Americas',
        'South America'
    ),
    (
        'HTI',
        'HT',
        'Haiti',
        'Americas',
        'Caribbean'
    ),
    (
        'HND',
        'HN',
        'Honduras',
        'Americas',
        'Central America'
    ),
    (
        'HUN',
        'HU',
        'Hungary',
        'Europe',
        'Eastern Europe'
    ),
    (
        'ISL',
        'IS',
        'Iceland',
        'Europe',
        'Northern Europe'
    ),
    (
        'IND',
        'IN',
        'India',
        'Asia',
        'Southern Asia'
    ),
    (
        'IDN',
        'ID',
        'Indonesia',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'IRN',
        'IR',
        'Iran',
        'Asia',
        'Southern Asia'
    ),
    (
        'IRQ',
        'IQ',
        'Iraq',
        'Asia',
        'Western Asia'
    ),
    (
        'IRL',
        'IE',
        'Ireland',
        'Europe',
        'Northern Europe'
    ),
    (
        'ISR',
        'IL',
        'Israel',
        'Asia',
        'Western Asia'
    ),
    (
        'ITA',
        'IT',
        'Italy',
        'Europe',
        'Southern Europe'
    ),
    (
        'JAM',
        'JM',
        'Jamaica',
        'Americas',
        'Caribbean'
    ),
    (
        'JPN',
        'JP',
        'Japan',
        'Asia',
        'Eastern Asia'
    ),
    (
        'JOR',
        'JO',
        'Jordan',
        'Asia',
        'Western Asia'
    ),
    (
        'KAZ',
        'KZ',
        'Kazakhstan',
        'Asia',
        'Central Asia'
    ),
    (
        'KEN',
        'KE',
        'Kenya',
        'Africa',
        'Eastern Africa'
    ),
    (
        'KIR',
        'KI',
        'Kiribati',
        'Oceania',
        'Micronesia'
    ),
    (
        'PRK',
        'KP',
        'Korea, Democratic People''s Republic of',
        'Asia',
        'Eastern Asia'
    ),
    (
        'KOR',
        'KR',
        'Korea, Republic of',
        'Asia',
        'Eastern Asia'
    ),
    (
        'KWT',
        'KW',
        'Kuwait',
        'Asia',
        'Western Asia'
    ),
    (
        'KGZ',
        'KG',
        'Kyrgyzstan',
        'Asia',
        'Central Asia'
    ),
    (
        'LAO',
        'LA',
        'Laos',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'LVA',
        'LV',
        'Latvia',
        'Europe',
        'Northern Europe'
    ),
    (
        'LBN',
        'LB',
        'Lebanon',
        'Asia',
        'Western Asia'
    ),
    (
        'LSO',
        'LS',
        'Lesotho',
        'Africa',
        'Southern Africa'
    ),
    (
        'LBR',
        'LR',
        'Liberia',
        'Africa',
        'Western Africa'
    ),
    (
        'LBY',
        'LY',
        'Libya',
        'Africa',
        'Northern Africa'
    ),
    (
        'LIE',
        'LI',
        'Liechtenstein',
        'Europe',
        'Western Europe'
    ),
    (
        'LTU',
        'LT',
        'Lithuania',
        'Europe',
        'Northern Europe'
    ),
    (
        'LUX',
        'LU',
        'Luxembourg',
        'Europe',
        'Western Europe'
    ),
    (
        'MDG',
        'MG',
        'Madagascar',
        'Africa',
        'Eastern Africa'
    ),
    (
        'MWI',
        'MW',
        'Malawi',
        'Africa',
        'Eastern Africa'
    ),
    (
        'MYS',
        'MY',
        'Malaysia',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'MDV',
        'MV',
        'Maldives',
        'Asia',
        'Southern Asia'
    ),
    (
        'MLI',
        'ML',
        'Mali',
        'Africa',
        'Western Africa'
    ),
    (
        'MLT',
        'MT',
        'Malta',
        'Europe',
        'Southern Europe'
    ),
    (
        'MHL',
        'MH',
        'Marshall Islands',
        'Oceania',
        'Micronesia'
    ),
    (
        'MRT',
        'MR',
        'Mauritania',
        'Africa',
        'Western Africa'
    ),
    (
        'MUS',
        'MU',
        'Mauritius',
        'Africa',
        'Eastern Africa'
    ),
    (
        'MEX',
        'MX',
        'Mexico',
        'Americas',
        'Central America'
    ),
    (
        'FSM',
        'FM',
        'Micronesia',
        'Oceania',
        'Micronesia'
    ),
    (
        'MDA',
        'MD',
        'Moldova',
        'Europe',
        'Eastern Europe'
    ),
    (
        'MCO',
        'MC',
        'Monaco',
        'Europe',
        'Western Europe'
    ),
    (
        'MNG',
        'MN',
        'Mongolia',
        'Asia',
        'Eastern Asia'
    ),
    (
        'MNE',
        'ME',
        'Montenegro',
        'Europe',
        'Southern Europe'
    ),
    (
        'MAR',
        'MA',
        'Morocco',
        'Africa',
        'Northern Africa'
    ),
    (
        'MOZ',
        'MZ',
        'Mozambique',
        'Africa',
        'Eastern Africa'
    ),
    (
        'MMR',
        'MM',
        'Myanmar',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'NAM',
        'NA',
        'Namibia',
        'Africa',
        'Southern Africa'
    ),
    (
        'NRU',
        'NR',
        'Nauru',
        'Oceania',
        'Micronesia'
    ),
    (
        'NPL',
        'NP',
        'Nepal',
        'Asia',
        'Southern Asia'
    ),
    (
        'NLD',
        'NL',
        'Netherlands',
        'Europe',
        'Western Europe'
    ),
    (
        'NZL',
        'NZ',
        'New Zealand',
        'Oceania',
        'Australia and New Zealand'
    ),
    (
        'NIC',
        'NI',
        'Nicaragua',
        'Americas',
        'Central America'
    ),
    (
        'NER',
        'NE',
        'Niger',
        'Africa',
        'Western Africa'
    ),
    (
        'NGA',
        'NG',
        'Nigeria',
        'Africa',
        'Western Africa'
    ),
    (
        'MKD',
        'MK',
        'North Macedonia',
        'Europe',
        'Southern Europe'
    ),
    (
        'NOR',
        'NO',
        'Norway',
        'Europe',
        'Northern Europe'
    ),
    (
        'OMN',
        'OM',
        'Oman',
        'Asia',
        'Western Asia'
    ),
    (
        'PAK',
        'PK',
        'Pakistan',
        'Asia',
        'Southern Asia'
    ),
    (
        'PLW',
        'PW',
        'Palau',
        'Oceania',
        'Micronesia'
    ),
    (
        'PSE',
        'PS',
        'Palestine',
        'Asia',
        'Western Asia'
    ),
    (
        'PAN',
        'PA',
        'Panama',
        'Americas',
        'Central America'
    ),
    (
        'PNG',
        'PG',
        'Papua New Guinea',
        'Oceania',
        'Melanesia'
    ),
    (
        'PRY',
        'PY',
        'Paraguay',
        'Americas',
        'South America'
    ),
    (
        'PER',
        'PE',
        'Peru',
        'Americas',
        'South America'
    ),
    (
        'PHL',
        'PH',
        'Philippines',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'POL',
        'PL',
        'Poland',
        'Europe',
        'Eastern Europe'
    ),
    (
        'PRT',
        'PT',
        'Portugal',
        'Europe',
        'Southern Europe'
    ),
    (
        'QAT',
        'QA',
        'Qatar',
        'Asia',
        'Western Asia'
    ),
    (
        'ROU',
        'RO',
        'Romania',
        'Europe',
        'Eastern Europe'
    ),
    (
        'RUS',
        'RU',
        'Russian Federation',
        'Europe',
        'Eastern Europe'
    ),
    (
        'RWA',
        'RW',
        'Rwanda',
        'Africa',
        'Eastern Africa'
    ),
    (
        'KNA',
        'KN',
        'Saint Kitts and Nevis',
        'Americas',
        'Caribbean'
    ),
    (
        'LCA',
        'LC',
        'Saint Lucia',
        'Americas',
        'Caribbean'
    ),
    (
        'VCT',
        'VC',
        'Saint Vincent and the Grenadines',
        'Americas',
        'Caribbean'
    ),
    (
        'WSM',
        'WS',
        'Samoa',
        'Oceania',
        'Polynesia'
    ),
    (
        'SMR',
        'SM',
        'San Marino',
        'Europe',
        'Southern Europe'
    ),
    (
        'STP',
        'ST',
        'Sao Tome and Principe',
        'Africa',
        'Middle Africa'
    ),
    (
        'SAU',
        'SA',
        'Saudi Arabia',
        'Asia',
        'Western Asia'
    ),
    (
        'SEN',
        'SN',
        'Senegal',
        'Africa',
        'Western Africa'
    ),
    (
        'SRB',
        'RS',
        'Serbia',
        'Europe',
        'Southern Europe'
    ),
    (
        'SYC',
        'SC',
        'Seychelles',
        'Africa',
        'Eastern Africa'
    ),
    (
        'SLE',
        'SL',
        'Sierra Leone',
        'Africa',
        'Western Africa'
    ),
    (
        'SGP',
        'SG',
        'Singapore',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'SVK',
        'SK',
        'Slovakia',
        'Europe',
        'Eastern Europe'
    ),
    (
        'SVN',
        'SI',
        'Slovenia',
        'Europe',
        'Southern Europe'
    ),
    (
        'SLB',
        'SB',
        'Solomon Islands',
        'Oceania',
        'Melanesia'
    ),
    (
        'SOM',
        'SO',
        'Somalia',
        'Africa',
        'Eastern Africa'
    ),
    (
        'ZAF',
        'ZA',
        'South Africa',
        'Africa',
        'Southern Africa'
    ),
    (
        'SSD',
        'SS',
        'South Sudan',
        'Africa',
        'Eastern Africa'
    ),
    (
        'ESP',
        'ES',
        'Spain',
        'Europe',
        'Southern Europe'
    ),
    (
        'LKA',
        'LK',
        'Sri Lanka',
        'Asia',
        'Southern Asia'
    ),
    (
        'SDN',
        'SD',
        'Sudan',
        'Africa',
        'Northern Africa'
    ),
    (
        'SUR',
        'SR',
        'Suriname',
        'Americas',
        'South America'
    ),
    (
        'SWE',
        'SE',
        'Sweden',
        'Europe',
        'Northern Europe'
    ),
    (
        'CHE',
        'CH',
        'Switzerland',
        'Europe',
        'Western Europe'
    ),
    (
        'SYR',
        'SY',
        'Syrian Arab Republic',
        'Asia',
        'Western Asia'
    ),
    (
        'TJK',
        'TJ',
        'Tajikistan',
        'Asia',
        'Central Asia'
    ),
    (
        'TZA',
        'TZ',
        'Tanzania',
        'Africa',
        'Eastern Africa'
    ),
    (
        'THA',
        'TH',
        'Thailand',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'TLS',
        'TL',
        'Timor-Leste',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'TGO',
        'TG',
        'Togo',
        'Africa',
        'Western Africa'
    ),
    (
        'TON',
        'TO',
        'Tonga',
        'Oceania',
        'Polynesia'
    ),
    (
        'TTO',
        'TT',
        'Trinidad and Tobago',
        'Americas',
        'Caribbean'
    ),
    (
        'TUN',
        'TN',
        'Tunisia',
        'Africa',
        'Northern Africa'
    ),
    (
        'TUR',
        'TR',
        'Turkiye',
        'Asia',
        'Western Asia'
    ),
    (
        'TKM',
        'TM',
        'Turkmenistan',
        'Asia',
        'Central Asia'
    ),
    (
        'TUV',
        'TV',
        'Tuvalu',
        'Oceania',
        'Polynesia'
    ),
    (
        'UGA',
        'UG',
        'Uganda',
        'Africa',
        'Eastern Africa'
    ),
    (
        'UKR',
        'UA',
        'Ukraine',
        'Europe',
        'Eastern Europe'
    ),
    (
        'ARE',
        'AE',
        'United Arab Emirates',
        'Asia',
        'Western Asia'
    ),
    (
        'GBR',
        'GB',
        'United Kingdom',
        'Europe',
        'Northern Europe'
    ),
    (
        'USA',
        'US',
        'United States of America',
        'Americas',
        'Northern America'
    ),
    (
        'URY',
        'UY',
        'Uruguay',
        'Americas',
        'South America'
    ),
    (
        'UZB',
        'UZ',
        'Uzbekistan',
        'Asia',
        'Central Asia'
    ),
    (
        'VUT',
        'VU',
        'Vanuatu',
        'Oceania',
        'Melanesia'
    ),
    (
        'VAT',
        'VA',
        'Holy See (Vatican City State)',
        'Europe',
        'Southern Europe'
    ),
    (
        'VEN',
        'VE',
        'Venezuela',
        'Americas',
        'South America'
    ),
    (
        'VNM',
        'VN',
        'Viet Nam',
        'Asia',
        'South-Eastern Asia'
    ),
    (
        'YEM',
        'YE',
        'Yemen',
        'Asia',
        'Western Asia'
    ),
    (
        'ZMB',
        'ZM',
        'Zambia',
        'Africa',
        'Eastern Africa'
    ),
    (
        'ZWE',
        'ZW',
        'Zimbabwe',
        'Africa',
        'Eastern Africa'
    );