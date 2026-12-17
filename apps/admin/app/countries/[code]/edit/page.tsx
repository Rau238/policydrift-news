'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { AdminSidebar } from '@/app/_components/AdminSidebar';
import { completenessColor } from '@/lib/completeness';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { toast } from 'sonner';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  FileText,
  Fingerprint,
  Globe,
  Handshake,
  History,
  Landmark,
  Layers,
  Link2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Scale,
  Shield,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { publicSiteOrigin } from '@/lib/site';
import { apiFetch } from '@/lib/api';
import { SectionEditor } from '@/components/country/SectionEditor';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

function parseJson<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function formatUsd(val?: number | string | null): string {
  if (val === null || val === undefined || val === '') return '—';
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  return `$${num.toLocaleString()}`;
}

function formatNumber(val?: number | string | null): string {
  if (val === null || val === undefined || val === '') return '—';
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  return num.toLocaleString();
}

function formatList(val: unknown): string {
  if (!val) return '—';
  if (Array.isArray(val)) return val.length ? val.join(', ') : '—';
  return String(val);
}

const STATUS_BADGE_STYLES: Record<string, string> = {
  allied: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  friendly: 'border-teal-500/40 bg-teal-500/15 text-teal-300',
  strategic_partner: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
  neutral: 'border-slate-500/40 bg-slate-500/15 text-slate-300',
  competitive: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  strained: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  hostile: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  sanctioned: 'border-red-500/40 bg-red-500/15 text-red-300',
  at_war: 'border-red-600/50 bg-red-600/20 text-red-200',
};

export default function AdminCountryEditPage() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const rawCode = String(params?.code || '').toUpperCase();
  const isNew = rawCode === 'NEW';
  const isEditRoute = pathname?.endsWith('/edit') ?? false;

  const [mode, setMode] = useState<'view' | 'edit'>(isNew || isEditRoute ? 'edit' : 'view');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const [base, setBase] = useState({
    code: '',
    code_alpha2: '',
    name_en: '',
    name_local: '',
    region: '',
    subregion: '',
    flag_url: '',
  });

  const [profile, setProfile] = useState<Record<string, any>>({
    overview: '',
    capital: '',
    geography: '',
    head_of_state: '',
    head_of_government: '',
    political_system: '',
    political_parties: '',
    elections: '',
    economy_gdp: '{}',
    military_expenditure: '{}',
    imports_exports: '{}',
    international_relations: '',
    sanctions: '{}',
    historical_developments: '[]',
  });

  const [orgs, setOrgs] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [sources, setSources] = useState<any[]>([]);
  const [relationships, setRelationships] = useState<any[]>([]);
  const [sectionEntries, setSectionEntries] = useState<Record<string, any[]>>({});

  const [newOrg, setNewOrg] = useState({ org_name: '', member_since: '' });
  const [newEvent, setNewEvent] = useState({ year: '', event_title: '', description: '' });

  const loadCountry = useCallback(async () => {
    if (isNew || !rawCode) return;
    setLoading(true);
    try {
      const [countryRes, relRes, secRes] = await Promise.all([
        apiFetch(`${API_BASE}/api/countries/${rawCode}`, { credentials: 'include' }),
        apiFetch(`${API_BASE}/api/relationships?q=${encodeURIComponent(rawCode)}&limit=50`, {
          credentials: 'include',
        }).catch(() => null),
        apiFetch(`${API_BASE}/api/countries/${rawCode}/summary`, {
          credentials: 'include',
        }).catch(() => null),
      ]);
      if (secRes && secRes.ok) {
        const secData = await secRes.json().catch(() => ({}));
        setSectionEntries(secData.sections || {});
      }

      const data = await countryRes.json();
      setBase({
        code: data.code || rawCode,
        code_alpha2: data.code_alpha2 || '',
        name_en: data.name_en || '',
        name_local: data.name_local || '',
        region: data.region || '',
        subregion: data.subregion || '',
        flag_url: data.flag_url || '',
      });
      setUpdatedAt(data.updated_at || data.profile?.updated_at || null);

      const toJsonStr = (v: unknown, fb = '{}') =>
        typeof v === 'string' ? v : v ? JSON.stringify(v, null, 2) : fb;

      const p = data.profile || {};
      setProfile({
        overview: p.overview || '',
        capital: p.capital || '',
        geography: p.geography || '',
        head_of_state: p.head_of_state || '',
        head_of_government: p.head_of_government || '',
        political_system: p.political_system || '',
        political_parties: p.political_parties || '',
        elections: p.elections || '',
        economy_gdp: toJsonStr(p.economy_gdp),
        military_expenditure: toJsonStr(p.military_expenditure),
        imports_exports: toJsonStr(p.imports_exports),
        international_relations: p.international_relations || '',
        sanctions: toJsonStr(p.sanctions),
        historical_developments: toJsonStr(p.historical_developments, '[]'),
        risk_outlook: toJsonStr(p.risk_outlook),
        demographics_society: toJsonStr(p.demographics_society),
        resources_environment: toJsonStr(p.resources_environment),
        energy_minerals: toJsonStr(p.energy_minerals),
        tech_cyber_space: toJsonStr(p.tech_cyber_space),
        human_rights_governance: toJsonStr(p.human_rights_governance),
        bilateral_relations_matrix: toJsonStr(p.bilateral_relations_matrix),
        infrastructure_connectivity: toJsonStr(p.infrastructure_connectivity),
        calendar_events: toJsonStr(p.calendar_events),
        alerts_watchlist: toJsonStr(p.alerts_watchlist),
        finance_investment: toJsonStr(p.finance_investment),
        legal_treaties: toJsonStr(p.legal_treaties),
        culture_soft_power: toJsonStr(p.culture_soft_power),
        disinformation_influence: toJsonStr(p.disinformation_influence),
        health_pandemic: toJsonStr(p.health_pandemic),
        sources_methodology: toJsonStr(p.sources_methodology),
      });
      setOrgs(Array.isArray(data.organizations) ? data.organizations : []);
      setEvents(Array.isArray(data.events) ? data.events : []);
      setSources(Array.isArray(data.sources) ? data.sources : []);

      if (relRes) {
        const relData = await relRes.json().catch(() => ({}));
        const list = Array.isArray(relData?.data)
          ? relData.data
          : Array.isArray(relData?.relationships)
            ? relData.relationships
            : Array.isArray(relData?.items)
              ? relData.items
              : [];
        setRelationships(list);
      }
    } catch {
      toast.error('Failed to load country data');
    } finally {
      setLoading(false);
    }
  }, [rawCode, isNew]);

  useEffect(() => {
    loadCountry();
  }, [loadCountry]);

  const parsedEconomy = useMemo(
    () => parseJson<Record<string, any>>(profile.economy_gdp, {}),
    [profile.economy_gdp]
  );
  const parsedMilitary = useMemo(
    () => parseJson<Record<string, any>>(profile.military_expenditure, {}),
    [profile.military_expenditure]
  );
  const parsedTrade = useMemo(
    () => parseJson<Record<string, any>>(profile.imports_exports, {}),
    [profile.imports_exports]
  );
  const parsedSanctions = useMemo(
    () => parseJson<Record<string, any>>(profile.sanctions, {}),
    [profile.sanctions]
  );
  const parsedRisk = useMemo(
    () => parseJson<Record<string, any>>(profile.risk_outlook, {}),
    [profile.risk_outlook]
  );
  const parsedDemographics = useMemo(
    () => parseJson<Record<string, any>>(profile.demographics_society, {}),
    [profile.demographics_society]
  );
  const parsedResources = useMemo(
    () => parseJson<Record<string, any>>(profile.resources_environment, {}),
    [profile.resources_environment]
  );
  const parsedEnergy = useMemo(
    () => parseJson<Record<string, any>>(profile.energy_minerals, {}),
    [profile.energy_minerals]
  );
  const parsedTech = useMemo(
    () => parseJson<Record<string, any>>(profile.tech_cyber_space, {}),
    [profile.tech_cyber_space]
  );
  const parsedHumanRights = useMemo(
    () => parseJson<Record<string, any>>(profile.human_rights_governance, {}),
    [profile.human_rights_governance]
  );
  const parsedBilateral = useMemo(
    () => parseJson<Record<string, any>>(profile.bilateral_relations_matrix, {}),
    [profile.bilateral_relations_matrix]
  );
  const parsedInfrastructure = useMemo(
    () => parseJson<Record<string, any>>(profile.infrastructure_connectivity, {}),
    [profile.infrastructure_connectivity]
  );
  const parsedCalendar = useMemo(
    () => parseJson<Record<string, any>>(profile.calendar_events, {}),
    [profile.calendar_events]
  );
  const parsedAlerts = useMemo(
    () => parseJson<Record<string, any>>(profile.alerts_watchlist, {}),
    [profile.alerts_watchlist]
  );
  const parsedHealth = useMemo(
    () => parseJson<Record<string, any>>(profile.health_pandemic, {}),
    [profile.health_pandemic]
  );
  const parsedSources = useMemo(
    () => parseJson<Record<string, any>>(profile.sources_methodology, {}),
    [profile.sources_methodology]
  );
  const parsedHistory = useMemo(() => {
    let val: unknown = parseJson<unknown>(profile.historical_developments, []);
    if (typeof val === 'string') {
      val = parseJson<unknown>(val, []);
    }
    return Array.isArray(val) ? val : [];
  }, [profile.historical_developments]);

  const [completenessData, setCompletenessData] = useState<{
    score: number;
    isComplete: boolean;
    fields: Array<{ field: string; label: string; group: string; filled: boolean }>;
  } | null>(null);

  const fetchCompleteness = useCallback(async () => {
    if (isNew || !rawCode) return;
    try {
      const res = await apiFetch(`${API_BASE}/api/completeness/country/${rawCode}`, {
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        setCompletenessData(json?.data ?? json);
      }
    } catch {
      // ignore
    }
  }, [isNew, rawCode]);

  const [countryNews, setCountryNews] = useState<Array<{ id: number; title: string; summary?: string; published_at?: string; url?: string; slug?: string }>>([]);
  const [securityEvents, setSecurityEvents] = useState<Array<{ event_type?: string; event_date?: string; description?: string }>>([]);
  const [loadingIntel, setLoadingIntel] = useState(false);

  useEffect(() => {
    fetchCompleteness();
  }, [fetchCompleteness]);

  useEffect(() => {
    if (isNew || !rawCode) return;
    let cancelled = false;
    setLoadingIntel(true);
    Promise.all([
      apiFetch(`${API_BASE}/api/countries/${encodeURIComponent(rawCode)}/news?limit=20`).then((r) => (r.ok ? r.json() : { news: [] })).catch(() => ({ news: [] })),
      apiFetch(`${API_BASE}/api/countries/${encodeURIComponent(rawCode)}/summary`).then((r) => (r.ok ? r.json() : { security: [] })).catch(() => ({ security: [] })),
    ])
      .then(([newsData, summaryData]) => {
        if (cancelled) return;
        setCountryNews(Array.isArray(newsData?.news) ? newsData.news : []);
        setSecurityEvents(Array.isArray(summaryData?.security) ? summaryData.security : []);
      })
      .finally(() => {
        if (!cancelled) setLoadingIntel(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isNew, rawCode]);

  const backendScore = completenessData?.score ?? 0;
  const isComplete = completenessData?.isComplete ?? false;
  const scoreMismatch = backendScore === 100 && !isComplete;
  const dynamicCompleteness = scoreMismatch ? 99 : backendScore;

  const breakdownFields = useMemo(
    () =>
      (completenessData?.fields ?? []).map((f) => ({
        key: f.field,
        label: f.label,
        group: f.group,
        filled: f.filled,
      })),
    [completenessData]
  );

  const missingFields = useMemo(
    () => breakdownFields.filter((f) => !f.filled).map((f) => f.label),
    [breakdownFields]
  );

  const updateJsonField = (key: string, patch: Record<string, any>) => {
    const current = parseJson<Record<string, any>>(profile[key], {});
    const next = { ...current, ...patch };
    setProfile((prev) => ({ ...prev, [key]: JSON.stringify(next, null, 2) }));
  };

  const getApiErrorMessage = (err: any, fallback: string) =>
    typeof err?.error === 'string'
      ? err.error
      : err?.error?.message || (typeof err?.message === 'string' ? err.message : fallback);

  async function handleSave() {
    setSaving(true);
    try {
      if (isNew) {
        const res = await apiFetch(`${API_BASE}/api/countries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(base),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(getApiErrorMessage(data, 'Failed to create country'));
        toast.success(`Created ${base.name_en || data.code}`);
        router.push(`/countries/${data.code}/edit`);
        return;
      }

      const baseRes = await apiFetch(`${API_BASE}/api/countries/${rawCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(base),
      });
      if (!baseRes.ok) {
        const err = await baseRes.json().catch(() => ({}));
        throw new Error(getApiErrorMessage(err, 'Failed to update country'));
      }

      const res = await apiFetch(`${API_BASE}/api/countries/${rawCode}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...profile,
          economy_gdp: parseJson(profile.economy_gdp, null),
          military_expenditure: parseJson(profile.military_expenditure, null),
          imports_exports: parseJson(profile.imports_exports, null),
          sanctions: parseJson(profile.sanctions, null),
          historical_developments: parseJson(profile.historical_developments, null),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(getApiErrorMessage(err, 'Failed to save profile'));
      }
      const saveData = await res.json().catch(() => ({}));
      if (typeof saveData.data_completeness === 'number') {
        setCompletenessData((prev) => ({
          score: saveData.data_completeness,
          isComplete: Boolean(saveData.isComplete),
          fields: prev?.fields ?? [],
        }));
      }
      await fetchCompleteness();

      const savedScore =
        typeof saveData.data_completeness === 'number'
          ? saveData.data_completeness
          : dynamicCompleteness;
      toast.success(`Saved ${base.name_en || rawCode} — Completeness: ${savedScore}%`);
      setMode('view');
      loadCountry();
    } catch (err: any) {
      const msg =
        typeof err?.error === 'string'
          ? err.error
          : err?.error?.message || (typeof err?.message === 'string' ? err.message : 'Failed to save country');
      toast.error(msg === '[object Object]' ? 'Failed to save country' : msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddOrg() {
    if (!newOrg.org_name.trim()) return;
    try {
      const res = await apiFetch(`${API_BASE}/api/countries/${rawCode}/organizations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          org_name: newOrg.org_name.trim(),
          member_since: newOrg.member_since ? Number(newOrg.member_since) : null,
        }),
      });
      if (!res.ok) throw new Error('Failed to add organization');
      const created = await res.json();
      setOrgs((prev) => [...prev, created]);
      setNewOrg({ org_name: '', member_since: '' });
      toast.success('Organization added');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to add organization');
    }
  }

  async function handleDeleteOrg(orgId: number) {
    try {
      await apiFetch(`${API_BASE}/api/countries/${rawCode}/organizations/${orgId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      setOrgs((prev) => prev.filter((o) => o.id !== orgId));
      toast.success('Organization removed');
    } catch {
      toast.error('Failed to remove organization');
    }
  }

  async function handleAddEvent() {
    if (!newEvent.event_title.trim() || !newEvent.year) return;
    try {
      const res = await apiFetch(`${API_BASE}/api/countries/${rawCode}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          year: Number(newEvent.year),
          event_title: newEvent.event_title.trim(),
          description: newEvent.description.trim(),
        }),
      });
      if (!res.ok) throw new Error('Failed to add event');
      const created = await res.json();
      setEvents((prev) => [...prev, created]);
      setNewEvent({ year: '', event_title: '', description: '' });
      toast.success('Event added');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to add event');
    }
  }

  async function handleDeleteEvent(eventId: number) {
    try {
      await apiFetch(`${API_BASE}/api/countries/${rawCode}/events/${eventId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      toast.success('Event removed');
    } catch {
      toast.error('Failed to remove event');
    }
  }

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <AdminSidebar />

        <main className="flex-1 overflow-y-auto bg-[#070b14]">
          {/* Sticky Header */}
          <div className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-md">
            <div className="flex w-full flex-wrap items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-full border-slate-700/80 bg-slate-900/80 px-3.5 text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
                  asChild
                >
                  <Link href="/countries">
                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                    Back
                  </Link>
                </Button>
                <Separator orientation="vertical" className="h-6 bg-slate-800" />
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {base.flag_url && (
                      <img
                        src={base.flag_url}
                        alt={base.name_en || rawCode}
                        className="h-5 w-7 rounded-md border border-slate-700 object-cover shadow-sm"
                      />
                    )}
                    <h1 className="text-xl font-bold tracking-tight text-white">
                      {isNew ? 'New Country' : base.name_en || rawCode}
                    </h1>
                    {!isNew && (
                      <Badge
                        variant="outline"
                        className="rounded-full border-teal-500/40 bg-teal-500/10 px-2.5 py-0.5 font-mono text-xs text-teal-300"
                      >
                        {base.code || rawCode}
                      </Badge>
                    )}
                    {base.region && (
                      <Badge
                        variant="outline"
                        className="rounded-full border-slate-700 bg-slate-800/60 px-2.5 py-0.5 text-xs text-slate-300"
                      >
                        {base.region}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Country profile &amp; structured geopolitical data
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!isNew && (
                  <div className="flex items-center rounded-full border border-slate-800 bg-slate-900/90 p-1">
                    <Button
                      type="button"
                      size="sm"
                      variant={mode === 'view' ? 'default' : 'ghost'}
                      className={
                        mode === 'view'
                          ? 'h-7 rounded-full bg-teal-600 px-3 text-xs text-white shadow-sm hover:bg-teal-500'
                          : 'h-7 rounded-full px-3 text-xs text-slate-400 hover:text-white'
                      }
                      onClick={() => setMode('view')}
                    >
                      <Eye className="mr-1.5 h-3.5 w-3.5" />
                      View
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={mode === 'edit' ? 'default' : 'ghost'}
                      className={
                        mode === 'edit'
                          ? 'h-7 rounded-full bg-teal-600 px-3 text-xs text-white shadow-sm hover:bg-teal-500'
                          : 'h-7 rounded-full px-3 text-xs text-slate-400 hover:text-white'
                      }
                      onClick={() => setMode('edit')}
                    >
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </div>
                )}

                {!isNew && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-full border-slate-700/80 bg-slate-900/80 px-3.5 text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
                    onClick={loadCountry}
                    disabled={loading}
                  >
                    <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                )}

                {!isNew && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-full border-slate-700/80 bg-slate-900/80 px-3.5 text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
                    asChild
                  >
                    <a
                      href={`${publicSiteOrigin()}/countries/${rawCode.toLowerCase()}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      Public Site
                    </a>
                  </Button>
                )}

                {(mode === 'edit' || isNew) && (
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={saving}
                    className="h-9 rounded-full bg-teal-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-teal-500"
                  >
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                    {saving ? 'Saving...' : isNew ? 'Create Country' : 'Save Changes'}
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="w-full space-y-6 px-6 py-6">
            {loading ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <Skeleton className="h-24 rounded-xl bg-slate-900" />
                  <Skeleton className="h-24 rounded-xl bg-slate-900" />
                  <Skeleton className="h-24 rounded-xl bg-slate-900" />
                </div>
                <Skeleton className="h-44 rounded-xl bg-slate-900" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Skeleton className="h-52 rounded-xl bg-slate-900" />
                  <Skeleton className="h-52 rounded-xl bg-slate-900" />
                </div>
              </div>
            ) : (
              <>
                {/* Top 3-Card Summary Strip */}
                {!isNew && (
                  <>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div className="flex items-center gap-3.5 rounded-xl border border-slate-800/80 bg-[#0b1120] p-4">
                        {base.flag_url ? (
                          <img
                            src={base.flag_url}
                            alt={base.name_en}
                            className="h-10 w-14 rounded-lg border border-slate-700 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-14 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-500">
                            <Globe className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-semibold text-white">
                              {base.name_en || rawCode}
                            </span>
                            <Badge
                              variant="outline"
                              className="border-slate-700 bg-slate-900 px-1.5 py-0 font-mono text-[10px] text-slate-300"
                            >
                              {base.code}
                              {base.code_alpha2 ? ` / ${base.code_alpha2}` : ''}
                            </Badge>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            {base.region || '—'}
                            {base.subregion ? ` · ${base.subregion}` : ''}
                            {base.name_local ? ` · ${base.name_local}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3.5 rounded-xl border border-slate-800/80 bg-[#0b1120] p-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                          <Landmark className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-semibold text-white">
                              {profile.capital || 'Capital not set'}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            {profile.political_system || 'Political system not set'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col justify-center rounded-xl border border-slate-800/80 bg-[#0b1120] p-4">
                        <div className="flex items-center justify-between text-xs">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="flex cursor-help items-center gap-1.5 font-medium text-slate-300">
                                <CheckCircle2
                                  className={`h-3.5 w-3.5 ${completenessColor(dynamicCompleteness) === 'green'
                                    ? 'text-emerald-400'
                                    : completenessColor(dynamicCompleteness) === 'amber'
                                      ? 'text-amber-400'
                                      : 'text-red-400'
                                    }`}
                                />
                                Completeness: {dynamicCompleteness}%
                              </span>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs border-slate-700 bg-slate-900 text-xs text-slate-200">
                              {missingFields.length === 0
                                ? 'All tracked fields are filled.'
                                : `Missing: ${missingFields.join(', ')}`}
                            </TooltipContent>
                          </Tooltip>
                          <span
                            className={`font-mono font-semibold ${completenessColor(dynamicCompleteness) === 'green'
                              ? 'text-emerald-400'
                              : completenessColor(dynamicCompleteness) === 'amber'
                                ? 'text-amber-400'
                                : 'text-red-400'
                              }`}
                          >
                            {dynamicCompleteness}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all ${completenessColor(dynamicCompleteness) === 'green'
                              ? 'bg-emerald-500'
                              : completenessColor(dynamicCompleteness) === 'amber'
                                ? 'bg-amber-500'
                                : 'bg-red-500'
                              }`}
                            style={{ width: `${dynamicCompleteness}%` }}
                          />
                        </div>
                        <p className="mt-2 text-[11px] text-slate-500">
                          {scoreMismatch ? (
                            <span className="text-amber-400">Score mismatch — refresh</span>
                          ) : updatedAt ? (
                            `Updated: ${new Date(updatedAt).toLocaleString()}`
                          ) : (
                            'Profile loaded'
                          )}
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {/* VIEW MODE */}
                {mode === 'view' && !isNew ? (
                  <div className="space-y-6">
                    {/* Country Overview */}
                    <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                        <FileText className="h-4 w-4 text-teal-400" />
                        Country Overview
                      </div>
                      {profile.overview ? (
                        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">
                          {profile.overview}
                        </p>
                      ) : (
                        <p className="text-sm text-slate-500">No overview recorded yet.</p>
                      )}
                    </section>

                    {/* 2-Column Structured Cards */}
                    <div className="columns-1 gap-4 space-y-4 lg:columns-2">
                      {/* Leadership & Politics */}
                      <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                          <Building2 className="h-4 w-4 text-teal-400" />
                          Leadership &amp; Politics
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-xs text-slate-500">Head of State</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {profile.head_of_state || '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Head of Government</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {profile.head_of_government || '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Political System</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {profile.political_system || '—'}
                            </p>
                          </div>
                          <div className="sm:col-span-2">
                            <p className="text-xs text-slate-500">Elections</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {profile.elections || '—'}
                            </p>
                          </div>
                        </div>
                        {profile.political_parties && (
                          <div className="mt-4 border-t border-slate-800/80 pt-3">
                            <p className="text-xs text-slate-500">Political Parties</p>
                            <p className="mt-1 text-sm text-slate-300">
                              {profile.political_parties}
                            </p>
                          </div>
                        )}
                      </section>

                      {/* Economy & GDP */}
                      <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                          <TrendingUp className="h-4 w-4 text-teal-400" />
                          Economy &amp; GDP
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                          <div>
                            <p className="text-xs text-slate-500">GDP (Nominal)</p>
                            <p className="mt-0.5 font-medium text-teal-300">
                              {formatUsd(parsedEconomy.gdp_nominal_usd ?? parsedEconomy.gdp_usd)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">GDP Per Capita</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {formatUsd(parsedEconomy.gdp_per_capita_usd)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">GDP Growth</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {parsedEconomy.gdp_growth_pct !== undefined
                                ? `${parsedEconomy.gdp_growth_pct}%`
                                : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Currency</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {parsedEconomy.currency || '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Inflation</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {parsedEconomy.inflation_pct !== undefined
                                ? `${parsedEconomy.inflation_pct}%`
                                : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Unemployment</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {parsedEconomy.unemployment_pct !== undefined
                                ? `${parsedEconomy.unemployment_pct}%`
                                : '—'}
                            </p>
                          </div>
                        </div>
                      </section>

                      {/* Defence & Military */}
                      <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                          <Shield className="h-4 w-4 text-teal-400" />
                          Defence &amp; Military
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-xs text-slate-500">Military Budget</p>
                            <p className="mt-0.5 font-medium text-teal-300">
                              {formatUsd(
                                parsedMilitary.budget_usd ?? parsedMilitary.expenditure_usd
                              )}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">% of GDP</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {parsedMilitary.pct_of_gdp !== undefined
                                ? `${parsedMilitary.pct_of_gdp}%`
                                : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Active Personnel</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {formatNumber(parsedMilitary.active_personnel)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Reserve Personnel</p>
                            <p className="mt-0.5 font-medium text-slate-100">
                              {formatNumber(parsedMilitary.reserve_personnel)}
                            </p>
                          </div>
                        </div>
                      </section>

                      {/* Trade Relations */}
                      <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                          <ArrowLeftRight className="h-4 w-4 text-teal-400" />
                          Trade (Imports &amp; Exports)
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-xs text-slate-500">Total Exports</p>
                            <p className="mt-0.5 font-medium text-teal-300">
                              {formatUsd(parsedTrade.exports_usd)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Total Imports</p>
                            <p className="mt-0.5 font-medium text-teal-300">
                              {formatUsd(parsedTrade.imports_usd)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Top Export Partners</p>
                            <p className="mt-0.5 text-slate-200">
                              {formatList(parsedTrade.top_export_partners)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Top Import Partners</p>
                            <p className="mt-0.5 text-slate-200">
                              {formatList(parsedTrade.top_import_partners)}
                            </p>
                          </div>
                        </div>
                      </section>

                      {/* Diplomacy & Geography */}
                      <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                          <Globe className="h-4 w-4 text-teal-400" />
                          Diplomacy &amp; Geography
                        </div>
                        <div className="space-y-3 text-sm">
                          <div>
                            <p className="text-xs text-slate-500">International Relations</p>
                            <p className="mt-1 whitespace-pre-line text-slate-200">
                              {profile.international_relations || '—'}
                            </p>
                          </div>
                          {profile.geography && (
                            <div className="border-t border-slate-800/80 pt-3">
                              <p className="text-xs text-slate-500">Geography</p>
                              <p className="mt-1 text-slate-300">{profile.geography}</p>
                            </div>
                          )}
                        </div>
                      </section>

                      {/* Sanctions */}
                      <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                            <AlertTriangle className="h-4 w-4 text-amber-400" />
                            Sanctions
                          </div>
                          <Badge
                            variant="outline"
                            className={
                              parsedSanctions.under_sanctions
                                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            }
                          >
                            {parsedSanctions.under_sanctions ? 'Active Sanctions' : 'None'}
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div>
                            <p className="text-xs text-slate-500">Imposed By</p>
                            <p className="mt-0.5 text-slate-200">
                              {formatList(parsedSanctions.imposed_by)}
                            </p>
                          </div>
                          {parsedSanctions.summary && (
                            <div>
                              <p className="text-xs text-slate-500">Summary</p>
                              <p className="mt-0.5 text-slate-300">{parsedSanctions.summary}</p>
                            </div>
                          )}
                        </div>
                      </section>
                    </div>

                    {/* Organizations & Bilateral Relationships (2-Column Grid) */}
                    <div className="columns-1 gap-4 space-y-4 lg:columns-2">
                      {/* Organizations */}
                      <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                            <Handshake className="h-4 w-4 text-teal-400" />
                            International Organizations ({orgs.length})
                          </div>
                        </div>
                        {orgs.length === 0 ? (
                          <p className="text-sm text-slate-500">No organizations recorded.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {orgs.map((o) => (
                              <Badge
                                key={o.id || o.org_name}
                                variant="outline"
                                className="rounded-full border-slate-700 bg-slate-900/80 px-3 py-1 text-xs text-slate-200"
                              >
                                {o.org_name}
                                {o.member_since ? ` (since ${o.member_since})` : ''}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </section>

                      {/* Bilateral Relationships */}
                      <section className="break-inside-avoid rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                          <Globe className="h-4 w-4 text-teal-400" />
                          Bilateral Relationships ({relationships.length})
                        </div>
                        {relationships.length === 0 ? (
                          <p className="text-sm text-slate-500">No relationships found.</p>
                        ) : (
                          <div className="max-h-64 overflow-y-auto pr-1">
                            <Table>
                              <TableHeader>
                                <TableRow className="border-slate-800 hover:bg-transparent">
                                  <TableHead className="text-slate-400">Pair</TableHead>
                                  <TableHead className="text-slate-400">Status</TableHead>
                                  <TableHead className="text-right text-slate-400">Action</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {relationships.map((rel) => {
                                  const a = rel.country_a_code || rel.country_a;
                                  const b = rel.country_b_code || rel.country_b;
                                  const pair = `${a}-${b}`;
                                  const st = String(rel.status || 'neutral').toLowerCase();
                                  return (
                                    <TableRow key={pair} className="border-slate-800/70">
                                      <TableCell className="font-mono text-xs text-slate-200">
                                        {pair}
                                      </TableCell>
                                      <TableCell>
                                        <Badge
                                          variant="outline"
                                          className={`rounded-full text-xs capitalize ${STATUS_BADGE_STYLES[st] || STATUS_BADGE_STYLES.neutral
                                            }`}
                                        >
                                          {st.replace(/_/g, ' ')}
                                        </Badge>
                                      </TableCell>
                                      <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" asChild>
                                          <Link href={`/relationships/${pair}/edit`}>
                                            Open <ExternalLink className="ml-1 h-3 w-3" />
                                          </Link>
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          </div>
                        )}
                      </section>
                    </div>

                    {/* Historical Developments & Events (2-Column Card Grid) */}
                    <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
                      <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                        <History className="h-4 w-4 text-teal-400" />
                        Historical Developments &amp; Key Events
                      </div>
                      {parsedHistory.length === 0 && events.length === 0 ? (
                        <p className="text-sm text-slate-500">No historical events recorded.</p>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {[...parsedHistory, ...events].map((item, idx) => {
                            if (typeof item === 'string') {
                              return (
                                <div
                                  key={idx}
                                  className="rounded-lg border border-slate-800/70 bg-slate-950/60 p-3 text-sm text-slate-200"
                                >
                                  {item}
                                </div>
                              );
                            }
                            const yearLabel = item?.year || item?.date || item?.period || '—';
                            const titleLabel =
                              item?.event_title ||
                              item?.title ||
                              item?.event ||
                              item?.name ||
                              item?.summary ||
                              'Event';
                            const descLabel =
                              item?.description ||
                              item?.details ||
                              (item?.title && item?.summary ? item.summary : null);
                            return (
                              <div
                                key={item?.id || idx}
                                className="flex gap-3 rounded-lg border border-slate-800/70 bg-slate-950/60 p-3"
                              >
                                <Badge
                                  variant="outline"
                                  className="h-fit shrink-0 border-teal-500/30 bg-teal-500/10 font-mono text-xs text-teal-300"
                                >
                                  {yearLabel}
                                </Badge>
                                <div>
                                  <p className="text-sm font-medium text-slate-100">
                                    {titleLabel}
                                  </p>
                                  {descLabel && (
                                    <p className="mt-0.5 text-xs text-slate-400">
                                      {descLabel}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>
                    {/* Extended Intelligence & Dossier Sections */}
                    <div className="columns-1 gap-4 space-y-4 lg:columns-2">
                      {[
                        { key: 'demographics_society', title: 'Demographics & Society' },
                        { key: 'resources_environment', title: 'Resources & Environment' },
                        { key: 'energy_minerals', title: 'Energy & Critical Minerals' },
                        { key: 'tech_cyber_space', title: 'Technology, Cyber & Space' },
                        { key: 'human_rights_governance', title: 'Human Rights & Governance' },
                        { key: 'infrastructure_connectivity', title: 'Infrastructure & Connectivity' },
                        { key: 'risk_outlook', title: 'Risk & Strategic Outlook' },
                        { key: 'finance_investment', title: 'Finance & Investment' },
                        { key: 'legal_treaties', title: 'Treaties & International Law' },
                        { key: 'culture_soft_power', title: 'Culture & Soft Power' },
                        { key: 'disinformation_influence', title: 'Disinformation & Influence' },
                        { key: 'health_pandemic', title: 'Health & Pandemic Preparedness' },
                        { key: 'sources_methodology', title: 'Sources & Methodology' },
                      ].map(({ key, title }) => {
                        const raw = (profile as Record<string, unknown>)[key];
                        const parsed = parseJson<Record<string, unknown>>(raw as string, {});
                        const entries = Object.entries(parsed).filter(
                          ([, v]) => v !== null && v !== undefined && v !== ''
                        );
                        const formatValue = (val: unknown): string => {
                          if (Array.isArray(val)) {
                            return val
                              .map((item) =>
                                item && typeof item === 'object'
                                  ? Object.values(item as Record<string, unknown>)
                                    .filter(Boolean)
                                    .join(' — ')
                                  : String(item)
                              )
                              .join(' • ');
                          }
                          if (val && typeof val === 'object') {
                            return Object.entries(val as Record<string, unknown>)
                              .filter(([, fv]) => fv !== null && fv !== undefined && fv !== '')
                              .map(([fk, fv]) => `${fk.replace(/_/g, ' ')}: ${String(fv)}`)
                              .join(' · ');
                          }
                          return String(val);
                        };
                        return (
                          <section key={key} className="break-inside-avoid rounded-xl border border-slate-800/80 bg-[#0b1120] p-4">
                            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-slate-800/60 pb-2">
                              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-400">
                                <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                                {title}
                              </h3>
                              {entries.length > 0 && (
                                <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                                  {entries.length}
                                </span>
                              )}
                            </div>
                            {entries.length === 0 ? (
                              <p className="text-xs text-slate-500">Not recorded yet.</p>
                            ) : (
                              <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
                                {entries.map(([k, v]) => {
                                  const display = formatValue(v);
                                  const isWide = display.length > 70 || Array.isArray(v) || (v !== null && typeof v === 'object');
                                  return (
                                    <div
                                      key={k}
                                      className={`border-b border-slate-800/40 pb-1.5 last:border-b-0 ${isWide ? 'sm:col-span-2' : ''
                                        }`}
                                    >
                                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                        {k.replace(/_/g, ' ')}
                                      </dt>
                                      <dd className="mt-0.5 break-words leading-snug text-slate-100">
                                        {display}
                                      </dd>
                                    </div>
                                  );
                                })}
                              </dl>
                            )}
                          </section>
                        );
                      })}
                    </div>
                    {Object.keys(sectionEntries).length > 0 && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-teal-500/30 bg-teal-500/10 text-teal-400">
                              <Layers className="h-4 w-4" />
                            </span>
                            <div>
                              <h3 className="text-sm font-semibold tracking-tight text-slate-100">
                                Section Intelligence Dossier (Groups A–G)
                              </h3>
                              <p className="text-[11px] text-slate-400">
                                Structured domain briefs, analysis, metrics, sources, actors, links &amp; governance
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full border border-slate-700/80 bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                            {Object.keys(sectionEntries).length} domains
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-5">
                          {Object.entries(sectionEntries).map(([secKey, list]) =>
                            (list || []).map((entry: any) => {
                              const p = entry?.payload || {};
                              const formatVal = (v: any): string => {
                                if (v === null || v === undefined || v === '') return '';
                                if (Array.isArray(v)) {
                                  return v
                                    .map((it) =>
                                      it && typeof it === 'object'
                                        ? Object.entries(it)
                                          .filter(([, fv]) => fv !== null && fv !== undefined && fv !== '')
                                          .map(([fk, fv]) => `${fk}: ${String(fv)}`)
                                          .join(' · ')
                                        : String(it)
                                    )
                                    .filter(Boolean)
                                    .join(' • ');
                                }
                                if (typeof v === 'object') {
                                  return Object.entries(v)
                                    .filter(([, fv]) => fv !== null && fv !== undefined && fv !== '')
                                    .map(([fk, fv]) => `${fk}: ${String(fv)}`)
                                    .join(' · ');
                                }
                                return String(v);
                              };

                              const dossierGroups: Array<{
                                id: string;
                                title: string;
                                keys: string[];
                                icon: any;
                                accent: string;
                              }> = [
                                {
                                  id: 'A',
                                  title: 'Group A · Identity',
                                  keys: ['headline', 'summary', 'body', 'why_it_matters', 'impact'],
                                  icon: Fingerprint,
                                  accent: 'text-teal-400 border-teal-500/20 bg-teal-500/5',
                                },
                                {
                                  id: 'B',
                                  title: 'Group B · Analysis',
                                  keys: ['trend', 'outlook', 'caveats', 'methodology'],
                                  icon: TrendingUp,
                                  accent: 'text-sky-400 border-sky-500/20 bg-sky-500/5',
                                },
                                {
                                  id: 'C',
                                  title: 'Group C · Metrics',
                                  keys: ['key_numbers', 'as_of'],
                                  icon: BarChart3,
                                  accent: 'text-violet-400 border-violet-500/20 bg-violet-500/5',
                                },
                                {
                                  id: 'D',
                                  title: 'Group D · Source',
                                  keys: ['source_type', 'confidence_rationale', 'contradicting_sources'],
                                  icon: Database,
                                  accent: 'text-amber-400 border-amber-500/20 bg-amber-500/5',
                                },
                                {
                                  id: 'E',
                                  title: 'Group E · Actors',
                                  keys: ['actors', 'geographic_scope'],
                                  icon: Users,
                                  accent: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
                                },
                                {
                                  id: 'F',
                                  title: 'Group F · Links',
                                  keys: ['related_sections', 'related_countries', 'tags'],
                                  icon: Link2,
                                  accent: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5',
                                },
                                {
                                  id: 'G',
                                  title: 'Group G · Governance',
                                  keys: ['analyst', 'classification', 'severity_rationale', 'review_cycle'],
                                  icon: Scale,
                                  accent: 'text-rose-400 border-rose-500/20 bg-rose-500/5',
                                },
                              ];

                              const groupedKeySet = new Set(dossierGroups.flatMap((g) => g.keys));
                              const extraKeys = Object.keys(p).filter(
                                (k) =>
                                  !groupedKeySet.has(k) &&
                                  p[k] !== null &&
                                  p[k] !== undefined &&
                                  p[k] !== ''
                              );

                              const trendText = formatVal(p.trend).toLowerCase();
                              const isImproving = trendText.includes('improv') || trendText.includes('up') || trendText.includes('positive');
                              const isDeclining = trendText.includes('declin') || trendText.includes('worsen') || trendText.includes('down') || trendText.includes('negative');

                              return (
                                <section
                                  key={`${secKey}-${entry.id}`}
                                  className="rounded-2xl border border-slate-800/80 bg-[#0b1120] p-4 shadow-sm sm:p-5"
                                >
                                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/70 pb-3">
                                    <div className="space-y-0.5">
                                      <h4 className="flex items-center gap-2 text-sm font-semibold capitalize tracking-tight text-slate-100">
                                        <span className="h-2 w-2 rounded-full bg-teal-400" />
                                        {secKey.replace(/_/g, ' ')}
                                      </h4>
                                      {p.headline && (
                                        <p className="text-xs text-slate-400">{String(p.headline)}</p>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {entry.confidence && (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                                          <CheckCircle2 className="h-3 w-3" />
                                          {entry.confidence}
                                        </span>
                                      )}
                                      {entry.status && (
                                        <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                                          {entry.status}
                                        </span>
                                      )}
                                      {entry.last_verified && (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-400">
                                          <Calendar className="h-3 w-3" />
                                          {entry.last_verified}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                                    {dossierGroups.map((grp) => {
                                      const GroupIcon = grp.icon;
                                      const items = grp.keys
                                        .map((k) => ({ k, txt: formatVal(p[k]), raw: p[k] }))
                                        .filter((it) => it.txt.length > 0);
                                      if (items.length === 0) return null;

                                      return (
                                        <div
                                          key={grp.title}
                                          className={`flex flex-col rounded-xl border border-slate-800/60 bg-slate-950/60 p-3 ${
                                            grp.id === 'A' ? 'md:col-span-2 xl:col-span-1' : ''
                                          }`}
                                        >
                                          <div className="mb-2.5 flex items-center gap-1.5 border-b border-slate-800/50 pb-1.5">
                                            <span className={`flex h-5 w-5 items-center justify-center rounded border ${grp.accent}`}>
                                              <GroupIcon className="h-3 w-3" />
                                            </span>
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-200">
                                              {grp.title}
                                            </span>
                                          </div>

                                          <dl className="space-y-2 text-xs">
                                            {items.map(({ k, txt, raw }) => {
                                              if (k === 'trend') {
                                                return (
                                                  <div key={k} className="space-y-1">
                                                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                      Trend
                                                    </dt>
                                                    <dd>
                                                      <span
                                                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium ${
                                                          isImproving
                                                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                                            : isDeclining
                                                              ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                                                              : 'border-sky-500/30 bg-sky-500/10 text-sky-300'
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
                                                  <div key={k} className="space-y-1">
                                                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                      Actors
                                                    </dt>
                                                    <dd className="flex flex-wrap gap-1.5">
                                                      {raw.map((actor: any, idx: number) => (
                                                        <span
                                                          key={idx}
                                                          className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200"
                                                        >
                                                          {typeof actor === 'string'
                                                            ? actor
                                                            : actor?.name || JSON.stringify(actor)}
                                                        </span>
                                                      ))}
                                                    </dd>
                                                  </div>
                                                );
                                              }

                                              if (k === 'key_numbers' && Array.isArray(raw)) {
                                                return (
                                                  <div key={k} className="space-y-1">
                                                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                      Key Numbers
                                                    </dt>
                                                    <dd className="grid grid-cols-1 gap-1.5">
                                                      {raw.map((kn: any, idx: number) => {
                                                        if (kn && typeof kn === 'object') {
                                                          const label = kn.label || kn.name || kn.metric || 'Metric';
                                                          const value = kn.value ?? kn.score ?? '';
                                                          const suffix = [kn.unit, kn.year ? `(${kn.year})` : '']
                                                            .filter(Boolean)
                                                            .join(' ');
                                                          return (
                                                            <div
                                                              key={idx}
                                                              className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-900/70 px-2.5 py-1.5"
                                                            >
                                                              <span className="truncate text-[11px] text-slate-300">
                                                                {String(label)}
                                                              </span>
                                                              <span className="shrink-0 font-semibold text-teal-300">
                                                                {String(value)} {suffix}
                                                              </span>
                                                            </div>
                                                          );
                                                        }
                                                        return (
                                                          <div
                                                            key={idx}
                                                            className="rounded-md border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-200"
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
                                                (k === 'tags' || k === 'related_sections' || k === 'related_countries') &&
                                                Array.isArray(raw)
                                              ) {
                                                return (
                                                  <div key={k} className="space-y-1">
                                                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                      {k.replace(/_/g, ' ')}
                                                    </dt>
                                                    <dd className="flex flex-wrap gap-1.5">
                                                      {raw.map((item: any, idx: number) => (
                                                        <span
                                                          key={idx}
                                                          className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-300"
                                                        >
                                                          {typeof item === 'string'
                                                            ? item
                                                            : item?.name || item?.code || JSON.stringify(item)}
                                                        </span>
                                                      ))}
                                                    </dd>
                                                  </div>
                                                );
                                              }

                                              return (
                                                <div
                                                  key={k}
                                                  className="border-b border-slate-800/40 pb-1.5 last:border-b-0 last:pb-0"
                                                >
                                                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                    {k.replace(/_/g, ' ')}
                                                  </dt>
                                                  <dd className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed text-slate-200">
                                                    {txt}
                                                  </dd>
                                                </div>
                                              );
                                            })}
                                          </dl>
                                        </div>
                                      );
                                    })}

                                    {extraKeys.length > 0 && (
                                      <div className="flex flex-col rounded-xl border border-slate-800/60 bg-slate-950/60 p-3">
                                        <div className="mb-2.5 flex items-center gap-1.5 border-b border-slate-800/50 pb-1.5">
                                          <span className="flex h-5 w-5 items-center justify-center rounded border border-slate-700 bg-slate-900 text-slate-400">
                                            <Sparkles className="h-3 w-3" />
                                          </span>
                                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                                            Additional Fields
                                          </span>
                                        </div>
                                        <dl className="space-y-2 text-xs">
                                          {extraKeys.map((k) => {
                                            const txt = formatVal(p[k]);
                                            return (
                                              <div
                                                key={k}
                                                className="border-b border-slate-800/40 pb-1.5 last:border-b-0 last:pb-0"
                                              >
                                                <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                  {k.replace(/_/g, ' ')}
                                                </dt>
                                                <dd className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed text-slate-200">
                                                  {txt}
                                                </dd>
                                              </div>
                                            );
                                          })}
                                        </dl>
                                      </div>
                                    )}
                                  </div>
                                </section>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* EDIT MODE */
                  <Tabs defaultValue="overview" className="w-full flex-col space-y-5">
                    <TabsList className="inline-flex h-auto w-fit flex-wrap items-center gap-1 rounded-full border border-slate-800 bg-slate-900/90 p-1">
                      <TabsTrigger
                        value="overview"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Identity &amp; Overview
                      </TabsTrigger>
                      <TabsTrigger
                        value="politics"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Leadership &amp; Politics
                      </TabsTrigger>
                      <TabsTrigger
                        value="economy"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Economy &amp; Trade
                      </TabsTrigger>
                      <TabsTrigger
                        value="defence"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Defence &amp; Sanctions
                      </TabsTrigger>
                      <TabsTrigger
                        value="diplomacy"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Diplomacy &amp; History
                      </TabsTrigger>
                      {!isNew && (
                        <TabsTrigger
                          value="orgs"
                          className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                        >
                          Organizations &amp; Events
                        </TabsTrigger>
                      )}
                      {!isNew && (
                        <TabsTrigger
                          value="news_security"
                          className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                        >
                          News &amp; Security
                        </TabsTrigger>
                      )}
                      <TabsTrigger
                        value="risk_outlook"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Risk &amp; Outlook
                      </TabsTrigger>
                      <TabsTrigger
                        value="infrastructure"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Infrastructure
                      </TabsTrigger>
                      <TabsTrigger
                        value="health_pandemic"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Health &amp; Pandemic
                      </TabsTrigger>
                      <TabsTrigger
                        value="sources_methodology"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Sources
                      </TabsTrigger>
                      <TabsTrigger
                        value="demographics"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Demographics &amp; Society
                      </TabsTrigger>
                      <TabsTrigger
                        value="resources_env"
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-colors data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        Resources &amp; Environment
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="demographics" className="space-y-4">
                      {!isNew && <SectionEditor sectionKey="demographics" countryCode={rawCode} />}
                    </TabsContent>

                    <TabsContent value="resources_env" className="space-y-4">
                      {!isNew && <SectionEditor sectionKey="geography" countryCode={rawCode} />}
                    </TabsContent>

                    {/* Identity & Overview */}
                    <TabsContent value="overview" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      <div className="rounded-2xl border border-slate-800/80 bg-gradient-to-b from-slate-900/90 to-[#0b1120] p-6 shadow-lg space-y-4 lg:col-span-12">
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                            <Globe className="h-4 w-4 text-teal-400" />
                            Base Country Identity
                          </h3>
                          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                            ISO &amp; Regional Metadata
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">ISO Alpha-3 Code</Label>
                            <Input
                              value={base.code}
                              disabled={!isNew}
                              onChange={(e) =>
                                setBase({ ...base, code: e.target.value.toUpperCase() })
                              }
                              placeholder="USA"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">ISO Alpha-2 Code</Label>
                            <Input
                              value={base.code_alpha2}
                              onChange={(e) =>
                                setBase({ ...base, code_alpha2: e.target.value.toUpperCase() })
                              }
                              placeholder="US"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">English Name</Label>
                            <Input
                              value={base.name_en}
                              onChange={(e) => setBase({ ...base, name_en: e.target.value })}
                              placeholder="United States"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Local Name</Label>
                            <Input
                              value={base.name_local}
                              onChange={(e) => setBase({ ...base, name_local: e.target.value })}
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Region</Label>
                            <Input
                              value={base.region}
                              onChange={(e) => setBase({ ...base, region: e.target.value })}
                              placeholder="Americas"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Subregion</Label>
                            <Input
                              value={base.subregion}
                              onChange={(e) => setBase({ ...base, subregion: e.target.value })}
                              placeholder="Northern America"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-400">Flag URL</Label>
                          <Input
                            value={base.flag_url}
                            onChange={(e) => setBase({ ...base, flag_url: e.target.value })}
                            placeholder="https://flagcdn.com/w320/us.png"
                            className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                          />
                        </div>
                      </div>

                      {!isNew && (
                        <div className="rounded-2xl border border-slate-800/80 bg-[#0b1120] p-6 space-y-4 lg:col-span-12">
                          <h3 className="text-sm font-semibold text-white">Overview &amp; Geography</h3>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Capital</Label>
                            <Input
                              value={profile.capital}
                              onChange={(e) =>
                                setProfile({ ...profile, capital: e.target.value })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Overview</Label>
                            <Textarea
                              rows={5}
                              value={profile.overview}
                              onChange={(e) =>
                                setProfile({ ...profile, overview: e.target.value })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Geography</Label>
                            <Textarea
                              rows={3}
                              value={profile.geography}
                              onChange={(e) =>
                                setProfile({ ...profile, geography: e.target.value })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>

                          <Separator className="bg-slate-800" />




                          {/* Demographics & Society */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                              Demographics &amp; Society
                            </h4>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                              <div className="space-y-1.5">
                                <Label className="text-xs text-slate-400">Population</Label>
                                <Input
                                  value={parsedDemographics.population ?? ''}
                                  onChange={(e) => updateJsonField('demographics_society', { population: e.target.value })}
                                  placeholder="e.g. 1.44 billion"
                                  className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs text-slate-400">Urbanization (%)</Label>
                                <Input
                                  value={parsedDemographics.urbanization_pct ?? ''}
                                  onChange={(e) => updateJsonField('demographics_society', { urbanization_pct: e.target.value })}
                                  placeholder="e.g. 36.4%"
                                  className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs text-slate-400">Median Age</Label>
                                <Input
                                  value={parsedDemographics.median_age ?? ''}
                                  onChange={(e) => updateJsonField('demographics_society', { median_age: e.target.value })}
                                  placeholder="e.g. 28.4 years"
                                  className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                                />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs text-slate-400">Society, Languages &amp; Social Trends</Label>
                              <Textarea
                                rows={2}
                                value={parsedDemographics.summary ?? ''}
                                onChange={(e) => updateJsonField('demographics_society', { summary: e.target.value })}
                                placeholder="Key demographic trends, languages, labor force, education..."
                                className="rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                              />
                            </div>
                          </div>

                          <Separator className="bg-slate-800" />

                          {/* Geography, Resources & Environment */}
                          {!isNew && (
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                            </div>
                          )}

                          {/* Resources & Environment */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                              Resources &amp; Environment
                            </h4>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div className="space-y-1.5">
                                <Label className="text-xs text-slate-400">Natural Resources</Label>
                                <Input
                                  value={parsedResources.natural_resources ?? ''}
                                  onChange={(e) => updateJsonField('resources_environment', { natural_resources: e.target.value })}
                                  placeholder="e.g. Coal, iron ore, arable land, bauxite..."
                                  className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs text-slate-400">Climate &amp; Environmental Risks</Label>
                                <Input
                                  value={parsedResources.climate_risks ?? ''}
                                  onChange={(e) => updateJsonField('resources_environment', { climate_risks: e.target.value })}
                                  placeholder="e.g. Monsoons, heatwaves, water stress..."
                                  className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </TabsContent>

                    {/* Leadership & Politics */}
                    <TabsContent value="politics" className="space-y-5">
                      {!isNew && <SectionEditor sectionKey="governance_rights" countryCode={rawCode} />}
                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Leadership &amp; Governance</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Head of State</Label>
                            <Input
                              value={profile.head_of_state}
                              onChange={(e) =>
                                setProfile({ ...profile, head_of_state: e.target.value })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Head of Government</Label>
                            <Input
                              value={profile.head_of_government}
                              onChange={(e) =>
                                setProfile({ ...profile, head_of_government: e.target.value })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Political System</Label>
                            <Input
                              value={profile.political_system}
                              onChange={(e) =>
                                setProfile({ ...profile, political_system: e.target.value })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Elections</Label>
                            <Input
                              value={profile.elections}
                              onChange={(e) =>
                                setProfile({ ...profile, elections: e.target.value })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-400">Political Parties</Label>
                          <Textarea
                            rows={3}
                            value={profile.political_parties}
                            onChange={(e) =>
                              setProfile({ ...profile, political_parties: e.target.value })
                            }
                            className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                          />
                        </div>
                      </div>

                      {/* Human Rights & Governance */}
                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Human Rights &amp; Governance</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Press Freedom / RSF</Label>
                            <Input
                              value={parsedHumanRights.press_freedom ?? ''}
                              onChange={(e) => updateJsonField('human_rights_governance', { press_freedom: e.target.value })}
                              placeholder="e.g. Rank / Score"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Corruption Perceptions (CPI)</Label>
                            <Input
                              value={parsedHumanRights.cpi_score ?? ''}
                              onChange={(e) => updateJsonField('human_rights_governance', { cpi_score: e.target.value })}
                              placeholder="e.g. 39/100"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Rule of Law &amp; Civic Space</Label>
                            <Input
                              value={parsedHumanRights.rule_of_law ?? ''}
                              onChange={(e) => updateJsonField('human_rights_governance', { rule_of_law: e.target.value })}
                              placeholder="e.g. Independent judiciary / Electoral integrity"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-400">Governance &amp; Human Rights Summary</Label>
                          <Textarea
                            rows={2}
                            value={parsedHumanRights.summary ?? ''}
                            onChange={(e) => updateJsonField('human_rights_governance', { summary: e.target.value })}
                            placeholder="Key governance reforms, civil liberties, institutional checks..."
                            className="rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                          />
                        </div>
                      </div>
                    </TabsContent>

                    {/* Economy & Trade */}
                    <TabsContent value="economy" className="space-y-5">
                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Economy &amp; GDP</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs text-slate-400">GDP Nominal (USD)</Label>
                              <span className="font-mono text-[11px] text-teal-400">
                                {formatUsd(parsedEconomy.gdp_nominal_usd ?? parsedEconomy.gdp_usd)}
                              </span>
                            </div>
                            <Input
                              type="number"
                              value={parsedEconomy.gdp_nominal_usd ?? parsedEconomy.gdp_usd ?? ''}
                              onChange={(e) =>
                                updateJsonField('economy_gdp', {
                                  gdp_nominal_usd: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs text-slate-400">GDP Per Capita (USD)</Label>
                              <span className="font-mono text-[11px] text-teal-400">
                                {formatUsd(parsedEconomy.gdp_per_capita_usd)}
                              </span>
                            </div>
                            <Input
                              type="number"
                              value={parsedEconomy.gdp_per_capita_usd ?? ''}
                              onChange={(e) =>
                                updateJsonField('economy_gdp', {
                                  gdp_per_capita_usd: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">GDP Growth (%)</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={parsedEconomy.gdp_growth_pct ?? ''}
                              onChange={(e) =>
                                updateJsonField('economy_gdp', {
                                  gdp_growth_pct: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Currency</Label>
                            <Input
                              value={parsedEconomy.currency ?? ''}
                              onChange={(e) =>
                                updateJsonField('economy_gdp', { currency: e.target.value })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Inflation (%)</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={parsedEconomy.inflation_pct ?? ''}
                              onChange={(e) =>
                                updateJsonField('economy_gdp', {
                                  inflation_pct: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Unemployment (%)</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={parsedEconomy.unemployment_pct ?? ''}
                              onChange={(e) =>
                                updateJsonField('economy_gdp', {
                                  unemployment_pct: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Trade (Imports &amp; Exports)</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs text-slate-400">Total Exports (USD)</Label>
                              <span className="font-mono text-[11px] text-teal-400">
                                {formatUsd(parsedTrade.exports_usd)}
                              </span>
                            </div>
                            <Input
                              type="number"
                              value={parsedTrade.exports_usd ?? ''}
                              onChange={(e) =>
                                updateJsonField('imports_exports', {
                                  exports_usd: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs text-slate-400">Total Imports (USD)</Label>
                              <span className="font-mono text-[11px] text-teal-400">
                                {formatUsd(parsedTrade.imports_usd)}
                              </span>
                            </div>
                            <Input
                              type="number"
                              value={parsedTrade.imports_usd ?? ''}
                              onChange={(e) =>
                                updateJsonField('imports_exports', {
                                  imports_usd: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">
                              Top Export Partners (comma-separated)
                            </Label>
                            <Input
                              value={
                                Array.isArray(parsedTrade.top_export_partners)
                                  ? parsedTrade.top_export_partners.join(', ')
                                  : parsedTrade.top_export_partners || ''
                              }
                              onChange={(e) =>
                                updateJsonField('imports_exports', {
                                  top_export_partners: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">
                              Top Import Partners (comma-separated)
                            </Label>
                            <Input
                              value={
                                Array.isArray(parsedTrade.top_import_partners)
                                  ? parsedTrade.top_import_partners.join(', ')
                                  : parsedTrade.top_import_partners || ''
                              }
                              onChange={(e) =>
                                updateJsonField('imports_exports', {
                                  top_import_partners: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Energy & Critical Minerals */}
                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Energy &amp; Critical Minerals</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Primary Energy Mix</Label>
                            <Input
                              value={parsedEnergy.energy_mix ?? ''}
                              onChange={(e) => updateJsonField('energy_minerals', { energy_mix: e.target.value })}
                              placeholder="e.g. Coal 55%, Renewables 22%, Oil & Gas 23%"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Critical Minerals &amp; Reserves</Label>
                            <Input
                              value={parsedEnergy.critical_minerals ?? ''}
                              onChange={(e) => updateJsonField('energy_minerals', { critical_minerals: e.target.value })}
                              placeholder="e.g. Lithium, rare earths, graphite, copper"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-400">Energy Security &amp; Transition Outlook</Label>
                          <Textarea
                            rows={2}
                            value={parsedEnergy.summary ?? ''}
                            onChange={(e) => updateJsonField('energy_minerals', { summary: e.target.value })}
                            placeholder="Import dependency, renewable targets, strategic reserves..."
                            className="rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                          />
                        </div>
                      </div>
                      {/* Energy & Critical Minerals */}
                      {!isNew && <SectionEditor sectionKey="energy" countryCode={rawCode} />}
                      {/* Infrastructure & Connectivity */}
                      {!isNew && <SectionEditor sectionKey="infrastructure" countryCode={rawCode} />}
                    </TabsContent>
                    <TabsContent value="defence" className="space-y-5">
                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Defence &amp; Military</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs text-slate-400">Military Budget (USD)</Label>
                              <span className="font-mono text-[11px] text-teal-400">
                                {formatUsd(
                                  parsedMilitary.budget_usd ?? parsedMilitary.expenditure_usd
                                )}
                              </span>
                            </div>
                            <Input
                              type="number"
                              value={
                                parsedMilitary.budget_usd ?? parsedMilitary.expenditure_usd ?? ''
                              }
                              onChange={(e) =>
                                updateJsonField('military_expenditure', {
                                  budget_usd: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">% of GDP</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={parsedMilitary.pct_of_gdp ?? ''}
                              onChange={(e) =>
                                updateJsonField('military_expenditure', {
                                  pct_of_gdp: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Active Personnel</Label>
                            <Input
                              type="number"
                              value={parsedMilitary.active_personnel ?? ''}
                              onChange={(e) =>
                                updateJsonField('military_expenditure', {
                                  active_personnel: e.target.value ? Number(e.target.value) : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Reserve Personnel</Label>
                            <Input
                              type="number"
                              value={parsedMilitary.reserve_personnel ?? ''}
                              onChange={(e) =>
                                updateJsonField('military_expenditure', {
                                  reserve_personnel: e.target.value
                                    ? Number(e.target.value)
                                    : null,
                                })
                              }
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-white">Sanctions</h3>
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-slate-400">Under Sanctions</Label>
                            <Switch
                              checked={Boolean(parsedSanctions.under_sanctions)}
                              onCheckedChange={(checked) =>
                                updateJsonField('sanctions', { under_sanctions: checked })
                              }
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-400">
                            Imposed By (comma-separated)
                          </Label>
                          <Input
                            value={
                              Array.isArray(parsedSanctions.imposed_by)
                                ? parsedSanctions.imposed_by.join(', ')
                                : parsedSanctions.imposed_by || ''
                            }
                            onChange={(e) =>
                              updateJsonField('sanctions', {
                                imposed_by: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                            className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-400">Sanctions Summary</Label>
                          <Textarea
                            rows={3}
                            value={parsedSanctions.summary ?? ''}
                            onChange={(e) =>
                              updateJsonField('sanctions', { summary: e.target.value })
                            }
                            className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                          />
                        </div>
                      </div>

                      {/* Technology, Cyber & Space */}
                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Technology, Cyber &amp; Space</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Cyber Posture &amp; Capabilities</Label>
                            <Input
                              value={parsedTech.cyber_posture ?? ''}
                              onChange={(e) => updateJsonField('tech_cyber_space', { cyber_posture: e.target.value })}
                              placeholder="e.g. National cyber defense agency, CERT, offensive/defensive doctrine"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-400">Space &amp; AI Capabilities</Label>
                            <Input
                              value={parsedTech.space_ai ?? ''}
                              onChange={(e) => updateJsonField('tech_cyber_space', { space_ai: e.target.value })}
                              placeholder="e.g. ISRO launch capabilities, semiconductor & AI initiatives"
                              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-400">Tech &amp; Cyber Summary</Label>
                          <Textarea
                            rows={2}
                            value={parsedTech.summary ?? ''}
                            onChange={(e) => updateJsonField('tech_cyber_space', { summary: e.target.value })}
                            placeholder="Strategic tech partnerships, export controls, digital infrastructure..."
                            className="rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100"
                          />
                        </div>
                      </div>
                      {/* Technology, Cyber & Space */}
                      {!isNew && <SectionEditor sectionKey="cyber_tech" countryCode={rawCode} />}
                    </TabsContent>

                    {/* Diplomacy & History */}
                    <TabsContent value="diplomacy" className="space-y-5">
                      {!isNew && <SectionEditor sectionKey="treaties" countryCode={rawCode} />}
                      {!isNew && <SectionEditor sectionKey="soft_power" countryCode={rawCode} />}
                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">
                          International Relations
                        </h3>
                        <Textarea
                          rows={5}
                          value={profile.international_relations}
                          onChange={(e) =>
                            setProfile({ ...profile, international_relations: e.target.value })
                          }
                          className="h-10 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                        />
                      </div>
                    </TabsContent>

                    {/* Organizations & Events */}
                    {!isNew && (
                      <TabsContent value="orgs" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        <div className="rounded-2xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4 lg:col-span-5">
                          <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">
                            <div className="flex items-center gap-2">
                              <Handshake className="h-4 w-4 text-teal-400" />
                              <h3 className="text-sm font-semibold text-white">Organizations</h3>
                            </div>
                            <Badge
                              variant="outline"
                              className="rounded-full border-teal-500/30 bg-teal-500/10 font-mono text-[11px] text-teal-300"
                            >
                              {orgs.length}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Input
                              placeholder="Organization name (e.g. UN, NATO)"
                              value={newOrg.org_name}
                              onChange={(e) => setNewOrg({ ...newOrg, org_name: e.target.value })}
                              className="h-10 min-w-[180px] flex-1 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                            <Input
                              type="number"
                              placeholder="Year"
                              value={newOrg.member_since}
                              onChange={(e) =>
                                setNewOrg({ ...newOrg, member_since: e.target.value })
                              }
                              className="h-10 w-28 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                            <Button
                              type="button"
                              size="sm"
                              onClick={handleAddOrg}
                              className="h-10 rounded-full bg-teal-600 px-5 text-xs font-semibold text-white hover:bg-teal-500"
                            >
                              <Plus className="mr-1 h-4 w-4" /> Add
                            </Button>
                          </div>
                          <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                            {orgs.map((o) => (
                              <div
                                key={o.id}
                                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2 text-xs transition-colors hover:border-slate-700"
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <span className="truncate font-medium text-slate-100">
                                    {o.org_name}
                                  </span>
                                  {o.member_since && (
                                    <span className="shrink-0 rounded-full border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 font-mono text-[10px] text-teal-300">
                                      {o.member_since}
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteOrg(o.id)}
                                  className="ml-2 shrink-0 text-slate-500 transition-colors hover:text-rose-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4 lg:col-span-7">
                          <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-teal-400" />
                              <h3 className="text-sm font-semibold text-white">Key Events</h3>
                            </div>
                            <Badge
                              variant="outline"
                              className="rounded-full border-teal-500/30 bg-teal-500/10 font-mono text-[11px] text-teal-300"
                            >
                              {events.length}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Input
                              type="number"
                              placeholder="Year"
                              value={newEvent.year}
                              onChange={(e) => setNewEvent({ ...newEvent, year: e.target.value })}
                              className="h-10 w-28 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                            <Input
                              placeholder="Event title"
                              value={newEvent.event_title}
                              onChange={(e) =>
                                setNewEvent({ ...newEvent, event_title: e.target.value })
                              }
                              className="h-10 min-w-[200px] flex-1 rounded-xl border-slate-800 bg-slate-950/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                            />
                            <Button
                              type="button"
                              size="sm"
                              onClick={handleAddEvent}
                              className="h-10 rounded-full bg-teal-600 px-5 text-xs font-semibold text-white hover:bg-teal-500"
                            >
                              <Plus className="mr-1 h-4 w-4" /> Add Event
                            </Button>
                          </div>
                          <Textarea
                            rows={3}
                            placeholder="Description (optional)"
                            value={newEvent.description}
                            onChange={(e) =>
                              setNewEvent({ ...newEvent, description: e.target.value })
                            }
                            className="min-h-[84px] rounded-xl border-slate-800 bg-slate-950/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                          />
                          <div className="space-y-2">
                            {events.map((ev) => (
                              <div
                                key={ev.id}
                                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 p-3"
                              >
                                <div>
                                  <span className="font-mono text-xs text-teal-400 mr-2">
                                    {ev.year}
                                  </span>
                                  <span className="text-sm font-medium text-slate-100">
                                    {ev.event_title}
                                  </span>
                                  {ev.description && (
                                    <p className="text-xs text-slate-400 mt-0.5">
                                      {ev.description}
                                    </p>
                                  )}
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteEvent(ev.id)}
                                  className="text-slate-400 hover:text-rose-400"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="lg:col-span-12">
                          <SectionEditor sectionKey="calendar" countryCode={rawCode} />
                        </div>
                      </TabsContent>
                    )}

                    {!isNew && (
                      <TabsContent value="news_security" className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        <div className="lg:col-span-12">
                          {!isNew && <SectionEditor sectionKey="disinfo" countryCode={rawCode} />}
                        </div>
                        {/* Latest Country-Related News */}
                        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 lg:col-span-7">
                          <div className="mb-4 flex items-center justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold text-white">
                                Latest Country-Related News ({countryNews.length})
                              </h3>
                              <p className="text-xs text-slate-400">
                                Published articles tagged with {rawCode} in the newsroom feed.
                              </p>
                            </div>
                            <Link
                              href="/posts"
                              className="inline-flex items-center gap-1 text-xs font-medium text-teal-400 hover:text-teal-300"
                            >
                              Manage Posts <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </div>

                          {loadingIntel ? (
                            <div className="space-y-3">
                              <Skeleton className="h-16 w-full bg-slate-800" />
                              <Skeleton className="h-16 w-full bg-slate-800" />
                            </div>
                          ) : countryNews.length === 0 ? (
                            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
                              No published news articles are currently tagged with {rawCode}.
                            </div>
                          ) : (
                            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                              {countryNews.map((item) => (
                                <div
                                  key={item.id}
                                  className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 transition-colors hover:border-slate-700"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <Link
                                      href={`/posts/${item.id}`}
                                      className="text-sm font-semibold text-slate-100 hover:text-teal-400"
                                    >
                                      {item.title}
                                    </Link>
                                    {item.published_at && (
                                      <span className="shrink-0 text-[11px] text-slate-500">
                                        {String(item.published_at).slice(0, 10)}
                                      </span>
                                    )}
                                  </div>
                                  {item.summary && (
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                                      {item.summary}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Security Developments */}
                        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 lg:col-span-5">
                          <div className="mb-4 flex items-center justify-between gap-2">
                            <div>
                              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white">
                                <Shield className="h-4 w-4 text-rose-400" />
                                Security Developments ({securityEvents.length})
                              </h3>
                              <p className="text-xs text-slate-400">
                                Recent security incidents &amp; threat monitoring for {rawCode}.
                              </p>
                            </div>
                          </div>

                          {loadingIntel ? (
                            <div className="space-y-3">
                              <Skeleton className="h-20 w-full bg-slate-800" />
                              <Skeleton className="h-20 w-full bg-slate-800" />
                            </div>
                          ) : securityEvents.length === 0 ? (
                            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs text-emerald-300">
                              No major armed conflicts or security incidents recorded in the last 30 days.
                            </div>
                          ) : (
                            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                              {securityEvents.map((ev, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-lg border border-slate-800 border-l-4 border-l-rose-500 bg-slate-950/70 p-3.5"
                                >
                                  <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-semibold text-rose-300">
                                      {ev.event_type || 'Security Event'}
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                      {ev.event_date ? String(ev.event_date).slice(0, 10) : 'Recent'}
                                    </span>
                                  </div>
                                  {ev.description && (
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                                      {ev.description}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="lg:col-span-12">
                          <SectionEditor sectionKey="alerts" countryCode={rawCode} />
                        </div>
                      </TabsContent>
                    )}
                    {/* Risk & Outlook (Standalone Tab) */}
                    <TabsContent value="risk_outlook" className="space-y-5">
                      <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Risk &amp; Strategic Outlook</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Overall Risk Level</Label>
                            <Input
                              value={parsedRisk.overall_risk ?? ''}
                              onChange={(e) => updateJsonField('risk_outlook', { overall_risk: e.target.value })}
                              placeholder="e.g. Low / Moderate / Elevated / High"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Political Stability</Label>
                            <Input
                              value={parsedRisk.political_stability ?? ''}
                              onChange={(e) => updateJsonField('risk_outlook', { political_stability: e.target.value })}
                              placeholder="e.g. Stable / Coalition dynamics"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Economic Outlook</Label>
                            <Input
                              value={parsedRisk.economic_outlook ?? ''}
                              onChange={(e) => updateJsonField('risk_outlook', { economic_outlook: e.target.value })}
                              placeholder="e.g. Strong growth / Reform momentum"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-300">Key Watchpoints &amp; Analyst Summary</Label>
                          <Textarea
                            rows={4}
                            value={parsedRisk.summary ?? ''}
                            onChange={(e) => updateJsonField('risk_outlook', { summary: e.target.value })}
                            placeholder="Single decision view: top geopolitical, economic, and security risks for the next 6-12 months..."
                            className="border-slate-700 bg-slate-950 text-sm text-white"
                          />
                        </div>
                      </div>
                    </TabsContent>

                    {/* Infrastructure & Connectivity (Standalone Tab) */}
                    <TabsContent value="infrastructure" className="space-y-5">
                      <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Infrastructure &amp; Connectivity</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Ports, Rail &amp; Logistics (LPI)</Label>
                            <Input
                              value={parsedInfrastructure.logistics_ports ?? ''}
                              onChange={(e) => updateJsonField('infrastructure_connectivity', { logistics_ports: e.target.value })}
                              placeholder="e.g. Major seaports, rail corridors, World Bank LPI"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Digital &amp; Subsea Connectivity</Label>
                            <Input
                              value={parsedInfrastructure.digital_connectivity ?? ''}
                              onChange={(e) => updateJsonField('infrastructure_connectivity', { digital_connectivity: e.target.value })}
                              placeholder="e.g. 5G rollout, subsea cables, data centers"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-300">Infrastructure &amp; Corridor Summary</Label>
                          <Textarea
                            rows={3}
                            value={parsedInfrastructure.summary ?? ''}
                            onChange={(e) => updateJsonField('infrastructure_connectivity', { summary: e.target.value })}
                            placeholder="Key transport corridors, energy grids, strategic connectivity projects..."
                            className="border-slate-700 bg-slate-950 text-sm text-white"
                          />
                        </div>
                      </div>
                    </TabsContent>

                    {/* Health & Pandemic Security (Standalone Tab) */}
                    <TabsContent value="health_pandemic" className="space-y-5">
                      <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Health &amp; Pandemic Security</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Healthcare Capacity &amp; Resilience</Label>
                            <Input
                              value={parsedHealth.capacity ?? ''}
                              onChange={(e) => updateJsonField('health_pandemic', { capacity: e.target.value })}
                              placeholder="e.g. Hospital beds, pharma manufacturing, WHO IHR score"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Active Health &amp; Biosecurity Risks</Label>
                            <Input
                              value={parsedHealth.risks ?? ''}
                              onChange={(e) => updateJsonField('health_pandemic', { risks: e.target.value })}
                              placeholder="e.g. Endemic diseases, supply-chain dependencies"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-300">Health Security Summary</Label>
                          <Textarea
                            rows={3}
                            value={parsedHealth.summary ?? ''}
                            onChange={(e) => updateJsonField('health_pandemic', { summary: e.target.value })}
                            placeholder="National public health readiness, vaccine/API production, biosecurity posture..."
                            className="border-slate-700 bg-slate-950 text-sm text-white"
                          />
                        </div>
                      </div>
                    </TabsContent>

                    {/* Sources & Methodology (Standalone Tab) */}
                    <TabsContent value="sources_methodology" className="space-y-5">
                      <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Sources &amp; Methodology</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Primary Data Sources</Label>
                            <Input
                              value={parsedSources.primary_sources ?? ''}
                              onChange={(e) => updateJsonField('sources_methodology', { primary_sources: e.target.value })}
                              placeholder="e.g. World Bank, SIPRI, ACLED, OFAC, UN Treaty Collection"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-300">Confidence &amp; Verification Status</Label>
                            <Input
                              value={parsedSources.confidence ?? ''}
                              onChange={(e) => updateJsonField('sources_methodology', { confidence: e.target.value })}
                              placeholder="e.g. Verified / Reported / Estimated"
                              className="border-slate-700 bg-slate-950 text-sm text-white"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-300">Methodology &amp; Attribution Notes</Label>
                          <Textarea
                            rows={3}
                            value={parsedSources.methodology ?? ''}
                            onChange={(e) => updateJsonField('sources_methodology', { methodology: e.target.value })}
                            placeholder="Notes on data collection, last verification date, and analytical caveats..."
                            className="border-slate-700 bg-slate-950 text-sm text-white"
                          />
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
