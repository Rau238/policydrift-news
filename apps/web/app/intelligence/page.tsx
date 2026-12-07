import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Globe,
  Flag,
  Handshake,
  ShieldAlert,
  Calendar,
  Ban,
  FileText,
  ArrowRight,
  Activity,
  Database,
  Layers,
  Radar,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Geopolitical Intelligence Hub | NewsFree365',
  description:
    'Explore the interactive world map, country profiles, bilateral relationships, security events, international summits, sanctions, and treaties.',
  alternates: {
    canonical: '/intelligence',
  },
};

const HIGHLIGHTS = [
  {
    label: 'Sovereign Profiles',
    value: '195',
    sub: 'Countries & territories',
    icon: Database,
    color: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
  },
  {
    label: 'Map Indicators',
    value: '7',
    sub: 'GDP, sanctions, security & more',
    icon: Layers,
    color: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
  },
  {
    label: 'Live Monitoring',
    value: '24/7',
    sub: 'Security & summit feeds',
    icon: Radar,
    color: 'text-rose-400 bg-rose-500/15 border-rose-500/30',
  },
  {
    label: 'Data Completeness',
    value: '89.5%',
    sub: 'Authoritative registry index',
    icon: Activity,
    color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
  },
];

const MODULES = [
  {
    href: '/map',
    title: 'Interactive World Map',
    description:
      'Explore global diplomatic relationships, GDP, sanctions, security events, and data completeness on an interactive choropleth map.',
    icon: Globe,
    badge: 'Live Map',
    metric: '7 Live Layers',
    accentBar: 'from-sky-500 to-blue-600',
    iconBg: 'bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    linkClass: 'text-sky-600',
    barWidth: 'w-full',
  },
  {
    href: '/countries',
    title: 'Countries Directory',
    description:
      'Browse sovereign country profiles with leadership, economy, military expenditure, trade partners, and historical developments.',
    icon: Flag,
    badge: 'Profiles',
    metric: '195 Countries',
    accentBar: 'from-emerald-500 to-teal-600',
    iconBg: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    linkClass: 'text-emerald-600',
    barWidth: 'w-[90%]',
  },
  {
    href: '/relationships',
    title: 'Bilateral Relationships',
    description:
      'Track diplomatic ties, defence cooperation, bilateral trade, treaties, and political tensions between country pairs.',
    icon: Handshake,
    badge: 'Diplomacy',
    metric: 'Bilateral Matrix',
    accentBar: 'from-indigo-500 to-violet-600',
    iconBg: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    linkClass: 'text-indigo-600',
    barWidth: 'w-[85%]',
  },
  {
    href: '/security',
    title: 'Security Developments',
    description:
      'Monitor recent security events, regional conflicts, and incident timelines across countries.',
    icon: ShieldAlert,
    badge: 'Security',
    metric: '30-Day Feed',
    accentBar: 'from-rose-500 to-red-600',
    iconBg: 'bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    linkClass: 'text-rose-600',
    barWidth: 'w-[92%]',
  },
  {
    href: '/summits',
    title: 'International Summits',
    description:
      'Follow upcoming and ongoing multilateral summits, host nations, and participating countries.',
    icon: Calendar,
    badge: 'Summits',
    metric: 'Upcoming & Live',
    accentBar: 'from-amber-500 to-orange-600',
    iconBg: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    linkClass: 'text-amber-600',
    barWidth: 'w-[80%]',
  },
  {
    href: '/sanctions',
    title: 'Sanctions Tracker',
    description:
      'Review active sanctions regimes, targeted entities, and country-level restrictions.',
    icon: Ban,
    badge: 'Sanctions',
    metric: 'Active Regimes',
    accentBar: 'from-fuchsia-500 to-pink-600',
    iconBg: 'bg-fuchsia-50 text-fuchsia-600 group-hover:bg-fuchsia-600 group-hover:text-white',
    badgeClass: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    linkClass: 'text-fuchsia-600',
    barWidth: 'w-[75%]',
  },
  {
    href: '/treaties',
    title: 'Treaties & Agreements',
    description:
      'Inspect bilateral and multilateral treaties, defence pacts, and trade agreements.',
    icon: FileText,
    badge: 'Treaties',
    metric: 'Pacts & Accords',
    accentBar: 'from-cyan-500 to-blue-600',
    iconBg: 'bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600 group-hover:text-white',
    badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    linkClass: 'text-cyan-600',
    barWidth: 'w-[70%]',
  },
];

export default function IntelligenceHubPage() {
  return (
    <div className="min-h-screen bg-[#070b14] bg-[radial-gradient(rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:22px_22px] text-slate-100">
      {/* Full-bleed Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#13092b] via-[#0b2538] to-transparent pt-8 pb-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.22),transparent_65%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(20,184,166,0.08)_25%,transparent_25%,transparent_50%,rgba(168,85,247,0.08)_50%,rgba(168,85,247,0.08)_75%,transparent_75%,transparent)] [background-size:44px_44px] [mask-image:linear-gradient(to_bottom,black_50%,transparent_100%)]" />
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="relative overflow-hidden flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-white/15 bg-gradient-to-r from-slate-900/95 via-indigo-950/90 to-slate-900/95 p-6 text-white shadow-2xl shadow-sky-500/15 sm:p-8">
            <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="relative space-y-3">
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Global Intelligence Hub
              </h1>
              <p className="max-w-2xl text-sm text-slate-300">
                Central access to NewsFree365&apos;s interactive world map, country profiles, bilateral relationships, security events, and summits.
              </p>
            </div>
            <Link
              href="/map"
              className="relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 transition hover:from-rose-500 hover:to-pink-500"
            >
              Open World Map
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* KPI Highlights Strip */}
          <div className="relative z-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3.5 rounded-xl border border-slate-800 bg-slate-900/90 p-4 shadow-lg shadow-black/20"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${item.color}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xl font-bold text-white">{item.value}</div>
                    <div className="truncate text-xs font-semibold text-slate-200">{item.label}</div>
                    <div className="truncate text-[11px] text-slate-400">{item.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1440px] px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Intelligence Modules</h2>
          <span className="text-xs font-medium text-slate-400">{MODULES.length} active modules</span>
        </div>

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg shadow-black/20 transition-colors duration-200 hover:border-slate-700 hover:bg-slate-900"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${mod.accentBar}`} />

                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${mod.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mod.badgeClass}`}>
                      {mod.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-sky-300">
                    {mod.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-5 space-y-2.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div className={`h-full rounded-full bg-gradient-to-r ${mod.accentBar} ${mod.barWidth}`} />
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-400">{mod.metric}</span>
                    <span className={`inline-flex items-center gap-1 ${mod.linkClass}`}>
                      Explore
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}
