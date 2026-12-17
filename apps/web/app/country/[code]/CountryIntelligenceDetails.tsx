import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Building,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Cpu,
  Database,
  DollarSign,
  Droplets,
  Factory,
  Fingerprint,
  Globe2,
  HeartPulse,
  Landmark,
  Layers,
  Link2,
  MapPin,
  Percent,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import type { ReactNode } from 'react';
import SectionIntelligenceDossier, { type DossierEntry } from './SectionIntelligenceDossier';

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return fallback;
    }
  }
  if (typeof val === 'object') return val as T;
  return fallback;
}

function fmtUsd(val: unknown): string | null {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString('en-US')}`;
}

function fmtNum(val: unknown): string | null {
  const num = Number(val);
  if (!Number.isFinite(num)) return null;
  return num.toLocaleString('en-US');
}

function hasKeys(obj: unknown): obj is Record<string, any> {
  return Boolean(obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).length > 0);
}

function SectionHeader({
  icon,
  title,
  accentClass = 'bg-indigo-50 text-indigo-600 border-indigo-100',
}: {
  icon: ReactNode;
  title: string;
  accentClass?: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg border ${accentClass}`}
      >
        {icon}
      </span>
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
    </div>
  );
}

function StatTile({
  label,
  value,
  subtext,
  icon,
  tone = 'slate',
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon: ReactNode;
  tone?: 'indigo' | 'emerald' | 'sky' | 'amber' | 'rose' | 'violet' | 'teal' | 'slate';
}) {
  const tones: Record<string, { card: string; iconBg: string; sub: string }> = {
    indigo: {
      card: 'border-indigo-100 bg-gradient-to-br from-indigo-50/60 to-white',
      iconBg: 'bg-indigo-100 text-indigo-600',
      sub: 'text-indigo-600',
    },
    emerald: {
      card: 'border-emerald-100 bg-gradient-to-br from-emerald-50/60 to-white',
      iconBg: 'bg-emerald-100 text-emerald-600',
      sub: 'text-emerald-600',
    },
    sky: {
      card: 'border-sky-100 bg-gradient-to-br from-sky-50/60 to-white',
      iconBg: 'bg-sky-100 text-sky-600',
      sub: 'text-sky-600',
    },
    amber: {
      card: 'border-amber-100 bg-gradient-to-br from-amber-50/60 to-white',
      iconBg: 'bg-amber-100 text-amber-600',
      sub: 'text-amber-600',
    },
    rose: {
      card: 'border-rose-100 bg-gradient-to-br from-rose-50/60 to-white',
      iconBg: 'bg-rose-100 text-rose-600',
      sub: 'text-rose-600',
    },
    violet: {
      card: 'border-violet-100 bg-gradient-to-br from-violet-50/60 to-white',
      iconBg: 'bg-violet-100 text-violet-600',
      sub: 'text-violet-600',
    },
    teal: {
      card: 'border-teal-100 bg-gradient-to-br from-teal-50/60 to-white',
      iconBg: 'bg-teal-100 text-teal-600',
      sub: 'text-teal-600',
    },
    slate: {
      card: 'border-slate-200 bg-slate-50/70',
      iconBg: 'bg-slate-200/70 text-slate-600',
      sub: 'text-slate-600',
    },
  };
  const t = tones[tone];

  return (
    <div className={`rounded-xl border p-3.5 transition hover:shadow-sm ${t.card}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${t.iconBg}`}>
          {icon}
        </span>
      </div>
      <p className="mt-1.5 text-lg font-bold text-slate-900">{value}</p>
      {subtext && <p className={`mt-0.5 text-[11px] font-semibold ${t.sub}`}>{subtext}</p>}
    </div>
  );
}

interface SourceBadgeProps {
  source?: { name?: string; url?: string; confidence?: string; last_verified?: string } | null;
}

function SourceBadge({ source }: SourceBadgeProps) {
  if (!source || (!source.name && !source.last_verified)) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
      {source.name && (
        <span>
          Source:{' '}
          {source.url ? (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-indigo-600 hover:underline"
            >
              {source.name}
            </a>
          ) : (
            <span className="font-medium text-slate-700">{source.name}</span>
          )}
        </span>
      )}
      {source.confidence && (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium capitalize text-emerald-700 border border-emerald-200">
          <ShieldCheck className="h-3 w-3" />
          {source.confidence}
        </span>
      )}
      {source.last_verified && <span>Verified: {source.last_verified}</span>}
    </div>
  );
}

export default function CountryIntelligenceDetails({
  profile,
  sections,
}: {
  profile: Record<string, any>;
  sections?: Record<string, any[]>;
}) {
  const risk = parseJsonField<Record<string, any> | null>(profile.risk_outlook, null);
  const demographics = parseJsonField<Record<string, any> | null>(profile.demographics_society, null);
  const economy = parseJsonField<Record<string, any> | null>(profile.economy_gdp, null);
  const military = parseJsonField<Record<string, any> | null>(profile.military_expenditure, null);
  const trade = parseJsonField<Record<string, any> | null>(profile.imports_exports, null);
  const resources = parseJsonField<Record<string, any> | null>(profile.resources_environment, null);
  const energy = parseJsonField<Record<string, any> | null>(profile.energy_minerals, null);
  const tech = parseJsonField<Record<string, any> | null>(profile.tech_cyber_space, null);
  const humanRights = parseJsonField<Record<string, any> | null>(profile.human_rights_governance, null);
  const infra = parseJsonField<Record<string, any> | null>(profile.infrastructure_connectivity, null);
  const finance = parseJsonField<Record<string, any> | null>(profile.finance_investment, null);
  const legal = parseJsonField<Record<string, any> | null>(profile.legal_treaties, null);
  const culture = parseJsonField<Record<string, any> | null>(profile.culture_soft_power, null);
  const disinfo = parseJsonField<Record<string, any> | null>(profile.disinformation_influence, null);
  const health = parseJsonField<Record<string, any> | null>(profile.health_pandemic, null);
  const calendar = parseJsonField<Record<string, any> | null>(profile.calendar_events, null);
  const methodology = parseJsonField<Record<string, any> | null>(profile.sources_methodology, null);
  const geography = typeof profile.geography === 'string' ? profile.geography.trim() : '';

  const upcomingEvents = Array.isArray(calendar?.upcoming_events) ? calendar.upcoming_events : [];

  const age014 = Number(demographics?.age_0_14_percent ?? 0);
  const age1564 = Number(demographics?.age_15_64_percent ?? 0);
  const age65 = Number(demographics?.age_65_plus_percent ?? 0);
  const hasAgeBreakdown = age014 > 0 || age1564 > 0 || age65 > 0;

  return (
    <div className="space-y-8">
      {/* Risk Outlook */}
      {hasKeys(risk) && (
        <section className="space-y-3">
          <SectionHeader
            icon={<AlertTriangle className="h-4 w-4" />}
            title="Risk & Strategic Outlook"
            accentClass="bg-amber-50 text-amber-600 border-amber-200"
          />
          <div className="rounded-xl border border-slate-200 border-t-2 border-t-amber-500 bg-white p-5 shadow-sm space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {Boolean(risk.overall_risk) && (
                <StatTile
                  label="Overall Risk"
                  value={String(risk.overall_risk)}
                  icon={<ShieldAlert className="h-3.5 w-3.5" />}
                  tone="amber"
                />
              )}
              {Boolean(risk.political_stability) && (
                <StatTile
                  label="Political Stability"
                  value={String(risk.political_stability)}
                  icon={<Landmark className="h-3.5 w-3.5" />}
                  tone="indigo"
                />
              )}
              {risk.economic_outlook && (
                <StatTile
                  label="Economic Outlook"
                  value={String(risk.economic_outlook)}
                  icon={<TrendingUp className="h-3.5 w-3.5" />}
                  tone="emerald"
                />
              )}
            </div>
            {risk.summary && (
              <p className="rounded-lg bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 border border-slate-100">
                {String(risk.summary)}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Geography */}
      {geography && (
        <section className="space-y-3">
          <SectionHeader
            icon={<MapPin className="h-4 w-4" />}
            title="Geography & Borders"
            accentClass="bg-sky-50 text-sky-600 border-sky-200"
          />
          <div className="rounded-xl border border-slate-200 border-t-2 border-t-sky-500 bg-white p-5 shadow-sm">
            <p className="text-sm leading-relaxed text-slate-700">{geography}</p>
          </div>
        </section>
      )}

      {/* Economy, Military & Trade */}
      {(hasKeys(economy) || hasKeys(military) || hasKeys(trade)) && (
        <section className="space-y-3">
          <SectionHeader
            icon={<TrendingUp className="h-4 w-4" />}
            title="Economy, Defense & Trade"
            accentClass="bg-emerald-50 text-emerald-600 border-emerald-200"
          />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {hasKeys(economy) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-emerald-500 bg-white p-5 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                      Macroeconomy &amp; GDP
                    </h3>
                  </div>
                  {economy.year && (
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {economy.year}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {(fmtUsd(economy.gdp_nominal_usd) || economy.gdp_nominal_display) && (
                    <StatTile
                      label="Nominal GDP"
                      value={fmtUsd(economy.gdp_nominal_usd) || String(economy.gdp_nominal_display)}
                      icon={<DollarSign className="h-3.5 w-3.5" />}
                      tone="emerald"
                    />
                  )}
                  {economy.gdp_per_capita_usd !== undefined && (
                    <StatTile
                      label="GDP Per Capita"
                      value={`$${fmtNum(economy.gdp_per_capita_usd)}`}
                      icon={<Wallet className="h-3.5 w-3.5" />}
                      tone="sky"
                    />
                  )}
                  {(economy.gdp_growth_percent !== undefined || economy.gdp_growth_pct !== undefined) && (
                    <StatTile
                      label="GDP Growth"
                      value={`${economy.gdp_growth_percent ?? economy.gdp_growth_pct}%`}
                      icon={<TrendingUp className="h-3.5 w-3.5" />}
                      tone="teal"
                    />
                  )}
                  {(economy.inflation_percent !== undefined || economy.inflation_pct !== undefined) && (
                    <StatTile
                      label="Inflation"
                      value={`${economy.inflation_percent ?? economy.inflation_pct}%`}
                      icon={<Percent className="h-3.5 w-3.5" />}
                      tone="amber"
                    />
                  )}
                  {(economy.unemployment_percent !== undefined || economy.unemployment_pct !== undefined) && (
                    <StatTile
                      label="Unemployment"
                      value={`${economy.unemployment_percent ?? economy.unemployment_pct}%`}
                      icon={<Briefcase className="h-3.5 w-3.5" />}
                      tone="rose"
                    />
                  )}
                  {economy.currency && (
                    <StatTile
                      label="Currency"
                      value={String(economy.currency)}
                      icon={<Coins className="h-3.5 w-3.5" />}
                      tone="indigo"
                    />
                  )}
                </div>
              </div>
            )}

            {hasKeys(military) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-indigo-500 bg-white p-5 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                      Military Expenditure &amp; Personnel
                    </h3>
                  </div>
                  {military.year && (
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {military.year}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {fmtUsd(military.budget_usd) && (
                    <StatTile
                      label="Defense Budget"
                      value={fmtUsd(military.budget_usd) || 'â€”'}
                      icon={<Shield className="h-3.5 w-3.5" />}
                      tone="indigo"
                    />
                  )}
                  {(military.percent_of_gdp !== undefined || military.pct_of_gdp !== undefined) && (
                    <StatTile
                      label="% of GDP"
                      value={`${military.percent_of_gdp ?? military.pct_of_gdp}%`}
                      icon={<Percent className="h-3.5 w-3.5" />}
                      tone="violet"
                    />
                  )}
                  {military.active_personnel !== undefined && (
                    <StatTile
                      label="Active Personnel"
                      value={fmtNum(military.active_personnel) || 'â€”'}
                      icon={<Users className="h-3.5 w-3.5" />}
                      tone="sky"
                    />
                  )}
                  {military.reserve_personnel !== undefined && (
                    <StatTile
                      label="Reserve Personnel"
                      value={fmtNum(military.reserve_personnel) || 'â€”'}
                      icon={<UserCheck className="h-3.5 w-3.5" />}
                      tone="teal"
                    />
                  )}
                </div>
              </div>
            )}

            {hasKeys(trade) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-sky-500 bg-white p-5 shadow-sm space-y-4 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe2 className="h-4 w-4 text-sky-600" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                      Imports &amp; Exports
                    </h3>
                  </div>
                  {trade.year && (
                    <span className="rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                      {trade.year}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(fmtUsd(trade.total_exports_usd) || fmtUsd(trade.exports_usd)) && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                          Total Exports
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">
                          {fmtUsd(trade.total_exports_usd ?? trade.exports_usd)}
                        </p>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  )}
                  {(fmtUsd(trade.total_imports_usd) || fmtUsd(trade.imports_usd)) && (
                    <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50/80 to-white p-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700">
                          Total Imports
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">
                          {fmtUsd(trade.total_imports_usd ?? trade.imports_usd)}
                        </p>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                        <ArrowDownLeft className="h-5 w-5" />
                      </span>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1">
                  {Array.isArray(trade.top_export_partners) && trade.top_export_partners.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-slate-600">Top Export Partners</p>
                      <div className="flex flex-wrap gap-1.5">
                        {trade.top_export_partners.map((p: string, idx: number) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800"
                          >
                            <ArrowUpRight className="h-3 w-3 text-emerald-600" />
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {Array.isArray(trade.top_import_partners) && trade.top_import_partners.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-slate-600">Top Import Partners</p>
                      <div className="flex flex-wrap gap-1.5">
                        {trade.top_import_partners.map((p: string, idx: number) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800"
                          >
                            <ArrowDownLeft className="h-3 w-3 text-sky-600" />
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Demographics & Society */}
      {hasKeys(demographics) && (
        <section className="space-y-3">
          <SectionHeader
            icon={<Users className="h-4 w-4" />}
            title="Demographics & Society"
            accentClass="bg-indigo-50 text-indigo-600 border-indigo-200"
          />
          <div className="rounded-xl border border-slate-200 border-t-2 border-t-indigo-500 bg-white p-5 shadow-sm space-y-5">
            {demographics.summary && (
              <p className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-3.5 text-sm font-medium leading-relaxed text-slate-800">
                {String(demographics.summary)}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(demographics.population_display || demographics.population) && (
                <StatTile
                  label="Population"
                  value={demographics.population_display || fmtNum(demographics.population) || 'â€”'}
                  subtext={demographics.population_rank ? `Rank #${demographics.population_rank}` : undefined}
                  icon={<Users className="h-3.5 w-3.5" />}
                  tone="indigo"
                />
              )}
              {demographics.median_age !== undefined && (
                <StatTile
                  label="Median Age"
                  value={`${demographics.median_age} yrs`}
                  icon={<Clock className="h-3.5 w-3.5" />}
                  tone="sky"
                />
              )}
              {(demographics.urbanization_percent !== undefined || demographics.urbanization_pct) && (
                <StatTile
                  label="Urbanization"
                  value={
                    demographics.urbanization_percent !== undefined
                      ? `${demographics.urbanization_percent}%`
                      : String(demographics.urbanization_pct)
                  }
                  icon={<Building className="h-3.5 w-3.5" />}
                  tone="teal"
                />
              )}
              {demographics.population_growth_percent !== undefined && (
                <StatTile
                  label="Pop. Growth"
                  value={`${demographics.population_growth_percent}%`}
                  icon={<TrendingUp className="h-3.5 w-3.5" />}
                  tone="emerald"
                />
              )}
              {demographics.hdi !== undefined && (
                <StatTile
                  label="HDI"
                  value={demographics.hdi}
                  icon={<Award className="h-3.5 w-3.5" />}
                  tone="violet"
                />
              )}
              {demographics.life_expectancy_years !== undefined && (
                <StatTile
                  label="Life Expectancy"
                  value={`${demographics.life_expectancy_years} yrs`}
                  icon={<HeartPulse className="h-3.5 w-3.5" />}
                  tone="rose"
                />
              )}
              {demographics.literacy_rate_percent !== undefined && (
                <StatTile
                  label="Literacy Rate"
                  value={`${demographics.literacy_rate_percent}%`}
                  icon={<BookOpen className="h-3.5 w-3.5" />}
                  tone="amber"
                />
              )}
              {demographics.poverty_rate_percent !== undefined && (
                <StatTile
                  label="Poverty Rate"
                  value={`${demographics.poverty_rate_percent}%`}
                  icon={<ShieldAlert className="h-3.5 w-3.5" />}
                  tone="slate"
                />
              )}
            </div>

            {hasAgeBreakdown && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Age Structure Distribution</span>
                  <span className="text-[11px] font-normal text-slate-500">% of total population</span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  {age014 > 0 && (
                    <div
                      className="bg-sky-500"
                      style={{ width: `${age014}%` }}
                      title={`Age 0â€“14: ${age014}%`}
                    />
                  )}
                  {age1564 > 0 && (
                    <div
                      className="bg-indigo-600"
                      style={{ width: `${age1564}%` }}
                      title={`Age 15â€“64: ${age1564}%`}
                    />
                  )}
                  {age65 > 0 && (
                    <div
                      className="bg-amber-500"
                      style={{ width: `${age65}%` }}
                      title={`Age 65+: ${age65}%`}
                    />
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                    <span className="text-slate-600">0â€“14:</span>
                    <span className="font-bold text-slate-900">{demographics.age_0_14_percent ?? 'â€”'}%</span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-center">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
                    <span className="text-slate-600">15â€“64:</span>
                    <span className="font-bold text-slate-900">{demographics.age_15_64_percent ?? 'â€”'}%</span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-end">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    <span className="text-slate-600">65+:</span>
                    <span className="font-bold text-slate-900">{demographics.age_65_plus_percent ?? 'â€”'}%</span>
                  </div>
                </div>
              </div>
            )}

            {(demographics.diaspora_size !== undefined ||
              demographics.refugees_hosted !== undefined ||
              demographics.internally_displaced_persons !== undefined) && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
                {demographics.diaspora_size !== undefined && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-indigo-100 bg-indigo-50/40 p-3">
                    <Globe2 className="h-4 w-4 shrink-0 text-indigo-600" />
                    <div>
                      <p className="text-[11px] text-slate-500">Diaspora Size</p>
                      <p className="font-bold text-slate-900">{fmtNum(demographics.diaspora_size)}</p>
                    </div>
                  </div>
                )}
                {demographics.refugees_hosted !== undefined && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-sky-100 bg-sky-50/40 p-3">
                    <Users className="h-4 w-4 shrink-0 text-sky-600" />
                    <div>
                      <p className="text-[11px] text-slate-500">Refugees Hosted</p>
                      <p className="font-bold text-slate-900">{fmtNum(demographics.refugees_hosted)}</p>
                    </div>
                  </div>
                )}
                {demographics.internally_displaced_persons !== undefined && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-amber-100 bg-amber-50/40 p-3">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <p className="text-[11px] text-slate-500">Internally Displaced</p>
                      <p className="font-bold text-slate-900">
                        {fmtNum(demographics.internally_displaced_persons)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2.5 text-xs leading-relaxed text-slate-700">
              {demographics.ethnic_composition && (
                <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
                  <span className="font-semibold text-slate-900">Ethnic Composition: </span>
                  {demographics.ethnic_composition}
                </div>
              )}
              {demographics.religious_composition && (
                <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
                  <span className="font-semibold text-slate-900">Religious Composition: </span>
                  {demographics.religious_composition}
                </div>
              )}
              {demographics.languages && (
                <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
                  <span className="font-semibold text-slate-900">Languages: </span>
                  {demographics.languages}
                </div>
              )}
              {demographics.notes && (
                <p className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3 text-slate-700">
                  {demographics.notes}
                </p>
              )}
            </div>
            <SourceBadge source={demographics.source} />
          </div>
        </section>
      )}

      {/* Resources, Energy, Tech & Infrastructure */}
      {(hasKeys(resources) || hasKeys(energy) || hasKeys(tech) || hasKeys(infra)) && (
        <section className="space-y-3">
          <SectionHeader
            icon={<Cpu className="h-4 w-4" />}
            title="Resources, Energy, Technology & Infrastructure"
            accentClass="bg-violet-50 text-violet-600 border-violet-200"
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {hasKeys(resources) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-emerald-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50">
                    <Droplets className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Resources &amp; Environment</h3>
                </div>
                {resources.natural_resources && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Natural Resources: </span>
                    {resources.natural_resources}
                  </p>
                )}
                {(resources.climate_environmental_risks || resources.climate_risks) && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Climate &amp; Environmental Risks: </span>
                    {resources.climate_environmental_risks || resources.climate_risks}
                  </p>
                )}
              </div>
            )}

            {hasKeys(energy) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-amber-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-amber-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50">
                    <Zap className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Energy &amp; Critical Minerals</h3>
                </div>
                {energy.energy_mix && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Energy Mix: </span>
                    {energy.energy_mix}
                  </p>
                )}
                {energy.critical_minerals && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Critical Minerals: </span>
                    {energy.critical_minerals}
                  </p>
                )}
                {energy.focus && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Strategic Focus: </span>
                    {energy.focus}
                  </p>
                )}
                {energy.summary && <p className="text-xs text-slate-600">{energy.summary}</p>}
              </div>
            )}

            {hasKeys(tech) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-indigo-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-indigo-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50">
                    <Cpu className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Tech, Cyber &amp; Space</h3>
                </div>
                {tech.cyber_posture && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Cyber Posture: </span>
                    {tech.cyber_posture}
                  </p>
                )}
                {tech.space_ai && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Space &amp; AI: </span>
                    {tech.space_ai}
                  </p>
                )}
                {tech.focus && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Focus: </span>
                    {tech.focus}
                  </p>
                )}
                {tech.summary && <p className="text-xs text-slate-600">{tech.summary}</p>}
              </div>
            )}

            {hasKeys(infra) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-sky-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-sky-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50">
                    <Factory className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Infrastructure &amp; Connectivity</h3>
                </div>
                {infra.logistics_ports && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Logistics &amp; Ports: </span>
                    {infra.logistics_ports}
                  </p>
                )}
                {infra.digital_connectivity && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Digital Connectivity: </span>
                    {infra.digital_connectivity}
                  </p>
                )}
                {infra.focus && (
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Focus: </span>
                    {infra.focus}
                  </p>
                )}
                {infra.summary && <p className="text-xs text-slate-600">{infra.summary}</p>}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Governance, Legal, Finance, Culture, Disinfo, Health */}
      {(hasKeys(humanRights) ||
        hasKeys(finance) ||
        hasKeys(legal) ||
        hasKeys(culture) ||
        hasKeys(disinfo) ||
        hasKeys(health)) && (
        <section className="space-y-3">
          <SectionHeader
            icon={<Layers className="h-4 w-4" />}
            title="Governance, Legal, Finance, Culture & Health"
            accentClass="bg-indigo-50 text-indigo-600 border-indigo-200"
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {hasKeys(humanRights) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-indigo-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-indigo-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50">
                    <Scale className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Human Rights &amp; Governance</h3>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {humanRights.press_freedom && (
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-medium text-indigo-700">
                      Press: {humanRights.press_freedom}
                    </span>
                  )}
                  {humanRights.cpi_score && (
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-medium text-amber-800">
                      CPI: {humanRights.cpi_score}
                    </span>
                  )}
                </div>
                {humanRights.rule_of_law && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Rule of Law: </span>
                    {humanRights.rule_of_law}
                  </p>
                )}
                {humanRights.summary && <p className="text-xs text-slate-600">{humanRights.summary}</p>}
              </div>
            )}

            {hasKeys(finance) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-emerald-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50">
                    <Landmark className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Finance &amp; Investment</h3>
                </div>
                {finance.focus && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Focus: </span>
                    {finance.focus}
                  </p>
                )}
                {finance.summary && <p className="text-xs text-slate-600">{finance.summary}</p>}
              </div>
            )}

            {hasKeys(legal) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-sky-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-sky-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50">
                    <Building2 className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Legal &amp; Treaties</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {legal.treaty_name && (
                    <span className="font-semibold text-slate-900">{legal.treaty_name}</span>
                  )}
                  {legal.status && (
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-medium text-emerald-700">
                      {legal.status}
                    </span>
                  )}
                </div>
                {legal.summary && <p className="text-xs text-slate-600">{legal.summary}</p>}
              </div>
            )}

            {hasKeys(culture) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-amber-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-amber-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Culture &amp; Soft Power</h3>
                </div>
                {culture.diplomatic_footprint && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Footprint: </span>
                    {culture.diplomatic_footprint}
                  </p>
                )}
                {culture.summary && <p className="text-xs text-slate-600">{culture.summary}</p>}
              </div>
            )}

            {hasKeys(disinfo) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-rose-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-rose-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50">
                    <ShieldAlert className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Disinformation &amp; Influence</h3>
                </div>
                {disinfo.campaign && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Threat Vector: </span>
                    {disinfo.campaign}
                  </p>
                )}
                {disinfo.summary && <p className="text-xs text-slate-600">{disinfo.summary}</p>}
              </div>
            )}

            {hasKeys(health) && (
              <div className="rounded-xl border border-slate-200 border-t-2 border-t-rose-500 bg-white p-5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-2 text-rose-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50">
                    <HeartPulse className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Health &amp; Pandemic</h3>
                </div>
                {(health.healthcare_pharma_capacity || health.capacity) && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Capacity: </span>
                    {health.healthcare_pharma_capacity || health.capacity}
                  </p>
                )}
                {health.risks && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Risks: </span>
                    {health.risks}
                  </p>
                )}
                {health.summary && <p className="text-xs text-slate-600">{health.summary}</p>}
                <SourceBadge source={health.source} />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Calendar Events & Sources Methodology */}
      {(upcomingEvents.length > 0 || hasKeys(methodology)) && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {upcomingEvents.length > 0 && (
            <div className="rounded-xl border border-slate-200 border-t-2 border-t-indigo-500 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-indigo-700">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50">
                  <Calendar className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider">Upcoming Calendar Events</h3>
              </div>
              <ul className="space-y-2">
                {upcomingEvents.map((ev: any, idx: number) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50/40 px-3 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-slate-900">{ev.name}</span>
                    {ev.date && (
                      <span className="rounded-md bg-white border border-indigo-200 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                        {ev.date}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hasKeys(methodology) && (
            <div className="rounded-xl border border-slate-200 border-t-2 border-t-emerald-500 bg-white p-5 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Sources &amp; Methodology</h3>
                </div>
                {methodology.confidence && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="h-3 w-3" />
                    {methodology.confidence}
                  </span>
                )}
              </div>
              {methodology.primary_sources && (
                <p className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">Primary Sources: </span>
                  {methodology.primary_sources}
                </p>
              )}
              {methodology.methodology && (
                <p className="text-xs leading-relaxed text-slate-600">{methodology.methodology}</p>
              )}
            </div>
          )}
        </section>
      )}

      {(() => {
        const domainEntries = Object.entries(sections || {}).filter(
          ([, list]) => Array.isArray(list) && list.length > 0
        ) as Array<[string, DossierEntry[]]>;
        return <SectionIntelligenceDossier domainEntries={domainEntries} />;
      })()}
    </div>
  );
}
