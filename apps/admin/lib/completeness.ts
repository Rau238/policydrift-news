export function isFilled(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') {
    return Object.values(v as Record<string, unknown>).some((val) => isFilled(val));
  }
  if (typeof v === 'number') return !Number.isNaN(v);
  return Boolean(v);
}

export function calcCompleteness(checks: boolean[]): number {
  if (checks.length === 0) return 0;
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function completenessColor(n: number): 'red' | 'amber' | 'green' {
  if (n >= 80) return 'green';
  if (n >= 40) return 'amber';
  return 'red';
}
