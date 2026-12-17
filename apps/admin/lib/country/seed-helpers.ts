export type SeedSourceType = 'official' | 'ngo' | 'media' | 'leaked' | 'academic';
export type SeedConfidence = 'verified' | 'reported' | 'estimated';

export function computeDataAge(asOf: string | Date | null | undefined): number {
  if (!asOf) return 0;
  const d = asOf instanceof Date ? asOf : new Date(String(asOf));
  if (Number.isNaN(d.getTime())) return 0;
  return Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));
}

export function tagSeeded<T extends Record<string, any>>(row: T, seedFilename: string) {
  return {
    ...row,
    created_by: `seed:${seedFilename}`,
    seeded: true,
    seed_file: seedFilename,
  };
}

export function provenanceFields(
  sourceName: string,
  sourceUrl: string,
  sourcePublishedAt: string,
  asOf: string,
  confidence: SeedConfidence = 'reported',
  sourceType: SeedSourceType = 'official'
) {
  return {
    source_name: sourceName,
    source_url: sourceUrl,
    source_published_at: sourcePublishedAt,
    as_of: asOf,
    confidence,
    source_type: sourceType,
    data_age_days: computeDataAge(asOf),
  };
}

export async function upsertIfAbsent(
  db: { query: (sql: string, params?: any[]) => Promise<[any, any]> },
  table: string,
  keyColumns: Record<string, any>,
  row: Record<string, any>
): Promise<{ action: 'inserted' | 'skipped' }> {
  const keys = Object.keys(keyColumns);
  const where = keys.map((k) => `${k} = ?`).join(' AND ');
  const [existing] = await db.query(
    `SELECT id FROM ${table} WHERE ${where} LIMIT 1`,
    keys.map((k) => keyColumns[k])
  );
  if (Array.isArray(existing) && existing.length > 0) {
    return { action: 'skipped' };
  }
  const cols = Object.keys(row);
  const placeholders = cols.map(() => '?').join(', ');
  await db.query(
    `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`,
    cols.map((c) => row[c])
  );
  return { action: 'inserted' };
}
