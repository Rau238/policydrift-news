import Link from 'next/link';
import { CountryFlag } from '../../../../packages/ui/src/components/CountryFlag';
import { getCountryHref } from '../../lib/country/slug';

export const dynamic = 'force-dynamic';

const API_BASE = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';
const PAGE_SIZE = 250;

interface CountryItem {
  code: string;
  code_alpha2: string | null;
  name_en: string;
  region: string | null;
  subregion: string | null;
  flag_url: string | null;
  data_completeness: number;
  risk_tier?: string | null;
  is_active?: number | boolean;
}

interface CountriesResponse {
  items: CountryItem[];
  total: number;
  page: number;
  limit: number;
}

async function fetchCountries(page: number): Promise<CountriesResponse> {
  try {
    const res = await fetch(`${API_BASE}/api/countries?page=${page}&limit=${PAGE_SIZE}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return { items: [], total: 0, page, limit: PAGE_SIZE };
    const data = await res.json();
    return {
      items: Array.isArray(data.items) ? data.items : [],
      total: Number(data.total || 0),
      page: Number(data.page || page),
      limit: Number(data.limit || PAGE_SIZE),
    };
  } catch {
    return { items: [], total: 0, page, limit: PAGE_SIZE };
  }
}

export default async function CountriesDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const currentPage = Math.max(parseInt(sp.page || '1', 10) || 1, 1);
  const { items: rawCountries, total } = await fetchCountries(currentPage);
  const countries = rawCountries.filter(
    (c) => c.is_active === undefined || c.is_active === 1 || c.is_active === true
  );
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            World Countries &amp; Geopolitical Profiles
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {countries.length} countries indexed across geopolitical profiles.
          </p>
        </div>
      </div>

      {countries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          No countries found on this page.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {countries.map((c) => (
            <Link
              key={c.code}
              href={getCountryHref(c.code, c.name_en)}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-400 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
                  <CountryFlag iso={c.code_alpha2 || c.code} size={20} />
                  <span>{c.name_en}</span>
                </span>
                <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-700">
                  {c.code}
                </span>
              </div>
              {(c.region || c.subregion) && (
                <p className="mt-1.5 text-xs text-slate-500">
                  {[c.region, c.subregion].filter(Boolean).join(' · ')}
                </p>
              )}
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Risk</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold uppercase text-slate-700">
                  {c.risk_tier || 'Unrated'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* All countries rendered without pagination */}
      {false && totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6 dark:border-slate-800"
        >
          <div className="text-sm text-slate-600 dark:text-slate-400">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, total)} of {total}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {currentPage > 1 ? (
              <Link
                href={`/countries?page=${currentPage - 1}`}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Previous
              </Link>
            ) : (
              <span className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-400 dark:border-slate-800">
                Previous
              </span>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/countries?page=${p}`}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${
                  p === currentPage
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {p}
              </Link>
            ))}
            {currentPage < totalPages ? (
              <Link
                href={`/countries?page=${currentPage + 1}`}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Next
              </Link>
            ) : (
              <span className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-400 dark:border-slate-800">
                Next
              </span>
            )}
          </div>
        </nav>
      )}
    </main>
  );
}
