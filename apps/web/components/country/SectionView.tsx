'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ExternalLink,
  FileText,
  Scale,
} from 'lucide-react';
import { getPayload, getSectionDefinition } from '@/lib/country/sections';
import { SourceBadge, ConfidenceLevel } from './SourceBadge';
import { FreshnessBadge } from './FreshnessBadge';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

interface SectionEntry {
  id: number;
  payload: Record<string, any>;
  payload_schema_version?: number;
  severity?: string;
  source_name: string;
  source_url: string;
  confidence: ConfidenceLevel;
  last_verified: string;
}

export interface SectionViewProps {
  sectionKey: string;
  countryCode: string;
  initialEntries?: SectionEntry[];
  onActorClick?: (actorName: string) => void;
}

const FUEL_META: Array<{ key: string; label: string; color: string }> = [
  { key: 'oil_pct', label: 'Oil', color: 'bg-amber-500' },
  { key: 'gas_pct', label: 'Gas', color: 'bg-sky-500' },
  { key: 'coal_pct', label: 'Coal', color: 'bg-slate-500' },
  { key: 'nuclear_pct', label: 'Nuclear', color: 'bg-purple-500' },
  { key: 'renewables_pct', label: 'Renewables', color: 'bg-emerald-500' },
];

function EnergyMixBar({ mix }: { mix: Record<string, any> }) {
  const shares = FUEL_META.map((f) => ({
    ...f,
    pct: Number(mix?.[f.key] ?? 0),
  })).filter((f) => f.pct > 0);

  if (shares.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Energy Mix
      </div>
      <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-800">
        {shares.map((s) => (
          <div
            key={s.key}
            style={{ width: `${s.pct}%` }}
            className={`${s.color} h-full transition-all`}
            title={`${s.label}: ${s.pct}%`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-xs text-slate-300">
        {shares.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
            <span>
              {s.label} {s.pct}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

const TIER_STYLES: Record<string, string> = {
  tier1: 'border-red-500/40 bg-red-500/15 text-red-300',
  tier2: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  tier3: 'border-yellow-500/40 bg-yellow-500/15 text-yellow-300',
  tier4: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
};

function CyberTierPill({ tier }: { tier: string }) {
  const key = String(tier || '').toLowerCase();
  const style = TIER_STYLES[key] || 'border-slate-500/40 bg-slate-500/15 text-slate-300';
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Cyber Capability Tier:
      </span>
      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${style}`}>
        {tier}
      </span>
    </div>
  );
}

function CyberIncidentsTimeline({ incidents }: { incidents: Array<{ year: number | string; description: string }> }) {
  const sorted = [...incidents].sort((a, b) => Number(b.year) - Number(a.year));
  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        Notable Cyber Incidents
      </div>
      <div className="space-y-2 border-l-2 border-slate-700 pl-3">
        {sorted.map((inc, idx) => (
          <div key={idx} className="text-xs leading-relaxed text-slate-300">
            <span className="mr-2 font-bold text-teal-400">{inc.year}</span>
            <span>{inc.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatUsdCompact(val: unknown): string {
  const num = Number(val);
  if (val === null || val === undefined || val === '' || Number.isNaN(num)) {
    return String(val ?? '—');
  }
  if (Math.abs(num) >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (Math.abs(num) >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (Math.abs(num) >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

const SEVERITY_STYLES: Record<string, string> = {
  critical: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  high: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  medium: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  low: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
};

const CONFIDENCE_BADGE_STYLES: Record<string, string> = {
  verified: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  reported: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  estimated: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
};

function formatDaysAgo(dateStr?: string): string | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  const diffDays = Math.max(0, Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24)));
  if (diffDays === 0) return 'Updated today';
  if (diffDays === 1) return 'Updated 1 day ago';
  return `Updated ${diffDays} days ago`;
}

function formatMonthYear(dateStr?: string): string {
  if (!dateStr) return '';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function getInitials(name?: string): string {
  if (!name) return '';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 3);
}

function LazyAccordion({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-lg border border-white/10 bg-slate-950/50">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-slate-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {open && <div className="border-t border-white/10 px-3.5 py-3 text-sm text-slate-300">{children}</div>}
    </div>
  );
}

function DescriptionBlocks({
  entry,
  payload,
  onActorClick,
}: {
  entry: SectionEntry;
  payload: Record<string, any>;
  onActorClick?: (actorName: string) => void;
}) {
  const [bodyExpanded, setBodyExpanded] = useState(false);

  const severity = String(entry.severity || payload.severity || '').toLowerCase();
  const severityStyle = SEVERITY_STYLES[severity] || 'border-slate-500/40 bg-slate-500/15 text-slate-300';
  const confidenceStyle = CONFIDENCE_BADGE_STYLES[entry.confidence] || CONFIDENCE_BADGE_STYLES.reported;
  const updatedLabel = formatDaysAgo(payload.as_of || entry.last_verified);

  const keyNumbers = Array.isArray(payload.key_numbers) ? payload.key_numbers : [];
  const trendDirection = String(payload.trend?.direction || '').toLowerCase();
  const trendSince = formatMonthYear(payload.trend?.since);
  const bodyText = typeof payload.body === 'string' ? payload.body : '';
  const isLongBody = bodyText.length > 900;

  const actors = Array.isArray(payload.actors) ? payload.actors : [];
  const relatedEvents = Array.isArray(payload.related_events) ? payload.related_events : [];
  const crossLinks = Array.isArray(payload.cross_links) ? payload.cross_links : [];
  const mediaItems = Array.isArray(payload.media) ? payload.media : [];
  const contradicting = Array.isArray(payload.contradicting_sources) ? payload.contradicting_sources : [];
  const corroborating = Array.isArray(payload.corroborating_sources) ? payload.corroborating_sources : [];
  const verificationHistory = Array.isArray(payload.verification_history) ? payload.verification_history : [];
  const latestVerifiedDate =
    verificationHistory.length > 0
      ? verificationHistory[verificationHistory.length - 1]?.date || entry.last_verified
      : entry.last_verified;

  const handleActorClick = (name: string) => {
    if (onActorClick) {
      onActorClick(name);
      return;
    }
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('actor', name);
      window.history.replaceState({}, '', url.toString());
    }
  };

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          {payload.headline && (
            <h3 className="text-base font-bold leading-snug text-white">{String(payload.headline)}</h3>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {severity && (
              <span
                aria-label={`Severity: ${severity}${payload.severity_rationale ? `. ${payload.severity_rationale}` : ''}`}
                title={payload.severity_rationale ? String(payload.severity_rationale) : undefined}
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${severityStyle}`}
              >
                {severity}
              </span>
            )}
            <span
              aria-label={`Confidence: ${entry.confidence}${payload.confidence_rationale ? `. ${payload.confidence_rationale}` : ''}`}
              title={payload.confidence_rationale ? String(payload.confidence_rationale) : undefined}
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${confidenceStyle}`}
            >
              {entry.confidence}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
          {payload.as_of && (
            <span>
              As of <span className="font-mono text-slate-300">{String(payload.as_of).slice(0, 10)}</span>
            </span>
          )}
          {updatedLabel && <span>· {updatedLabel}</span>}
        </div>

        <SourceBadge
          sourceName={entry.source_name}
          sourceUrl={entry.source_url}
          sourceType={payload.source_type ? String(payload.source_type) : undefined}
          confidence={entry.confidence}
          lastVerified={entry.last_verified}
          verificationHistory={verificationHistory}
        />
      </div>

      {/* Stat chips row */}
      {keyNumbers.length > 0 && (
        <div
          role="list"
          aria-label="Key numbers"
          className="flex gap-2.5 overflow-x-auto pb-1"
        >
          {keyNumbers.map((item: any, idx: number) => (
            <div
              key={idx}
              role="listitem"
              className="shrink-0 rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2"
            >
              <div className="text-sm font-bold text-white">
                {item?.value ?? '—'}
                {item?.unit ? <span className="ml-1 text-xs font-normal text-teal-300">{item.unit}</span> : null}
              </div>
              <div className="text-[11px] text-slate-400">
                {item?.label || 'Metric'}
                {item?.year ? ` (${item.year})` : ''}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary line */}
      {payload.summary && (
        <p className="text-sm font-medium leading-relaxed text-slate-100">{String(payload.summary)}</p>
      )}

      {/* Trend pill */}
      {trendDirection && (
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              trendDirection === 'improving'
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : trendDirection === 'deteriorating'
                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                  : 'border-slate-500/40 bg-slate-500/15 text-slate-300'
            }`}
          >
            {trendDirection === 'improving' && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
            {trendDirection === 'deteriorating' && <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />}
            {trendDirection === 'stable' && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
            <span className="capitalize">{trendDirection}</span>
            {trendSince && <span className="text-slate-300/90">since {trendSince}</span>}
          </span>
        </div>
      )}

      {/* Body */}
      {bodyText && (
        <div className="space-y-2 text-sm leading-relaxed text-slate-300">
          <p className="whitespace-pre-line">
            {isLongBody && !bodyExpanded ? `${bodyText.slice(0, 900)}…` : bodyText}
          </p>
          {isLongBody && (
            <button
              type="button"
              aria-expanded={bodyExpanded}
              onClick={() => setBodyExpanded((prev) => !prev)}
              className="text-xs font-semibold text-teal-400 hover:text-teal-300 focus:outline-none focus-visible:underline"
            >
              {bodyExpanded ? 'Show less' : 'Read full detail'}
            </button>
          )}
        </div>
      )}

      {/* Callout: why_it_matters */}
      {payload.why_it_matters && (
        <div className="rounded-r-lg border-l-4 border-teal-400 bg-teal-500/10 px-4 py-3">
          <div className="mb-1 text-xs font-bold uppercase tracking-wide text-teal-300">
            Why it matters
          </div>
          <p className="text-sm leading-relaxed text-slate-200">{String(payload.why_it_matters)}</p>
        </div>
      )}

      {/* Accordions */}
      <div className="space-y-2">
        {payload.outlook && (
          <LazyAccordion title="Outlook & what to watch">
            <p className="whitespace-pre-line leading-relaxed">{String(payload.outlook)}</p>
          </LazyAccordion>
        )}

        {payload.impact && (
          <LazyAccordion title="Impact">
            <p className="whitespace-pre-line leading-relaxed">{String(payload.impact)}</p>
          </LazyAccordion>
        )}

        {(payload.caveats || payload.methodology) && (
          <LazyAccordion title="Caveats & methodology">
            <div className="space-y-2 leading-relaxed">
              {payload.caveats && (
                <div>
                  <span className="font-semibold text-slate-200">Caveats: </span>
                  <span>{String(payload.caveats)}</span>
                </div>
              )}
              {payload.methodology && (
                <div>
                  <span className="font-semibold text-slate-200">Methodology: </span>
                  <span>{String(payload.methodology)}</span>
                </div>
              )}
            </div>
          </LazyAccordion>
        )}
      </div>

      {/* Footer row */}
      <div className="space-y-3 border-t border-white/10 pt-3 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          {actors.map((actor: any, idx: number) => {
            const name = typeof actor === 'string' ? actor : actor?.name;
            if (!name) return null;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleActorClick(String(name))}
                className="inline-flex items-center rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-medium text-teal-300 hover:bg-teal-500/20"
              >
                {String(name)}
              </button>
            );
          })}

          {payload.geographic_scope && (
            <span className="inline-flex items-center rounded-full border border-slate-600/60 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium capitalize text-slate-300">
              {String(payload.geographic_scope)}
            </span>
          )}

          {payload.legal_basis && (
            <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-slate-950/60 px-2 py-0.5 text-[11px] text-slate-300">
              <Scale className="h-3 w-3 text-slate-400" aria-hidden="true" />
              <span>{String(payload.legal_basis)}</span>
            </span>
          )}
        </div>

        {(relatedEvents.length > 0 || crossLinks.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-400">See also:</span>
            {relatedEvents.map((ev: any, idx: number) => (
              <span
                key={`ev-${idx}`}
                className="inline-flex items-center rounded-md border border-white/10 bg-slate-800/70 px-2 py-0.5 text-[11px] text-slate-200"
              >
                {ev?.relation ? `${ev.relation}: ` : ''}#{ev?.entry_id ?? ev}
              </span>
            ))}
            {crossLinks.map((cl: any, idx: number) => (
              <span
                key={`cl-${idx}`}
                className="inline-flex items-center rounded-md border border-white/10 bg-slate-800/70 px-2 py-0.5 text-[11px] text-slate-200"
              >
                {cl?.section ? `${cl.section} ` : ''}#{cl?.entry_id ?? cl}
              </span>
            ))}
          </div>
        )}

        {mediaItems.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {mediaItems.map((m: any, idx: number) => {
              const url = m?.url;
              if (!url) return null;
              if (m?.type === 'image') {
                return (
                  <a
                    key={idx}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block overflow-hidden rounded-lg border border-white/10"
                  >
                    <img src={url} alt="Entry media" className="h-20 w-32 object-cover" />
                  </a>
                );
              }
              return (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-[11px] font-medium capitalize text-slate-200 hover:border-teal-400/50"
                >
                  <FileText className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                  <span>{m?.type || 'Document'}</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        )}

        {contradicting.length > 0 && (
          <LazyAccordion title={`Contested (${contradicting.length})`}>
            <ul className="space-y-1.5 text-xs text-amber-200">
              {contradicting.map((cs: any, idx: number) => (
                <li key={idx} className="leading-relaxed">
                  <span>{cs?.claim || 'Conflicting report'}</span>
                  {cs?.url && (
                    <>
                      {' '}
                      <a
                        href={cs.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-amber-300 underline underline-offset-2 hover:text-amber-100"
                      >
                        Source
                      </a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </LazyAccordion>
        )}

        {corroborating.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-400">Also reported by:</span>
            {corroborating.map((url: string, idx: number) => (
              <a
                key={idx}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-400 underline underline-offset-2 hover:text-teal-300"
              >
                Source {idx + 1}
              </a>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            {payload.analyst && (
              <span className="font-semibold text-slate-400">
                Analyst: {getInitials(String(payload.analyst))}
              </span>
            )}
            {payload.classification && (
              <span className="rounded border border-white/10 px-1.5 py-0.5 uppercase text-slate-400">
                {String(payload.classification)}
              </span>
            )}
          </div>
          {latestVerifiedDate && <span>Verified {String(latestVerifiedDate).slice(0, 10)}</span>}
        </div>
      </div>
    </div>
  );
}

export function SectionView({ sectionKey, countryCode, initialEntries, onActorClick }: SectionViewProps) {
  const def = getSectionDefinition(sectionKey);
  const [entries, setEntries] = useState<SectionEntry[]>(initialEntries ?? []);
  const [loading, setLoading] = useState(initialEntries === undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialEntries !== undefined) {
      setEntries(initialEntries);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(
      `${API_BASE}/api/countries/${encodeURIComponent(countryCode)}/sections/${encodeURIComponent(sectionKey)}`
    )
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to load ${sectionKey} (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setEntries(Array.isArray(data?.entries) ? data.entries : []);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Failed to load section');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [countryCode, sectionKey, initialEntries]);

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
      <h2 className="mb-4 text-lg font-bold text-white">{def?.label || sectionKey}</h2>

      {loading && <p className="text-sm text-slate-400">Loading...</p>}

      {!loading && error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {!loading && !error && entries.length === 0 && (
        <p className="text-sm text-slate-400">No data recorded for this country.</p>
      )}

      {!loading && !error && entries.length > 0 && (
        <div className="space-y-4">
          {entries.map((entry) => {
            const payload = getPayload(entry);
            const isLegacy = payload.legacy === true;

            if (isLegacy) {
              const legacyTitle = payload.title || payload.name || payload.headline || def?.label || sectionKey;
              const legacyDesc = payload.description || payload.summary || payload.body || '';
              return (
                <div key={entry.id} className="rounded-xl border border-white/10 bg-slate-900/60 p-4 space-y-2">
                  <h3 className="text-base font-bold text-white">{String(legacyTitle)}</h3>
                  {legacyDesc && (
                    <p className="text-sm leading-relaxed text-slate-300">{String(legacyDesc)}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <SourceBadge
                      sourceName={entry.source_name}
                      sourceUrl={entry.source_url}
                      confidence={entry.confidence}
                      lastVerified={entry.last_verified}
                      verificationHistory={
                        Array.isArray(payload.verification_history) ? payload.verification_history : []
                      }
                    />
                    <FreshnessBadge asOf={payload?.as_of || (entry as any).as_of} />
                  </div>
                  <p className="text-[11px] italic text-slate-500">
                    Legacy format — details pending backfill
                  </p>
                </div>
              );
            }

            return (
              <div key={entry.id} className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
                <DescriptionBlocks entry={entry} payload={payload} onActorClick={onActorClick} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
