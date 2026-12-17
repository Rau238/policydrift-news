export const REFRESH_CADENCE_DAYS: Record<string, number> = {
  demographics: 365,
  geography: 730,
  health: 180,
  energy: 365,
  infrastructure: 730,
  finance: 180,
  governance_rights: 365,
  cyber_tech: 180,
  soft_power: 365,
  disinfo: 90,
  risk_outlook: 30,
  bilateral_relations: 180,
  calendar: 30,
};

export interface RefreshableEntry {
  section_key: string;
  as_of?: string | null;
  last_verified?: string | null;
  data_age_days?: number | null;
}

export function getCadenceDays(sectionKey: string): number {
  return REFRESH_CADENCE_DAYS[sectionKey] ?? 365;
}

export function getEntryAgeDays(entry: RefreshableEntry, now = new Date()): number | null {
  if (typeof entry.data_age_days === 'number' && Number.isFinite(entry.data_age_days)) {
    return entry.data_age_days;
  }
  const ref = entry.as_of || entry.last_verified;
  if (!ref) return null;
  const d = new Date(ref);
  if (Number.isNaN(d.getTime())) return null;
  return Math.max(0, Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)));
}

export function nextRefreshDue(entry: RefreshableEntry): Date | null {
  const ref = entry.as_of || entry.last_verified;
  if (!ref) return null;
  const d = new Date(ref);
  if (Number.isNaN(d.getTime())) return null;
  const cadence = getCadenceDays(entry.section_key);
  d.setDate(d.getDate() + cadence);
  return d;
}

export function getOverdueDays(entry: RefreshableEntry, now = new Date()): number {
  const age = getEntryAgeDays(entry, now);
  if (age === null) return 0;
  const cadence = getCadenceDays(entry.section_key);
  return Math.max(0, age - cadence);
}

export function isOverdue(entry: RefreshableEntry, now = new Date()): boolean {
  return getOverdueDays(entry, now) > 0;
}
