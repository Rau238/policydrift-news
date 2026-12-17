const SECTIONS = [
  { key: 'demographics', label: 'Demographics & Society', order: 1 },
  { key: 'geography', label: 'Geography & Borders', order: 2 },
  { key: 'health', label: 'Health & Pandemic', order: 3 },
  { key: 'energy', label: 'Energy & Critical Minerals', order: 4 },
  { key: 'infrastructure', label: 'Infrastructure & Connectivity', order: 5 },
  { key: 'finance', label: 'Finance & Investment', order: 6 },
  { key: 'governance_rights', label: 'Human Rights & Governance', order: 7 },
  { key: 'cyber_tech', label: 'Tech, Cyber & Space', order: 8 },
  { key: 'soft_power', label: 'Culture & Soft Power', order: 9 },
  { key: 'disinfo', label: 'Disinformation & Influence', order: 10 },
  { key: 'risk', label: 'Risk & Strategic Outlook', order: 11 },
  { key: 'bilateral_relations', label: 'Bilateral Relations', order: 12 },
  { key: 'calendar', label: 'Calendar Events', order: 13 },
];

const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.key, s]));

function getSectionMeta(key) {
  return SECTION_MAP[key] || null;
}

module.exports = { SECTIONS, SECTION_MAP, getSectionMeta };
