import type { Metadata } from 'next';
import Link from 'next/link';
import { RelationshipCard, type RelationshipSummaryItem } from './_components/RelationshipCard';

export const revalidate = 3600;

const API_BASE = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

export const metadata: Metadata = {
  title: 'Bilateral Country Relationships: Trade, Defence & Diplomacy | NewsFree365',
  description:
    'Explore bilateral relationships, strategic partnerships, defence cooperation, trade volumes, and diplomatic timelines across major global powers.',
};

async function fetchJson(url: string) {
  try {
    const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function RelationshipsIndexPage({
  searchParams,
}: {
  searchParams?: { status?: string; region?: string; search?: string; page?: string };
}) {
  const status = (searchParams?.status || '').trim();
  const region = (searchParams?.region || '').trim();
  const search = (searchParams?.search || '').trim();
  const page = Math.max(1, parseInt(searchParams?.page || '1', 10));

  const query = new URLSearchParams({ page: String(page), limit: '24' });
  if (status) query.set('status', status);
  if (region) query.set('region', region);
  if (search) query.set('search', search);

  const [featuredData, allData] = await Promise.all([
    fetchJson(`${API_BASE}/api/relationships/featured`),
    fetchJson(`${API_BASE}/api/relationships?${query.toString()}`),
  ]);

  const featured: RelationshipSummaryItem[] = Array.isArray(featuredData?.items)
    ? featuredData.items
    : Array.isArray(featuredData)
      ? featuredData
      : [];

  const allItems: RelationshipSummaryItem[] = Array.isArray(allData?.items) ? allData.items : [];
  const total = Number(allData?.total || allItems.length);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Global Bilateral Relationships
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Track diplomatic ties, defence cooperation, bilateral trade, treaties, and historical timelines.
        </p>
      </div>

      {/* Featured Relationships */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Featured Relationships</h2>
        {featured.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
            No featured relationships available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 8).map((item) => (
              <RelationshipCard key={`${item.country_a}-${item.country_b}`} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* All Relationships */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">
            All Relationships ({total})
          </h2>

          <form method="GET" className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Search country..."
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
            <select
              name="status"
              defaultValue={status}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
            >
              <option value="">All Statuses</option>
              <option value="allied">Allied</option>
              <option value="friendly">Friendly</option>
              <option value="neutral">Neutral</option>
              <option value="tense">Tense</option>
              <option value="hostile">Hostile</option>
              <option value="at_war">At War</option>
            </select>
            <select
              name="region"
              defaultValue={region}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
            >
              <option value="">All Regions</option>
              <option value="Asia">Asia</option>
              <option value="Europe">Europe</option>
              <option value="Americas">Americas</option>
              <option value="Africa">Africa</option>
              <option value="Oceania">Oceania</option>
            </select>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-teal-500"
            >
              Filter
            </button>
          </form>
        </div>

        {allItems.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            No relationships found matching your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {allItems.map((item) => (
              <RelationshipCard key={`${item.country_a}-${item.country_b}`} item={item} />
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 text-xs text-slate-500">
          <span>Page {page}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/relationships?page=${page - 1}${status ? `&status=${status}` : ''}${region ? `&region=${region}` : ''}${search ? `&search=${encodeURIComponent(search)}` : ''}`}
                className="rounded border border-slate-300 px-3 py-1 dark:border-slate-700"
              >
                Previous
              </Link>
            )}
            {page * 24 < total && (
              <Link
                href={`/relationships?page=${page + 1}${status ? `&status=${status}` : ''}${region ? `&region=${region}` : ''}${search ? `&search=${encodeURIComponent(search)}` : ''}`}
                className="rounded border border-slate-300 px-3 py-1 dark:border-slate-700"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
