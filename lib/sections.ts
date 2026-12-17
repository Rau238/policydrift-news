import { sortSections } from './sort';

export interface SectionMeta {
  id?: number;
  key: string;
  label: string;
  tab_group: string;
  icon: string;
  color: string;
  sort_order: number;
}

export const SECTION_KEYS = [
  'risk',
  'demographics',
  'geography',
  'health',
  'governance',
  'energy',
  'infrastructure',
  'finance',
  'cyber',
  'treaties',
  'soft_power',
  'disinfo',
  'calendar',
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

const DEFAULT_SECTIONS: SectionMeta[] = [
  { key: 'risk', label: 'Risk & Outlook', tab_group: 'Risk & Outlook', icon: 'alert-triangle', color: 'red', sort_order: 1 },
  { key: 'demographics', label: 'Demographics & Society', tab_group: 'Identity & Overview', icon: 'users', color: 'blue', sort_order: 2 },
  { key: 'geography', label: 'Geography & Resources', tab_group: 'Identity & Overview', icon: 'map', color: 'green', sort_order: 3 },
  { key: 'health', label: 'Health & Pandemic', tab_group: 'Identity & Overview', icon: 'activity', color: 'teal', sort_order: 4 },
  { key: 'governance', label: 'Human Rights & Governance', tab_group: 'Leadership & Politics', icon: 'scale', color: 'purple', sort_order: 5 },
  { key: 'energy', label: 'Energy & Minerals', tab_group: 'Economy & Trade', icon: 'zap', color: 'orange', sort_order: 6 },
  { key: 'infrastructure', label: 'Infrastructure & Connectivity', tab_group: 'Economy & Trade', icon: 'construction', color: 'gray', sort_order: 7 },
  { key: 'finance', label: 'Finance & Investment', tab_group: 'Economy & Trade', icon: 'coins', color: 'gold', sort_order: 8 },
  { key: 'cyber', label: 'Technology, Cyber & Space', tab_group: 'Defence & Sanctions', icon: 'shield', color: 'red', sort_order: 9 },
  { key: 'treaties', label: 'Treaties & Compliance', tab_group: 'Diplomacy & History', icon: 'scroll', color: 'navy', sort_order: 10 },
  { key: 'soft_power', label: 'Culture & Soft Power', tab_group: 'Diplomacy & History', icon: 'drama', color: 'pink', sort_order: 11 },
  { key: 'disinfo', label: 'Disinformation', tab_group: 'News & Security', icon: 'radio', color: 'dark-red', sort_order: 12 },
  { key: 'calendar', label: 'Calendar & Events', tab_group: 'Organizations & Events', icon: 'calendar', color: 'blue', sort_order: 13 },
];

export async function fetchSections(
  queryFn?: (sql: string) => Promise<[any[], any]>
): Promise<SectionMeta[]> {
  if (!queryFn) return sortSections(DEFAULT_SECTIONS);
  const [rows] = await queryFn(
    'SELECT id, `key`, label, tab_group, icon, color, sort_order FROM sections ORDER BY sort_order ASC'
  );
  return sortSections(rows as SectionMeta[]);
}

export function getSectionMeta(key: string): SectionMeta | undefined {
  return DEFAULT_SECTIONS.find((s) => s.key === key);
}
