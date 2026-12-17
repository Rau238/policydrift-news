export interface CountrySlugEntry {
  code: string;
  code_alpha2?: string | null;
  name_en: string;
}

/**
 * Convert a country name into a clean, SEO-friendly URL slug.
 */
export function toCountrySlug(name: string): string {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Build the canonical client-side href for a country page.
 * Falls back to the uppercase ISO code if no name is available.
 */
export function getCountryHref(code: string, name?: string | null): string {
  const slug = name ? toCountrySlug(name) : '';
  if (slug) {
    return `/country/${slug}`;
  }
  const normalizedCode = String(code || '').trim().toUpperCase();
  return `/country/${encodeURIComponent(normalizedCode)}`;
}

/**
 * Resolve a route parameter (either a descriptive slug like "india" or an
 * ISO code like "IND" / "IN") to its canonical ISO3 code and slug.
 */
export async function resolveCountryFromParam(
  rawParam: string,
  apiBase: string
): Promise<{ code: string; slug: string; name: string; isCanonical: boolean } | null> {
  const decoded = decodeURIComponent(String(rawParam || '')).trim();
  if (!decoded) return null;

  const lower = decoded.toLowerCase();
  const upper = decoded.toUpperCase();

  try {
    const res = await fetch(`${apiBase}/api/countries?page=1&limit=300`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      const items: CountrySlugEntry[] = Array.isArray(data?.items) ? data.items : [];

      const bySlug = items.find((c) => toCountrySlug(c.name_en) === lower);
      if (bySlug) {
        const slug = toCountrySlug(bySlug.name_en);
        return {
          code: bySlug.code.toUpperCase(),
          slug,
          name: bySlug.name_en,
          isCanonical: decoded === slug,
        };
      }

      const byCode = items.find(
        (c) =>
          c.code.toUpperCase() === upper ||
          (c.code_alpha2 && c.code_alpha2.toUpperCase() === upper)
      );
      if (byCode) {
        const slug = toCountrySlug(byCode.name_en);
        return {
          code: byCode.code.toUpperCase(),
          slug,
          name: byCode.name_en,
          isCanonical: false,
        };
      }
    }
  } catch {
    // Fall back to direct code if the directory endpoint is unreachable.
  }

  if (/^[A-Z]{2,3}$/.test(upper)) {
    return {
      code: upper,
      slug: lower,
      name: upper,
      isCanonical: true,
    };
  }

  return null;
}
