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
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Handshake,
  History,
  Landmark,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Shield,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { publicSiteOrigin } from '@/lib/site';
import { apiFetch } from '@/lib/api';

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

  const [newOrg, setNewOrg] = useState({ org_name: '', member_since: '' });
  const [newEvent, setNewEvent] = useState({ year: '', event_title: '', description: '' });

  const loadCountry = useCallback(async () => {
    if (isNew || !rawCode) return;
    setLoading(true);
    try {
      const [countryRes, relRes] = await Promise.all([
        apiFetch(`${API_BASE}/api/countries/${rawCode}`, { credentials: 'include' }),
        apiFetch(`${API_BASE}/api/relationships?q=${encodeURIComponent(rawCode)}&limit=50`, {
          credentials: 'include',
        }).catch(() => null),
      ]);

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
        economy_gdp:
          typeof p.economy_gdp === 'string'
            ? p.economy_gdp
            : p.economy_gdp
              ? JSON.stringify(p.economy_gdp, null, 2)
              : '{}',
        military_expenditure:
          typeof p.military_expenditure === 'string'
            ? p.military_expenditure
            : p.military_expenditure
              ? JSON.stringify(p.military_expenditure, null, 2)
              : '{}',
        imports_exports:
          typeof p.imports_exports === 'string'
            ? p.imports_exports
            : p.imports_exports
              ? JSON.stringify(p.imports_exports, null, 2)
              : '{}',
        international_relations: p.international_relations || '',
        sanctions:
          typeof p.sanctions === 'string'
            ? p.sanctions
            : p.sanctions
              ? JSON.stringify(p.sanctions, null, 2)
              : '{}',
        historical_developments:
          typeof p.historical_developments === 'string'
            ? p.historical_developments
            : p.historical_developments
              ? JSON.stringify(p.historical_developments, null, 2)
              : '[]',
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

  useEffect(() => {
    fetchCompleteness();
  }, [fetchCompleteness]);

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
        if (!res.ok) throw new Error(data.error || 'Failed to create country');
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
        throw new Error(err.error || 'Failed to update country');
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
        throw new Error(err.error || 'Failed to save profile');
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
      toast.error(err?.message || 'Failed to save country');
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
                                className={`h-3.5 w-3.5 ${
                                  completenessColor(dynamicCompleteness) === 'green'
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
                          className={`font-mono font-semibold ${
                            completenessColor(dynamicCompleteness) === 'green'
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
                          className={`h-full rounded-full transition-all ${
                            completenessColor(dynamicCompleteness) === 'green'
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
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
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
                          <div>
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
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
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
                      <section className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5">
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
                                          className={`rounded-full text-xs capitalize ${
                                            STATUS_BADGE_STYLES[st] || STATUS_BADGE_STYLES.neutral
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
                    </TabsList>

                    {/* Identity & Overview */}
                    <TabsContent value="overview" className="space-y-5">
                      <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-white">Base Country Identity</h3>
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
                        <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-4">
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
                        </div>
                      )}
                    </TabsContent>

                    {/* Leadership & Politics */}
                    <TabsContent value="politics" className="space-y-5">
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
                    </TabsContent>

                    {/* Defence & Sanctions */}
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
                    </TabsContent>

                    {/* Diplomacy & History */}
                    <TabsContent value="diplomacy" className="space-y-5">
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
                      </TabsContent>
                    )}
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
