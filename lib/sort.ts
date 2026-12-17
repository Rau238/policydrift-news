export type RiskTier = 'critical' | 'high' | 'medium' | 'low';
export type ConfidenceLevel = 'verified' | 'reported' | 'estimated';

const RISK_ORDER: Record<RiskTier, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const CONFIDENCE_ORDER: Record<ConfidenceLevel, number> = {
  verified: 0,
  reported: 1,
  estimated: 2,
};

export interface SortableCountry {
  name: string;
  risk_tier?: RiskTier | string | null;
}

export interface SortableSection {
  sort_order: number;
}

export interface SortableEntry {
  id: number;
  confidence: ConfidenceLevel | string;
  as_of: string | Date;
  sort_order?: number | null;
}

export interface KeyNumberItem {
  label: string;
  value: number | string;
  unit: string;
  year: number | string;
}

export function sortCountries<T extends SortableCountry>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const ra = RISK_ORDER[String(a.risk_tier || 'low').toLowerCase() as RiskTier] ?? 99;
    const rb = RISK_ORDER[String(b.risk_tier || 'low').toLowerCase() as RiskTier] ?? 99;
    if (ra !== rb) return ra - rb;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
}

export function sortSections<T extends SortableSection>(list: T[]): T[] {
  return [...list].sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
}

export function sortEntries<T extends SortableEntry>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const ca = CONFIDENCE_ORDER[String(a.confidence || 'estimated').toLowerCase() as ConfidenceLevel] ?? 99;
    const cb = CONFIDENCE_ORDER[String(b.confidence || 'estimated').toLowerCase() as ConfidenceLevel] ?? 99;
    if (ca !== cb) return ca - cb;

    const da = new Date(a.as_of).getTime() || 0;
    const db = new Date(b.as_of).getTime() || 0;
    if (db !== da) return db - da;

    const sa = Number(a.sort_order ?? 0);
    const sb = Number(b.sort_order ?? 0);
    if (sa !== sb) return sa - sb;

    return Number(b.id) - Number(a.id);
  });
}

export function sortKeyNumbers<T extends KeyNumberItem>(arr: T[]): T[] {
  return [...arr].sort((a, b) => {
    const ya = Number(a.year ?? 0);
    const yb = Number(b.year ?? 0);
    if (yb !== ya) return yb - ya;
    const va = Number(a.value ?? 0);
    const vb = Number(b.value ?? 0);
    return vb - va;
  });
}
