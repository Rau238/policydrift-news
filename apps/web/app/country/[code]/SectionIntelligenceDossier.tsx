'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Database,
  DollarSign,
  Droplets,
  ExternalLink,
  Factory,
  Fingerprint,
  Globe2,
  Handshake,
  HeartPulse,
  Landmark,
  Layers,
  Link2,
  MapPin,
  Radio,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';

export interface DossierEntry {
  id: number | string;
  section_key?: string;
  confidence?: string | null;
  status?: string | null;
  last_verified?: string | null;
  payload?: Record<string, unknown>;
}

interface SectionIntelligenceDossierProps {
  domainEntries: Array<[string, DossierEntry[]]>;
}

function formatVal(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) {
    return v
      .map((item) => {
        if (item === null || item === undefined) return '';
        if (typeof item === 'string' || typeof item === 'number') return String(item);
        if (typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          if (obj.label && obj.value !== undefined) {
            return `${obj.label}: ${obj.value}${obj.unit ? ` ${obj.unit}` : ''}${obj.year ? ` (${obj.year})` : ''}`;
          }
          if (obj.name) return String(obj.name);
          if (obj.title) return String(obj.title);
          return Object.entries(obj)
            .map(([k, val]) => `${k}: ${String(val)}`)
            .join(', ');
        }
        return String(item);
      })
      .filter(Boolean)
      .join(' · ');
  }
  if (typeof v === 'object') {
    return Object.entries(v as Record<string, unknown>)
      .filter(([, fv]) => fv !== null && fv !== undefined && fv !== '')
      .map(([fk, fv]) => `${fk}: ${String(fv)}`)
      .join(' · ');
  }
  return String(v);
}

const FIELD_LABELS: Record<string, string> = {
  headline: 'Headline',
  summary: 'Executive Summary',
  body: 'Detailed Brief',
  why_it_matters: 'Why It Matters',
  impact: 'Strategic Impact',
  trend: 'Trend Direction',
  outlook: 'Outlook',
  caveats: 'Key Caveats',
  methodology: 'Methodology',
  key_numbers: 'Key Metrics',
  as_of: 'As Of',
  source_type: 'Source Type',
  confidence_rationale: 'Confidence Rationale',
  contradicting_sources: 'Contradicting Sources',
  actors: 'Key Actors',
  geographic_scope: 'Geographic Scope',
  related_sections: 'Related Sections',
  related_countries: 'Related Countries',
  tags: 'Tags',
  analyst: 'Lead Analyst',
  classification: 'Classification',
  severity_rationale: 'Severity Rationale',
  review_cycle: 'Review Cycle',
};

function formatUsd(val: unknown): string {
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val ?? '');
  if (Math.abs(num) >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (Math.abs(num) >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (Math.abs(num) >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString('en-US')}`;
}

function formatCompactNum(val: unknown): string {
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val ?? '');
  if (Math.abs(num) >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (Math.abs(num) >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  return num.toLocaleString('en-US');
}

function formatFieldLabel(key: string): string {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getCategoryDetailsTitle(secKey: string): string {
  const k = secKey.toLowerCase();
  if (k.includes('alert')) return 'Alert Watchpoint Details';
  if (k.includes('calendar')) return 'Event & Session Schedule';
  if (k.includes('cyber') || k.includes('tech')) return 'Cyber & Tech Capabilities';
  if (k.includes('demograph')) return 'Demographic & Social Indicators';
  if (k.includes('disinfo')) return 'Disinformation & Narrative Brief';
  if (k.includes('energy')) return 'Energy Mix & Resource Profile';
  if (k.includes('financ')) return 'Financial & Sovereign Credit Profile';
  if (k.includes('geograph')) return 'Geographic & Border Profile';
  if (k.includes('govern')) return 'Governance & Rights Indices';
  if (k.includes('health')) return 'Health & Pharmaceutical Capacity';
  if (k.includes('infra')) return 'Infrastructure & Connectivity';
  if (k.includes('risk')) return 'Risk & Stability Assessment';
  if (k.includes('soft')) return 'Soft Power & Diplomatic Reach';
  if (k.includes('treat')) return 'Treaties & Legal Commitments';
  return 'Domain Intelligence Details';
}

function getDomainVisual(secKey: string) {
  const k = secKey.toLowerCase();
  if (k.includes('alert') || k.includes('warning')) {
    return {
      icon: AlertTriangle,
      badge: 'border-amber-200 bg-amber-50 text-amber-700',
      activeBg: 'bg-amber-50/80 border-l-amber-500 text-amber-950',
      dot: 'bg-amber-500',
    };
  }
  if (k.includes('calendar') || k.includes('summit') || k.includes('event')) {
    return {
      icon: Calendar,
      badge: 'border-sky-200 bg-sky-50 text-sky-700',
      activeBg: 'bg-sky-50/80 border-l-sky-500 text-sky-950',
      dot: 'bg-sky-500',
    };
  }
  if (k.includes('disinfo') || k.includes('propaganda') || k.includes('info')) {
    return {
      icon: Radio,
      badge: 'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700',
      activeBg: 'bg-fuchsia-50/80 border-l-fuchsia-500 text-fuchsia-950',
      dot: 'bg-fuchsia-500',
    };
  }
  if (k.includes('soft_power') || k.includes('soft power') || k.includes('culture')) {
    return {
      icon: Award,
      badge: 'border-purple-200 bg-purple-50 text-purple-700',
      activeBg: 'bg-purple-50/80 border-l-purple-500 text-purple-950',
      dot: 'bg-purple-500',
    };
  }
  if (k.includes('treat') || k.includes('pact') || k.includes('agreement')) {
    return {
      icon: Handshake,
      badge: 'border-teal-200 bg-teal-50 text-teal-700',
      activeBg: 'bg-teal-50/80 border-l-teal-500 text-teal-950',
      dot: 'bg-teal-500',
    };
  }
  if (k.includes('geograph') || k.includes('border') || k.includes('territor')) {
    return {
      icon: Globe2,
      badge: 'border-cyan-200 bg-cyan-50 text-cyan-700',
      activeBg: 'bg-cyan-50/80 border-l-cyan-500 text-cyan-950',
      dot: 'bg-cyan-500',
    };
  }
  if (k.includes('econ') || k.includes('macro') || k.includes('fiscal') || k.includes('financ')) {
    return {
      icon: DollarSign,
      badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      activeBg: 'bg-emerald-50/80 border-l-emerald-500 text-emerald-950',
      dot: 'bg-emerald-500',
    };
  }
  if (k.includes('risk') || k.includes('sanction')) {
    return {
      icon: Shield,
      badge: 'border-rose-200 bg-rose-50 text-rose-700',
      activeBg: 'bg-rose-50/80 border-l-rose-500 text-rose-950',
      dot: 'bg-rose-500',
    };
  }
  if (k.includes('secur') || k.includes('defen') || k.includes('militar') || k.includes('conflict')) {
    return {
      icon: ShieldAlert,
      badge: 'border-red-200 bg-red-50 text-red-700',
      activeBg: 'bg-red-50/80 border-l-red-500 text-red-950',
      dot: 'bg-red-500',
    };
  }
  if (k.includes('govern') || k.includes('polit') || k.includes('institut') || k.includes('law') || k.includes('right')) {
    return {
      icon: Landmark,
      badge: 'border-indigo-200 bg-indigo-50 text-indigo-700',
      activeBg: 'bg-indigo-50/80 border-l-indigo-500 text-indigo-950',
      dot: 'bg-indigo-500',
    };
  }
  if (k.includes('foreign') || k.includes('diplom') || k.includes('geopolit') || k.includes('region')) {
    return {
      icon: Globe2,
      badge: 'border-sky-200 bg-sky-50 text-sky-700',
      activeBg: 'bg-sky-50/80 border-l-sky-500 text-sky-950',
      dot: 'bg-sky-500',
    };
  }
  if (k.includes('energy') || k.includes('climat') || k.includes('oil')) {
    return {
      icon: Zap,
      badge: 'border-amber-200 bg-amber-50 text-amber-700',
      activeBg: 'bg-amber-50/80 border-l-amber-500 text-amber-950',
      dot: 'bg-amber-500',
    };
  }
  if (k.includes('water') || k.includes('agri') || k.includes('food')) {
    return {
      icon: Droplets,
      badge: 'border-cyan-200 bg-cyan-50 text-cyan-700',
      activeBg: 'bg-cyan-50/80 border-l-cyan-500 text-cyan-950',
      dot: 'bg-cyan-500',
    };
  }
  if (k.includes('tech') || k.includes('cyber') || k.includes('digit') || k.includes('ai')) {
    return {
      icon: Cpu,
      badge: 'border-violet-200 bg-violet-50 text-violet-700',
      activeBg: 'bg-violet-50/80 border-l-violet-500 text-violet-950',
      dot: 'bg-violet-500',
    };
  }
  if (k.includes('trade') || k.includes('industr') || k.includes('supply') || k.includes('infra')) {
    return {
      icon: Factory,
      badge: 'border-orange-200 bg-orange-50 text-orange-700',
      activeBg: 'bg-orange-50/80 border-l-orange-500 text-orange-950',
      dot: 'bg-orange-500',
    };
  }
  if (k.includes('health') || k.includes('pandem')) {
    return {
      icon: HeartPulse,
      badge: 'border-pink-200 bg-pink-50 text-pink-700',
      activeBg: 'bg-pink-50/80 border-l-pink-500 text-pink-950',
      dot: 'bg-pink-500',
    };
  }
  if (k.includes('demograph') || k.includes('social') || k.includes('populat') || k.includes('labor')) {
    return {
      icon: Users,
      badge: 'border-teal-200 bg-teal-50 text-teal-700',
      activeBg: 'bg-teal-50/80 border-l-teal-500 text-teal-950',
      dot: 'bg-teal-500',
    };
  }
  if (k.includes('budget') || k.includes('debt') || k.includes('currency')) {
    return {
      icon: Wallet,
      badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      activeBg: 'bg-emerald-50/80 border-l-emerald-500 text-emerald-950',
      dot: 'bg-emerald-500',
    };
  }
  if (k.includes('educat') || k.includes('media')) {
    return {
      icon: BookOpen,
      badge: 'border-slate-200 bg-slate-100 text-slate-700',
      activeBg: 'bg-slate-100 border-l-slate-600 text-slate-900',
      dot: 'bg-slate-500',
    };
  }
  return {
    icon: Layers,
    badge: 'border-teal-200 bg-teal-50 text-teal-700',
    activeBg: 'bg-teal-50/80 border-l-teal-500 text-teal-950',
    dot: 'bg-teal-500',
  };
}

const DOSSIER_GROUPS: Array<{
  id: string;
  shortLabel: string;
  title: string;
  keys: string[];
  icon: typeof Fingerprint;
  accent: string;
  headerBg: string;
}> = [
  {
    id: 'A',
    shortLabel: 'Identity',
    title: 'Group A · Identity',
    keys: ['headline', 'summary', 'body', 'why_it_matters', 'impact'],
    icon: Fingerprint,
    accent: 'text-teal-700 border-teal-200 bg-teal-50',
    headerBg: 'bg-teal-50/50',
  },
  {
    id: 'B',
    shortLabel: 'Analysis',
    title: 'Group B · Analysis',
    keys: ['trend', 'outlook', 'caveats', 'methodology'],
    icon: TrendingUp,
    accent: 'text-sky-700 border-sky-200 bg-sky-50',
    headerBg: 'bg-sky-50/50',
  },
  {
    id: 'C',
    shortLabel: 'Metrics',
    title: 'Group C · Metrics',
    keys: ['key_numbers', 'as_of'],
    icon: BarChart3,
    accent: 'text-violet-700 border-violet-200 bg-violet-50',
    headerBg: 'bg-violet-50/50',
  },
  {
    id: 'D',
    shortLabel: 'Source',
    title: 'Group D · Source',
    keys: ['source_type', 'confidence_rationale', 'contradicting_sources'],
    icon: Database,
    accent: 'text-amber-700 border-amber-200 bg-amber-50',
    headerBg: 'bg-amber-50/50',
  },
  {
    id: 'E',
    shortLabel: 'Actors',
    title: 'Group E · Actors',
    keys: ['actors', 'geographic_scope'],
    icon: Users,
    accent: 'text-emerald-700 border-emerald-200 bg-emerald-50',
    headerBg: 'bg-emerald-50/50',
  },
  {
    id: 'F',
    shortLabel: 'Links',
    title: 'Group F · Links',
    keys: ['related_sections', 'related_countries', 'tags'],
    icon: Link2,
    accent: 'text-indigo-700 border-indigo-200 bg-indigo-50',
    headerBg: 'bg-indigo-50/50',
  },
  {
    id: 'G',
    shortLabel: 'Governance',
    title: 'Group G · Governance',
    keys: ['analyst', 'classification', 'severity_rationale', 'review_cycle'],
    icon: Scale,
    accent: 'text-rose-700 border-rose-200 bg-rose-50',
    headerBg: 'bg-rose-50/50',
  },
];

export default function SectionIntelligenceDossier({
  domainEntries,
}: SectionIntelligenceDossierProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>(
    domainEntries[0]?.[0] ?? ''
  );
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredDomains = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return domainEntries;
    return domainEntries.filter(([secKey, list]) => {
      if (secKey.replace(/_/g, ' ').toLowerCase().includes(q)) return true;
      return (list || []).some((entry) => {
        const p = entry?.payload || {};
        return Object.values(p).some((val) => formatVal(val).toLowerCase().includes(q));
      });
    });
  }, [domainEntries, searchQuery]);

  const activeEntryPair = useMemo(() => {
    return (
      filteredDomains.find(([k]) => k === selectedDomain) ||
      filteredDomains[0] ||
      null
    );
  }, [filteredDomains, selectedDomain]);

  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-teal-700">
            <Layers className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Section Intelligence Dossier (Groups A–G)
            </h2>
            <p className="text-xs text-slate-500">
              Structured domain briefs, analysis, metrics, sources, actors, links &amp; governance
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {domainEntries.length} intelligence domains
        </span>
      </div>

      {domainEntries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 shadow-sm">
          No domain dossier records available yet for this country.
        </div>
      ) : (
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[240px_1fr] xl:grid-cols-[260px_1fr]">
          {/* Left Sidebar: Domain Index Rail */}
          <aside className="border-b border-slate-200 bg-slate-50/70 lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-200/80 p-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search domains..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </div>

            <nav className="flex gap-1 overflow-x-auto p-1.5 lg:flex-col lg:overflow-visible">
              {filteredDomains.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-500">
                  No matching domains
                </div>
              ) : (
                filteredDomains.map(([secKey, list]) => {
                  const visual = getDomainVisual(secKey);
                  const DomainIcon = visual.icon;
                  const isActive = activeEntryPair?.[0] === secKey;
                  const firstEntry = list?.[0];
                  return (
                    <button
                      key={secKey}
                      type="button"
                      onClick={() => setSelectedDomain(secKey)}
                      className={`group flex shrink-0 items-center justify-between gap-2 rounded-lg border-l-[3px] px-2.5 py-2 text-left transition-all lg:w-full ${
                        isActive
                          ? `${visual.activeBg} shadow-sm`
                          : 'border-l-transparent text-slate-600 hover:bg-white hover:text-slate-900'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${visual.badge}`}
                        >
                          <DomainIcon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold capitalize">
                            {secKey.replace(/_/g, ' ')}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        className={`hidden h-3.5 w-3.5 shrink-0 transition-transform lg:block ${
                          isActive
                            ? 'translate-x-0.5 text-slate-700'
                            : 'text-slate-300 group-hover:text-slate-500'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </nav>
          </aside>

          {/* Right Main Pane: Active Domain Dossier */}
          <div className="min-w-0">
            {!activeEntryPair ? (
              <div className="flex h-full items-center justify-center p-8 text-xs text-slate-500">
                Select a domain from the index to view its intelligence dossier.
              </div>
            ) : (
              (() => {
                const [secKey, list] = activeEntryPair;
                const visual = getDomainVisual(secKey);
                const DomainIcon = visual.icon;

                return (
                  <div className="divide-y divide-slate-100">
                    {(list || []).map((entry) => {
                      const p = (entry?.payload || {}) as Record<string, unknown>;
                      const groupedKeySet = new Set(DOSSIER_GROUPS.flatMap((g) => g.keys));
                      const extraKeys = Object.keys(p).filter(
                        (k) =>
                          !groupedKeySet.has(k) &&
                          p[k] !== null &&
                          p[k] !== undefined &&
                          p[k] !== ''
                      );

                      const trendText = formatVal(p.trend).toLowerCase();
                      const isImproving =
                        trendText.includes('improv') ||
                        trendText.includes('up') ||
                        trendText.includes('positive');
                      const isDeclining =
                        trendText.includes('declin') ||
                        trendText.includes('worsen') ||
                        trendText.includes('down') ||
                        trendText.includes('negative');

                      const visibleGroups =
                        selectedGroup === 'ALL'
                          ? DOSSIER_GROUPS
                          : DOSSIER_GROUPS.filter((g) => g.id === selectedGroup);

                      return (
                        <article key={`${secKey}-${entry.id}`} className="p-4 sm:p-5 space-y-4">
                          {/* Executive Brief Header */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                            <div className="flex items-start gap-3">
                              <span
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${visual.badge}`}
                              >
                                <DomainIcon className="h-5 w-5" />
                              </span>
                              <div>
                                <h3 className="text-lg font-semibold capitalize tracking-tight text-slate-900">
                                  {secKey.replace(/_/g, ' ')}
                                </h3>
                                {Boolean(p.headline) && (
                                  <p className="mt-0.5 text-sm font-medium text-slate-600">
                                    {String(p.headline)}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {entry.confidence && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {entry.confidence}
                                </span>
                              )}
                              {entry.status && (
                                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                                  {entry.status}
                                </span>
                              )}
                              {entry.last_verified && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] text-slate-500">
                                  <Calendar className="h-3 w-3" />
                                  Verified {String(entry.last_verified).slice(0, 10)}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Segmented Group Switcher */}
                          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/70 p-1">
                            <button
                              type="button"
                              onClick={() => setSelectedGroup('ALL')}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                selectedGroup === 'ALL'
                                  ? 'bg-slate-900 text-white shadow-sm'
                                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
                              }`}
                            >
                              All Groups (A–G)
                            </button>
                            {DOSSIER_GROUPS.map((grp) => {
                              const GrpIcon = grp.icon;
                              const isActive = selectedGroup === grp.id;
                              return (
                                <button
                                  key={grp.id}
                                  type="button"
                                  onClick={() =>
                                    setSelectedGroup(isActive ? 'ALL' : grp.id)
                                  }
                                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                    isActive
                                      ? `${grp.accent} shadow-sm`
                                      : 'border-transparent text-slate-600 hover:bg-white hover:text-slate-900'
                                  }`}
                                >
                                  <GrpIcon className="h-3 w-3" />
                                  <span>
                                    {grp.id} · {grp.shortLabel}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Group A (Full Width) + Tight Masonry for Groups B-G */}
                          {(() => {
                            const populated = visibleGroups
                              .map((grp) => ({
                                grp,
                                items: grp.keys
                                  .map((k) => ({ k, txt: formatVal(p[k]), raw: p[k] }))
                                  .filter((it) => it.txt.length > 0),
                              }))
                              .filter((g) => g.items.length > 0);

                            const renderGroupCard = (
                              grp: (typeof DOSSIER_GROUPS)[number],
                              items: Array<{ k: string; txt: string; raw: unknown }>,
                              extraClass = ''
                            ) => {
                              const GroupIcon = grp.icon;
                              return (
                                <div
                                  key={grp.id}
                                  className={`flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white ${extraClass}`}
                                >
                                  <div
                                    className={`flex items-center gap-2 border-b border-slate-200/70 px-3 py-2 ${grp.headerBg}`}
                                  >
                                    <span
                                      className={`flex h-5 w-5 items-center justify-center rounded border ${grp.accent}`}
                                    >
                                      <GroupIcon className="h-3 w-3" />
                                    </span>
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                                      {grp.title}
                                    </span>
                                  </div>

                                  <dl className="space-y-2.5 p-3 text-xs">
                                    {items.map(({ k, txt, raw }) => {
                                      if (k === 'trend') {
                                        return (
                                          <div key={k} className="space-y-1">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                              {formatFieldLabel(k)}
                                            </dt>
                                            <dd>
                                              <span
                                                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                                                  isImproving
                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                    : isDeclining
                                                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                                                      : 'border-sky-200 bg-sky-50 text-sky-700'
                                                }`}
                                              >
                                                {isDeclining ? (
                                                  <TrendingDown className="h-3.5 w-3.5 shrink-0" />
                                                ) : (
                                                  <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                                                )}
                                                <span>{txt}</span>
                                              </span>
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (k === 'actors' && Array.isArray(raw)) {
                                        return (
                                          <div key={k} className="space-y-1.5">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                              {formatFieldLabel(k)}
                                            </dt>
                                            <dd className="flex flex-wrap gap-1.5">
                                              {raw.map((actor: unknown, idx: number) => {
                                                const actorObj =
                                                  actor && typeof actor === 'object'
                                                    ? (actor as Record<string, unknown>)
                                                    : null;
                                                const label =
                                                  typeof actor === 'string'
                                                    ? actor
                                                    : String(
                                                        actorObj?.name || JSON.stringify(actor)
                                                      );
                                                return (
                                                  <span
                                                    key={idx}
                                                    className="inline-flex items-center rounded-md border border-emerald-200/80 bg-emerald-50/60 px-2 py-0.5 text-[11px] font-medium text-emerald-900"
                                                  >
                                                    {label}
                                                  </span>
                                                );
                                              })}
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (k === 'key_numbers' && Array.isArray(raw)) {
                                        const numericVals = raw
                                          .map((kn) =>
                                            kn && typeof kn === 'object'
                                              ? Number((kn as Record<string, unknown>).value ?? (kn as Record<string, unknown>).score)
                                              : NaN
                                          )
                                          .filter((n) => Number.isFinite(n) && n > 0);
                                        const maxMetric = numericVals.length > 0 ? Math.max(...numericVals) : 100;

                                        return (
                                          <div key={k} className="space-y-1.5">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                              {formatFieldLabel(k)}
                                            </dt>
                                            <dd
                                              className={`grid gap-2 ${
                                                raw.length === 1
                                                  ? 'grid-cols-1'
                                                  : raw.length === 2
                                                    ? 'grid-cols-1 sm:grid-cols-2'
                                                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                                              }`}
                                            >
                                              {raw.map((kn: unknown, idx: number) => {
                                                if (kn && typeof kn === 'object') {
                                                  const obj = kn as Record<string, unknown>;
                                                  const label =
                                                    obj.label || obj.name || obj.metric || 'Metric';
                                                  const value = obj.value ?? obj.score ?? '';
                                                  const numVal = Number(value);
                                                  const pct =
                                                    Number.isFinite(numVal) && numVal >= 0
                                                      ? Math.min(100, Math.round((numVal / (maxMetric || 1)) * 100))
                                                      : 0;
                                                  const suffix = [
                                                    obj.unit,
                                                    obj.year ? `(${obj.year})` : '',
                                                  ]
                                                    .filter(Boolean)
                                                    .join(' ');
                                                  return (
                                                    <div
                                                      key={idx}
                                                      className="flex flex-col justify-between rounded-lg border border-violet-200/70 bg-violet-50/30 p-2.5"
                                                    >
                                                      <span className="text-[11px] font-medium text-slate-600">
                                                        {String(label)}
                                                      </span>
                                                      <div className="mt-1 flex items-baseline justify-between gap-2">
                                                        <span className="text-base font-bold text-violet-700">
                                                          {String(value)}
                                                        </span>
                                                        {suffix && (
                                                          <span className="text-[10px] font-medium text-slate-500">
                                                            {suffix}
                                                          </span>
                                                        )}
                                                      </div>
                                                      {Number.isFinite(numVal) && numVal > 0 && (
                                                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-violet-100">
                                                          <div
                                                            className="h-full rounded-full bg-violet-500 transition-all"
                                                            style={{ width: `${Math.max(8, pct)}%` }}
                                                          />
                                                        </div>
                                                      )}
                                                    </div>
                                                  );
                                                }
                                                return (
                                                  <div
                                                    key={idx}
                                                    className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[11px] text-slate-700"
                                                  >
                                                    {String(kn)}
                                                  </div>
                                                );
                                              })}
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (
                                        (k === 'tags' ||
                                          k === 'related_sections' ||
                                          k === 'related_countries') &&
                                        Array.isArray(raw)
                                      ) {
                                        return (
                                          <div key={k} className="space-y-1.5">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                              {formatFieldLabel(k)}
                                            </dt>
                                            <dd className="flex flex-wrap gap-1.5">
                                              {raw.map((item: unknown, idx: number) => {
                                                const itemObj =
                                                  item && typeof item === 'object'
                                                    ? (item as Record<string, unknown>)
                                                    : null;
                                                const label =
                                                  typeof item === 'string'
                                                    ? item
                                                    : String(
                                                        itemObj?.name ||
                                                          itemObj?.code ||
                                                          JSON.stringify(item)
                                                      );
                                                return (
                                                  <span
                                                    key={idx}
                                                    className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-medium text-indigo-700"
                                                  >
                                                    {label}
                                                  </span>
                                                );
                                              })}
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (k === 'why_it_matters' || k === 'impact') {
                                        return (
                                          <div
                                            key={k}
                                            className="rounded-lg border border-teal-200/70 border-l-4 border-l-teal-500 bg-teal-50/40 p-2.5"
                                          >
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-teal-800">
                                              {formatFieldLabel(k)}
                                            </dt>
                                            <dd className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-slate-800">
                                              {txt}
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (k === 'geographic_scope') {
                                        return (
                                          <div key={k} className="space-y-1">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                              {formatFieldLabel(k)}
                                            </dt>
                                            <dd>
                                              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                                                <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                                                <span>{txt}</span>
                                              </span>
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (k === 'contradicting_sources') {
                                        return (
                                          <div
                                            key={k}
                                            className="rounded-lg border border-amber-200/80 bg-amber-50/50 p-2.5"
                                          >
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                                              {formatFieldLabel(k)}
                                            </dt>
                                            <dd className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-slate-800">
                                              {txt}
                                            </dd>
                                          </div>
                                        );
                                      }

                                      return (
                                        <div
                                          key={k}
                                          className="border-b border-slate-100 pb-2 last:border-b-0 last:pb-0"
                                        >
                                          <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                            {formatFieldLabel(k)}
                                          </dt>
                                          <dd className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed text-slate-800">
                                            {txt}
                                          </dd>
                                        </div>
                                      );
                                    })}
                                  </dl>
                                </div>
                              );
                            };

                            const groupA = populated.find((g) => g.grp.id === 'A');
                            const otherGroups = populated.filter((g) => g.grp.id !== 'A');

                            return (
                              <div className="space-y-3.5">
                                {groupA && renderGroupCard(groupA.grp, groupA.items)}

                                {(otherGroups.length > 0 || (selectedGroup === 'ALL' && extraKeys.length > 0)) && (
                                  <div
                                    className={
                                      selectedGroup === 'ALL'
                                        ? 'columns-1 gap-3.5 md:columns-2'
                                        : 'space-y-3.5'
                                    }
                                  >
                                    {otherGroups.map(({ grp, items }) =>
                                      renderGroupCard(
                                        grp,
                                        items,
                                        selectedGroup === 'ALL' ? 'mb-3.5 break-inside-avoid' : ''
                                      )
                                    )}

                                    {selectedGroup === 'ALL' && extraKeys.length > 0 && (
                                      <div className="mb-3.5 flex break-inside-avoid flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white">
                                        <div className="flex items-center gap-2 border-b border-slate-200/70 bg-slate-50/70 px-3 py-2">
                                          <span className={`flex h-5 w-5 items-center justify-center rounded border ${visual.badge}`}>
                                            <DomainIcon className="h-3 w-3" />
                                          </span>
                                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                                            {getCategoryDetailsTitle(secKey)}
                                          </span>
                                        </div>
                                        <dl className="grid grid-cols-1 gap-2.5 p-3 text-xs sm:grid-cols-2">
                                          {extraKeys.map((k) => {
                                            let raw = p[k];
                                            if (typeof raw === 'string') {
                                              const trimmed = raw.trim();
                                              if (
                                                (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
                                                (trimmed.startsWith('{') && trimmed.endsWith('}'))
                                              ) {
                                                try {
                                                  raw = JSON.parse(trimmed);
                                                } catch {
                                                  // keep string
                                                }
                                              }
                                            }
                                            const txt = formatVal(raw);
                                            const lowerK = k.toLowerCase();

                                            // 1. Energy Mix stacked bar chart
                                            if (
                                              lowerK === 'energy_mix' &&
                                              raw &&
                                              typeof raw === 'object' &&
                                              !Array.isArray(raw)
                                            ) {
                                              const entries = Object.entries(
                                                raw as Record<string, unknown>
                                              )
                                                .map(([ek, ev]) => ({
                                                  label: ek.replace(/_pct$/i, '').replace(/_/g, ' '),
                                                  val: Number(ev) || 0,
                                                }))
                                                .filter((e) => e.val > 0);
                                              const colors = [
                                                'bg-amber-500',
                                                'bg-sky-500',
                                                'bg-slate-700',
                                                'bg-violet-500',
                                                'bg-emerald-500',
                                                'bg-teal-500',
                                              ];
                                              return (
                                                <div
                                                  key={k}
                                                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="mt-2 space-y-2">
                                                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                                                      {entries.map((e, idx) => (
                                                        <div
                                                          key={e.label}
                                                          className={`${colors[idx % colors.length]} h-full`}
                                                          style={{ width: `${e.val}%` }}
                                                          title={`${e.label}: ${e.val}%`}
                                                        />
                                                      ))}
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                      {entries.map((e, idx) => (
                                                        <span
                                                          key={e.label}
                                                          className="inline-flex items-center gap-1.5 text-[11px] font-medium capitalize text-slate-700"
                                                        >
                                                          <span
                                                            className={`h-2 w-2 rounded-full ${colors[idx % colors.length]}`}
                                                          />
                                                          {e.label}: <strong>{e.val}%</strong>
                                                        </span>
                                                      ))}
                                                    </div>
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            // 2. Critical Minerals chips
                                            if (lowerK === 'critical_minerals' && Array.isArray(raw)) {
                                              return (
                                                <div key={k} className="sm:col-span-2 space-y-1.5">
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="flex flex-wrap gap-1.5">
                                                    {raw.map((m: unknown, idx: number) => {
                                                      const obj =
                                                        m && typeof m === 'object'
                                                          ? (m as Record<string, unknown>)
                                                          : null;
                                                      const name = obj?.mineral
                                                        ? String(obj.mineral)
                                                        : String(m);
                                                      const role = obj?.role ? String(obj.role) : '';
                                                      return (
                                                        <span
                                                          key={idx}
                                                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-[11px] font-medium text-amber-900"
                                                        >
                                                          <span>{name}</span>
                                                          {role && (
                                                            <span className="rounded bg-amber-200/70 px-1.5 py-0.2 text-[10px] font-semibold uppercase text-amber-900">
                                                              {role}
                                                            </span>
                                                          )}
                                                        </span>
                                                      );
                                                    })}
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            // 2b. Generic array of objects (e.g. Major Ports)
                                            if (
                                              Array.isArray(raw) &&
                                              raw.length > 0 &&
                                              typeof raw[0] === 'object' &&
                                              raw[0] !== null
                                            ) {
                                              return (
                                                <div key={k} className="sm:col-span-2 space-y-1.5">
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                    {raw.map((item: unknown, idx: number) => {
                                                      const obj = item as Record<string, unknown>;
                                                      const hasTitle = Boolean(obj.name || obj.title || obj.label);
                                                      const title =
                                                        obj.name || obj.title || obj.label || null;
                                                      const details = Object.entries(obj)
                                                        .filter(
                                                          ([ok, ov]) =>
                                                            (!hasTitle ||
                                                              (ok !== 'name' &&
                                                                ok !== 'title' &&
                                                                ok !== 'label')) &&
                                                            ov !== null &&
                                                            ov !== undefined &&
                                                            ov !== ''
                                                        )
                                                        .map(([ok, ov]) =>
                                                          hasTitle
                                                            ? String(ov)
                                                            : `${formatFieldLabel(ok)}: ${String(ov)}`
                                                        )
                                                        .join(' · ');
                                                      return (
                                                        <div
                                                          key={idx}
                                                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5"
                                                        >
                                                          {title && (
                                                            <div className="text-xs font-semibold text-slate-900">
                                                              {String(title)}
                                                            </div>
                                                          )}
                                                          {details && (
                                                            <div
                                                              className={`${title ? 'mt-0.5 ' : ''}text-[11px] leading-relaxed text-slate-700`}
                                                            >
                                                              {details}
                                                            </div>
                                                          )}
                                                        </div>
                                                      );
                                                    })}
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            // 3. Clickable URL
                                            if (
                                              (lowerK.includes('url') || txt.startsWith('http')) &&
                                              txt.startsWith('http')
                                            ) {
                                              return (
                                                <div
                                                  key={k}
                                                  className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="mt-1">
                                                    <a
                                                      href={txt}
                                                      target="_blank"
                                                      rel="noopener noreferrer"
                                                      className="inline-flex items-center gap-1 break-all text-[11px] font-medium text-teal-700 hover:underline"
                                                    >
                                                      <span>{txt}</span>
                                                      <ExternalLink className="h-3 w-3 shrink-0" />
                                                    </a>
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            // 4. USD fields
                                            if (lowerK.endsWith('_usd')) {
                                              return (
                                                <div
                                                  key={k}
                                                  className="rounded-lg border border-emerald-200/70 bg-emerald-50/30 p-2.5"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k).replace(/ Usd$/i, '')}
                                                  </dt>
                                                  <dd className="mt-0.5 text-sm font-bold text-emerald-700">
                                                    {formatUsd(raw)}
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            // 5. Percentage / Score fields (_pct, _score 0-100, or "99.6%" value) with progress bar
                                            const pctMatch =
                                              typeof txt === 'string' && /^(\d+(?:\.\d+)?)%$/.exec(txt.trim());
                                            const isScore =
                                              lowerK.endsWith('_score') &&
                                              Number.isFinite(Number(raw)) &&
                                              Number(raw) >= 0 &&
                                              Number(raw) <= 100;
                                            if (lowerK.endsWith('_pct') || pctMatch || isScore) {
                                              const pctVal = pctMatch ? Number(pctMatch[1]) : Number(raw);
                                              const clamped = Number.isFinite(pctVal)
                                                ? Math.min(100, Math.max(0, pctVal))
                                                : 0;
                                              return (
                                                <div
                                                  key={k}
                                                  className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5"
                                                >
                                                  <div className="flex items-center justify-between gap-2">
                                                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                      {formatFieldLabel(k).replace(/ Pct$/i, '')}
                                                    </dt>
                                                    <span className="text-xs font-bold text-slate-800">
                                                      {pctMatch ? txt : isScore ? `${txt} / 100` : `${txt}%`}
                                                    </span>
                                                  </div>
                                                  {Number.isFinite(pctVal) && (
                                                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                                      <div
                                                        className={`h-full rounded-full ${isScore ? 'bg-indigo-500' : 'bg-teal-500'}`}
                                                        style={{ width: `${clamped}%` }}
                                                      />
                                                    </div>
                                                  )}
                                                </div>
                                              );
                                            }

                                            // 6. Large population / count fields
                                            if (
                                              lowerK === 'population' ||
                                              lowerK === 'diaspora_size' ||
                                              lowerK === 'refugees_hosted' ||
                                              lowerK === 'idps'
                                            ) {
                                              return (
                                                <div
                                                  key={k}
                                                  className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="mt-0.5 text-sm font-bold text-slate-900">
                                                    {formatCompactNum(raw)}
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            // 7. Severity / Risk / Status / Location / Date badges
                                            if (
                                              lowerK === 'severity' ||
                                              lowerK === 'overall_risk' ||
                                              lowerK === 'status'
                                            ) {
                                              const v = txt.toLowerCase();
                                              const badgeCls =
                                                v.includes('high') || v.includes('critical') || v.includes('severe')
                                                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                                                  : v.includes('medium') || v.includes('moderate') || v.includes('fair')
                                                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                                                    : 'border-emerald-200 bg-emerald-50 text-emerald-700';
                                              return (
                                                <div
                                                  key={k}
                                                  className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="mt-1">
                                                    <span
                                                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeCls}`}
                                                    >
                                                      {txt}
                                                    </span>
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            if (lowerK === 'location') {
                                              return (
                                                <div
                                                  key={k}
                                                  className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
                                                    <MapPin className="h-3.5 w-3.5 text-teal-600" />
                                                    <span>{txt}</span>
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            if (
                                              lowerK === 'source_published_at' ||
                                              lowerK.endsWith('_date')
                                            ) {
                                              return (
                                                <div
                                                  key={k}
                                                  className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
                                                    <Calendar className="h-3.5 w-3.5 text-sky-600" />
                                                    <span>{txt}</span>
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            if (lowerK === 'language_original') {
                                              return (
                                                <div
                                                  key={k}
                                                  className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                    {formatFieldLabel(k)}
                                                  </dt>
                                                  <dd className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
                                                    <Globe2 className="h-3.5 w-3.5 text-indigo-600" />
                                                    <span>{txt}</span>
                                                  </dd>
                                                </div>
                                              );
                                            }

                                            // 8. Long narrative text spans full width
                                            const isLongText = txt.length > 90;
                                            return (
                                              <div
                                                key={k}
                                                className={`border-b border-slate-100 pb-2 last:border-b-0 last:pb-0 ${
                                                  isLongText ? 'sm:col-span-2' : ''
                                                }`}
                                              >
                                                <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                                  {formatFieldLabel(k)}
                                                </dt>
                                                <dd className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed text-slate-800">
                                                  {txt}
                                                </dd>
                                              </div>
                                            );
                                          })}
                                        </dl>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </article>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}
    </section>
  );
}
