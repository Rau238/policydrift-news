/**
 * Country Tagger (Phase 4)
 * Maps country names, common aliases, demonyms, and capital cities to ISO3 codes.
 */

const COUNTRY_DICTIONARY = {
  // Major powers & G20
  'united states': 'USA', 'u.s.': 'USA', 'u.s.a.': 'USA', 'usa': 'USA', 'america': 'USA', 'american': 'USA', 'americans': 'USA', 'washington': 'USA', 'white house': 'USA', 'pentagon': 'USA',
  'china': 'CHN', 'chinese': 'CHN', 'beijing': 'CHN', 'shanghai': 'CHN', 'prc': 'CHN',
  'russia': 'RUS', 'russian': 'RUS', 'russians': 'RUS', 'moscow': 'RUS', 'kremlin': 'RUS',
  'united kingdom': 'GBR', 'britain': 'GBR', 'british': 'GBR', 'uk': 'GBR', 'u.k.': 'GBR', 'england': 'GBR', 'london': 'GBR', 'scotland': 'GBR', 'wales': 'GBR',
  'france': 'FRA', 'french': 'FRA', 'paris': 'FRA',
  'germany': 'DEU', 'german': 'DEU', 'germans': 'DEU', 'berlin': 'DEU',
  'india': 'IND', 'indian': 'IND', 'indians': 'IND', 'new delhi': 'IND', 'delhi': 'IND', 'mumbai': 'IND',
  'japan': 'JPN', 'japanese': 'JPN', 'tokyo': 'JPN',
  'brazil': 'BRA', 'brazilian': 'BRA', 'brasilia': 'BRA', 'rio de janeiro': 'BRA',
  'south africa': 'ZAF', 'south african': 'ZAF', 'pretoria': 'ZAF', 'johannesburg': 'ZAF', 'cape town': 'ZAF',
  'canada': 'CAN', 'canadian': 'CAN', 'ottawa': 'CAN',
  'australia': 'AUS', 'australian': 'AUS', 'canberra': 'AUS', 'sydney': 'AUS',
  'italy': 'ITA', 'italian': 'ITA', 'rome': 'ITA',
  'spain': 'ESP', 'spanish': 'ESP', 'madrid': 'ESP',
  'south korea': 'KOR', 'korean': 'KOR', 'seoul': 'KOR',
  'north korea': 'PRK', 'pyongyang': 'PRK',
  'mexico': 'MEX', 'mexican': 'MEX', 'mexico city': 'MEX',
  'indonesia': 'IDN', 'indonesian': 'IDN', 'jakarta': 'IDN',
  'turkey': 'TUR', 'turkish': 'TUR', 'türkiye': 'TUR', 'ankara': 'TUR', 'istanbul': 'TUR',
  'saudi arabia': 'SAU', 'saudi': 'SAU', 'riyadh': 'SAU',
  'argentina': 'ARG', 'argentine': 'ARG', 'buenos aires': 'ARG',

  // Europe
  'ukraine': 'UKR', 'ukrainian': 'UKR', 'kyiv': 'UKR', 'kiev': 'UKR',
  'poland': 'POL', 'polish': 'POL', 'warsaw': 'POL',
  'netherlands': 'NLD', 'dutch': 'NLD', 'amsterdam': 'NLD',
  'belgium': 'BEL', 'belgian': 'BEL', 'brussels': 'BEL',
  'switzerland': 'CHE', 'swiss': 'CHE', 'bern': 'CHE', 'geneva': 'CHE',
  'sweden': 'SWE', 'swedish': 'SWE', 'stockholm': 'SWE',
  'norway': 'NOR', 'norwegian': 'NOR', 'oslo': 'NOR',
  'denmark': 'DNK', 'danish': 'DNK', 'copenhagen': 'DNK',
  'finland': 'FIN', 'finnish': 'FIN', 'helsinki': 'FIN',
  'austria': 'AUT', 'austrian': 'AUT', 'vienna': 'AUT',
  'greece': 'GRC', 'greek': 'GRC', 'athens': 'GRC',
  'portugal': 'PRT', 'portuguese': 'PRT', 'lisbon': 'PRT',
  'ireland': 'IRL', 'irish': 'IRL', 'dublin': 'IRL',
  'czechia': 'CZE', 'czech republic': 'CZE', 'czech': 'CZE', 'prague': 'CZE',
  'romania': 'ROU', 'romanian': 'ROU', 'bucharest': 'ROU',
  'hungary': 'HUN', 'hungarian': 'HUN', 'budapest': 'HUN',
  'belarus': 'BLR', 'belarusian': 'BLR', 'minsk': 'BLR',
  'serbia': 'SRB', 'serbian': 'SRB', 'belgrade': 'SRB',
  'croatia': 'HRV', 'croatian': 'HRV', 'zagreb': 'HRV',
  'bulgaria': 'BGR', 'bulgarian': 'BGR', 'sofia': 'BGR',
  'slovakia': 'SVK', 'slovak': 'SVK', 'bratislava': 'SVK',
  'slovenia': 'SVN', 'slovenian': 'SVN', 'ljubljana': 'SVN',
  'lithuania': 'LTU', 'lithuanian': 'LTU', 'vilnius': 'LTU',
  'latvia': 'LVA', 'latvian': 'LVA', 'riga': 'LVA',
  'estonia': 'EST', 'estonian': 'EST', 'tallinn': 'EST',
  'iceland': 'ISL', 'icelandic': 'ISL', 'reykjavik': 'ISL',
  'luxembourg': 'LUX', 'malta': 'MLT', 'cyprus': 'CYP', 'nicosia': 'CYP',
  'albania': 'ALB', 'tirana': 'ALB', 'moldova': 'MDA', 'chisinau': 'MDA',
  'north macedonia': 'MKD', 'skopje': 'MKD', 'montenegro': 'MNE', 'podgorica': 'MNE',
  'bosnia': 'BIH', 'sarajevo': 'BIH',

  // Middle East & North Africa
  'israel': 'ISR', 'israeli': 'ISR', 'jerusalem': 'ISR', 'tel aviv': 'ISR',
  'palestine': 'PSE', 'palestinian': 'PSE', 'gaza': 'PSE', 'west bank': 'PSE', 'ramallah': 'PSE',
  'iran': 'IRN', 'iranian': 'IRN', 'tehran': 'IRN',
  'iraq': 'IRQ', 'iraqi': 'IRQ', 'baghdad': 'IRQ',
  'syria': 'SYR', 'syrian': 'SYR', 'damascus': 'SYR',
  'lebanon': 'LBN', 'lebanese': 'LBN', 'beirut': 'LBN',
  'jordan': 'JOR', 'jordanian': 'JOR', 'amman': 'JOR',
  'egypt': 'EGY', 'egyptian': 'EGY', 'cairo': 'EGY',
  'united arab emirates': 'ARE', 'uae': 'ARE', 'emirati': 'ARE', 'dubai': 'ARE', 'abu dhabi': 'ARE',
  'qatar': 'QAT', 'qatari': 'QAT', 'doha': 'QAT',
  'kuwait': 'KWT', 'kuwaiti': 'KWT',
  'bahrain': 'BHR', 'manama': 'BHR',
  'oman': 'OMN', 'omani': 'OMN', 'muscat': 'OMN',
  'yemen': 'YEM', 'yemeni': 'YEM', 'sanaa': 'YEM',
  'morocco': 'MAR', 'moroccan': 'MAR', 'rabat': 'MAR',
  'algeria': 'DZA', 'algerian': 'DZA', 'algiers': 'DZA',
  'tunisia': 'TUN', 'tunisian': 'TUN', 'tunis': 'TUN',
  'libya': 'LBY', 'libyan': 'LBY', 'tripoli': 'LBY',

  // Asia-Pacific
  'pakistan': 'PAK', 'pakistani': 'PAK', 'islamabad': 'PAK', 'karachi': 'PAK',
  'bangladesh': 'BGD', 'bangladeshi': 'BGD', 'dhaka': 'BGD',
  'afghanistan': 'AFG', 'afghan': 'AFG', 'kabul': 'AFG',
  'sri lanka': 'LKA', 'sri lankan': 'LKA', 'colombo': 'LKA',
  'nepal': 'NPL', 'nepalese': 'NPL', 'kathmandu': 'NPL',
  'bhutan': 'BTN', 'thimphu': 'BTN', 'maldives': 'MDV', 'male': 'MDV',
  'vietnam': 'VNM', 'vietnamese': 'VNM', 'hanoi': 'VNM',
  'thailand': 'THA', 'thai': 'THA', 'bangkok': 'THA',
  'philippines': 'PHL', 'filipino': 'PHL', 'manila': 'PHL',
  'malaysia': 'MYS', 'malaysian': 'MYS', 'kuala lumpur': 'MYS',
  'singapore': 'SGP', 'singaporean': 'SGP',
  'myanmar': 'MMR', 'burma': 'MMR', 'naypyidaw': 'MMR',
  'cambodia': 'KHM', 'cambodian': 'KHM', 'phnom penh': 'KHM',
  'laos': 'LAO', 'vientiane': 'LAO',
  'taiwan': 'TWN', 'taiwanese': 'TWN', 'taipei': 'TWN',
  'mongolia': 'MNG', 'ulaanbaatar': 'MNG',
  'kazakhstan': 'KAZ', 'kazakh': 'KAZ', 'astana': 'KAZ',
  'uzbekistan': 'UZB', 'tashkent': 'UZB',
  'new zealand': 'NZL', 'wellington': 'NZL', 'auckland': 'NZL',

  // Africa
  'nigeria': 'NGA', 'nigerian': 'NGA', 'abuja': 'NGA', 'lagos': 'NGA',
  'kenya': 'KEN', 'kenyan': 'KEN', 'nairobi': 'KEN',
  'ethiopia': 'ETH', 'ethiopian': 'ETH', 'addis ababa': 'ETH',
  'ghana': 'GHA', 'ghanaian': 'GHA', 'accra': 'GHA',
  'sudan': 'SDN', 'sudanese': 'SDN', 'khartoum': 'SDN',
  'south sudan': 'SSD', 'juba': 'SSD',
  'somalia': 'SOM', 'somali': 'SOM', 'mogadishu': 'SOM',
  'tanzania': 'TZA', 'tanzanian': 'TZA', 'dodoma': 'TZA',
  'uganda': 'UGA', 'ugandan': 'UGA', 'kampala': 'UGA',
  'rwanda': 'RWA', 'rwandan': 'RWA', 'kigali': 'RWA',
  'angola': 'AGO', 'luanda': 'AGO',
  'zimbabwe': 'ZWE', 'harare': 'ZWE',
  'zambia': 'ZMB', 'lusaka': 'ZMB',
  'senegal': 'SEN', 'dakar': 'SEN',
  'mali': 'MLI', 'bamako': 'MLI',
  'niger': 'NER', 'niamey': 'NER',
  'chad': 'TCD', 'ndjamena': 'TCD',
  'cameroon': 'CMR', 'yaounde': 'CMR',
  'ivory coast': 'CIV', 'abidjan': 'CIV',
  'congo': 'COD', 'kinshasa': 'COD',

  // Americas
  'colombia': 'COL', 'colombian': 'COL', 'bogota': 'COL',
  'chile': 'CHL', 'chilean': 'CHL', 'santiago': 'CHL',
  'peru': 'PER', 'peruvian': 'PER', 'lima': 'PER',
  'venezuela': 'VEN', 'venezuelan': 'VEN', 'caracas': 'VEN',
  'ecuador': 'ECU', 'quito': 'ECU',
  'bolivia': 'BOL', 'la paz': 'BOL',
  'paraguay': 'PRY', 'asuncion': 'PRY',
  'uruguay': 'URY', 'montevideo': 'URY',
  'cuba': 'CUB', 'cuban': 'CUB', 'havana': 'CUB',
  'panama': 'PAN', 'costa rica': 'CRI', 'san jose': 'CRI',
  'guatemala': 'GTM', 'honduras': 'HND', 'el salvador': 'SLV', 'nicaragua': 'NIC',
  'haiti': 'HTI', 'port-au-prince': 'HTI', 'jamaica': 'JAM', 'kingston': 'JAM',
};

// Pre-compile word-boundary regexes sorted by descending phrase length
const COMPILED_ENTRIES = Object.entries(COUNTRY_DICTIONARY)
  .sort((a, b) => b[0].length - a[0].length)
  .map(([term, code]) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return {
      code,
      regex: new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i'),
    };
  });

/**
 * Detect country ISO3 codes from article title and summary.
 * @param {string} title
 * @param {string} summary
 * @returns {string} Comma-separated ISO3 codes, e.g. "USA,CHN"
 */
export function tagCountries(title = '', summary = '') {
  const text = `${title || ''} ${summary || ''}`.trim();
  if (!text) return '';

  const found = new Set();
  for (const { code, regex } of COMPILED_ENTRIES) {
    if (!found.has(code) && regex.test(text)) {
      found.add(code);
    }
  }
  return Array.from(found).join(',');
}

/**
 * Detect canonical relationship pairs from article title and summary.
 * @param {string} title
 * @param {string} summary
 * @returns {string|null} Comma-separated canonical pairs e.g. "CHN-USA,IND-USA" or null
 */
export function tagRelationships(title = '', summary = '') {
  const codes = tagCountries(title, summary)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (codes.length < 2) return null;

  const pairs = new Set();
  for (let i = 0; i < codes.length; i += 1) {
    for (let j = i + 1; j < codes.length; j += 1) {
      const [a, b] = codes[i] < codes[j] ? [codes[i], codes[j]] : [codes[j], codes[i]];
      pairs.add(`${a}-${b}`);
    }
  }
  return [...pairs].join(',');
}
