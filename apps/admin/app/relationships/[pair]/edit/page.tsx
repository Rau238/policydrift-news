'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { AdminSidebar } from '@/app/_components/AdminSidebar';
import {
  calcCompleteness,
  completenessColor as getCompletenessColor,
} from '@/lib/completeness';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Handshake,
  History,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Shield,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { publicSiteOrigin } from '@/lib/site';
import { apiFetch } from '@/lib/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

const STATUS_OPTIONS = [
  'allied',
  'friendly',
  'strategic_partner',
  'neutral',
  'competitive',
  'strained',
  'hostile',
  'sanctioned',
  'at_war',
];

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

function isFilled(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') return Object.keys(v as object).length > 0;
  if (typeof v === 'number') return !Number.isNaN(v);
  return Boolean(v);
}

interface RelationshipFormState {
  status: string;
  relationship_summary: string;
  diplomatic_relations: Record<string, unknown>;
  strategic_partnership: Record<string, unknown>;
  defence_cooperation: Record<string, unknown>;
  trade_relations: Record<string, unknown>;
  border_disputes: Record<string, unknown>;
  political_tensions: Record<string, unknown>;
  treaties: unknown[];
  historical_developments: unknown[];
}

const RELATIONSHIP_DIMENSIONS: Array<{
  key: keyof RelationshipFormState;
  label: string;
}> = [
    { key: 'status', label: 'Status' },
    { key: 'relationship_summary', label: 'Relationship summary' },
    { key: 'diplomatic_relations', label: 'Diplomatic relations' },
    { key: 'strategic_partnership', label: 'Strategic partnership' },
    { key: 'defence_cooperation', label: 'Defence cooperation' },
    { key: 'trade_relations', label: 'Trade relations' },
    { key: 'border_disputes', label: 'Border disputes' },
    { key: 'political_tensions', label: 'Political tensions' },
    { key: 'treaties', label: 'Treaties' },
    { key: 'historical_developments', label: 'Historical developments' },
  ];

function isDimensionFilled(val: unknown): boolean {
  if (!isFilled(val)) return false;
  if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
    return Object.values(val as Record<string, unknown>).some((v) => isFilled(v));
  }
  return true;
}

function calcRelationshipCompleteness(form: RelationshipFormState): number {
  const checks: boolean[] = [
    isDimensionFilled(form.status),
    isDimensionFilled(form.relationship_summary),
    isDimensionFilled(form.diplomatic_relations),
    isDimensionFilled(form.strategic_partnership),
    isDimensionFilled(form.defence_cooperation),
    isDimensionFilled(form.trade_relations),
    isDimensionFilled(form.border_disputes),
    isDimensionFilled(form.political_tensions),
    isDimensionFilled(form.treaties),
    isDimensionFilled(form.historical_developments),
  ];
  return calcCompleteness(checks);
}

function getMissingRelationshipDimensions(form: RelationshipFormState): string[] {
  return RELATIONSHIP_DIMENSIONS.filter(
    ({ key }) => !isDimensionFilled(form[key])
  ).map(({ label }) => `${label} missing`);
}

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

function formatUsd(val?: number | null): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
  if (val >= 1e9) return `$${(val / 1e9).toFixed(1)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(1)}M`;
  return `$${val.toLocaleString()}`;
}

function formatPopulation(val?: number | null): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  if (val >= 1e9) return `${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M`;
  return val.toLocaleString();
}

interface CountryMeta {
  country_a_name: string;
  country_a_flag_url: string | null;
  country_a_region: string | null;
  country_a_population: number | null;
  country_b_name: string;
  country_b_flag_url: string | null;
  country_b_region: string | null;
  country_b_population: number | null;
  data_completeness: number | null;
  updated_at: string | null;
}

interface TradeData {
  year?: number;
  total_usd?: number;
  exports_a_to_b?: number;
  exports_b_to_a?: number;
  top_goods?: string[];
  trade_agreements?: string[];
}

interface DiplomaticData {
  established_year?: number;
  embassies?: { a_in_b?: string; b_in_a?: string };
  consulates?: string[];
  current_status?: string;
}

interface StrategicData {
  level?: string;
  since_year?: number;
  frameworks?: string[];
  summits?: string[];
}

interface DefenceData {
  agreements?: string[];
  joint_exercises?: string[];
  arms_transfers?: string[];
  bases?: string[];
}

interface TensionsData {
  level?: string;
  recent_issues?: string[];
  sanctions_imposed?: string[];
}

interface BorderDisputesData {
  has_dispute?: boolean;
  disputed_areas?: string[];
  status?: string;
  last_incident?: string | null;
}

interface TreatyItem {
  name?: string;
  year?: number;
  type?: string;
  status?: string;
}

interface HistoricalItem {
  year?: number;
  event?: string;
  impact?: string;
}

export default function RelationshipEditPage() {
  const params = useParams<{ pair: string }>();
  const rawPair = decodeURIComponent(params?.pair || '');
  const [a, b] = useMemo(() => {
    const parts = rawPair.toUpperCase().split('-');
    return [parts[0] || '', parts[1] || ''];
  }, [rawPair]);

  const searchParams = useSearchParams();
  const [mode, setMode] = useState<'view' | 'edit'>(
    searchParams?.get('mode') === 'edit' ? 'edit' : 'view'
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [meta, setMeta] = useState<CountryMeta>({
    country_a_name: a,
    country_a_flag_url: null,
    country_a_region: null,
    country_a_population: null,
    country_b_name: b,
    country_b_flag_url: null,
    country_b_region: null,
    country_b_population: null,
    data_completeness: null,
    updated_at: null,
  });

  const [status, setStatus] = useState('neutral');
  const [relationshipSummary, setRelationshipSummary] = useState('');
  const [tradeJson, setTradeJson] = useState('{}');
  const [defenceJson, setDefenceJson] = useState('{}');
  const [diplomaticJson, setDiplomaticJson] = useState('{}');
  const [strategicJson, setStrategicJson] = useState('{}');
  const [tensionsJson, setTensionsJson] = useState('{}');
  const [borderDisputesJson, setBorderDisputesJson] = useState('{}');
  const [treatiesJson, setTreatiesJson] = useState('[]');
  const [historicalJson, setHistoricalJson] = useState('[]');

  const loadRelationship = useCallback(async () => {
    if (!a || !b) return;
    setLoading(true);
    setLoadError(null);
    try {
      const res = await apiFetch(`${API_BASE}/api/relationships/${a}/${b}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || data?.message || 'Failed to load relationship');
      }
      const rel = data?.data || data?.relationship || data || {};
      setMeta({
        country_a_name: rel.country_a_name_en || rel.country_a_name || a,
        country_a_flag_url: rel.country_a_flag_url || null,
        country_a_region: rel.country_a_region || null,
        country_a_population: rel.country_a_population ?? null,
        country_b_name: rel.country_b_name_en || rel.country_b_name || b,
        country_b_flag_url: rel.country_b_flag_url || null,
        country_b_region: rel.country_b_region || null,
        country_b_population: rel.country_b_population ?? null,
        data_completeness: rel.data_completeness ?? null,
        updated_at: rel.updated_at || null,
      });
      setStatus(String(rel.status || 'neutral'));
      setRelationshipSummary(
        String(rel.relationship_summary || rel.summary || rel.overview || '')
      );
      setTradeJson(
        JSON.stringify(parseJson(rel.trade_relations ?? rel.trade_ties, {}), null, 2)
      );
      setDefenceJson(
        JSON.stringify(parseJson(rel.defence_cooperation, {}), null, 2)
      );
      setDiplomaticJson(
        JSON.stringify(
          parseJson(rel.diplomatic_relations ?? rel.diplomatic_ties, {}),
          null,
          2
        )
      );
      setStrategicJson(
        JSON.stringify(parseJson(rel.strategic_partnership, {}), null, 2)
      );
      setTensionsJson(
        JSON.stringify(
          parseJson(rel.political_tensions ?? rel.tensions, {}),
          null,
          2
        )
      );
      setBorderDisputesJson(
        JSON.stringify(parseJson(rel.border_disputes, {}), null, 2)
      );
      setTreatiesJson(JSON.stringify(parseJson(rel.treaties, []), null, 2));
      setHistoricalJson(
        JSON.stringify(parseJson(rel.historical_developments, []), null, 2)
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load relationship';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [a, b]);

  useEffect(() => {
    loadRelationship();
  }, [loadRelationship]);

  const parsedTrade = useMemo(
    () => parseJson<TradeData>(tradeJson, {}),
    [tradeJson]
  );
  const parsedDiplomatic = useMemo(
    () => parseJson<DiplomaticData>(diplomaticJson, {}),
    [diplomaticJson]
  );
  const parsedStrategic = useMemo(
    () => parseJson<StrategicData>(strategicJson, {}),
    [strategicJson]
  );
  const parsedDefence = useMemo(
    () => parseJson<DefenceData>(defenceJson, {}),
    [defenceJson]
  );
  const parsedTensions = useMemo(
    () => parseJson<TensionsData>(tensionsJson, {}),
    [tensionsJson]
  );
  const parsedBorders = useMemo(
    () => parseJson<BorderDisputesData>(borderDisputesJson, {}),
    [borderDisputesJson]
  );
  const parsedTreaties = useMemo(
    () => parseJson<TreatyItem[]>(treatiesJson, []),
    [treatiesJson]
  );
  const parsedHistory = useMemo(
    () => parseJson<HistoricalItem[]>(historicalJson, []),
    [historicalJson]
  );

  const prettifyJson = (
    raw: string,
    setter: (v: string) => void,
    label: string
  ) => {
    try {
      const parsed = JSON.parse(raw);
      setter(JSON.stringify(parsed, null, 2));
      toast.success(`Formatted ${label} JSON`);
    } catch {
      toast.error(`Invalid JSON in ${label}`);
    }
  };

  const updateTradeField = (patch: Partial<TradeData>) => {
    const next = { ...parsedTrade, ...patch };
    setTradeJson(JSON.stringify(next, null, 2));
  };

  const updateDefenceField = (patch: Partial<DefenceData>) => {
    const next = { ...parsedDefence, ...patch };
    setDefenceJson(JSON.stringify(next, null, 2));
  };

  const updateDiplomaticField = (patch: Partial<DiplomaticData>) => {
    const next = { ...parsedDiplomatic, ...patch };
    setDiplomaticJson(JSON.stringify(next, null, 2));
  };

  const updateStrategicField = (patch: Partial<StrategicData>) => {
    const next = { ...parsedStrategic, ...patch };
    setStrategicJson(JSON.stringify(next, null, 2));
  };

  const updateTensionsField = (patch: Partial<TensionsData>) => {
    const next = { ...parsedTensions, ...patch };
    setTensionsJson(JSON.stringify(next, null, 2));
  };

  const updateBordersField = (patch: Partial<BorderDisputesData>) => {
    const next = { ...parsedBorders, ...patch };
    setBorderDisputesJson(JSON.stringify(next, null, 2));
  };

  const splitCsv = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        status,
        relationship_summary: relationshipSummary,
        trade_relations: JSON.parse(tradeJson || '{}'),
        defence_cooperation: JSON.parse(defenceJson || '{}'),
        diplomatic_relations: JSON.parse(diplomaticJson || '{}'),
        strategic_partnership: JSON.parse(strategicJson || '{}'),
        political_tensions: JSON.parse(tensionsJson || '{}'),
        border_disputes: JSON.parse(borderDisputesJson || '{}'),
        treaties: JSON.parse(treatiesJson || '[]'),
        historical_developments: JSON.parse(historicalJson || '[]'),
      };

      const res = await apiFetch(`${API_BASE}/api/relationships/${a}/${b}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || data?.message || 'Failed to save relationship');
      }
      if (typeof data?.data_completeness === 'number') {
        setCompletenessData((prev) => ({
          score: data.data_completeness,
          isComplete: Boolean(data.isComplete),
          fields: prev?.fields ?? [],
        }));
      }
      await fetchCompleteness();
      const savedScore =
        typeof data?.data_completeness === 'number'
          ? data.data_completeness
          : dynamicCompleteness;
      toast.success(`Saved ${meta.country_a_name} – ${meta.country_b_name} — Completeness: ${savedScore}%`);
      setMode('view');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save relationship');
    } finally {
      setSaving(false);
    }
  };

  const [completenessData, setCompletenessData] = useState<{
    score: number;
    isComplete: boolean;
    fields: Array<{ field: string; label: string; group: string; filled: boolean }>;
  } | null>(null);

  const fetchCompleteness = useCallback(async () => {
    if (!a || !b) return;
    try {
      const res = await apiFetch(`${API_BASE}/api/completeness/relationship/${a}/${b}`, {
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        setCompletenessData(json?.data ?? json);
      }
    } catch {
      // ignore
    }
  }, [a, b]);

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

  const missingDimensions = useMemo(
    () =>
      breakdownFields
        .filter((f) => !f.filled)
        .map((f) => `${f.label} missing`),
    [breakdownFields]
  );

  const completenessColorLevel = getCompletenessColor(dynamicCompleteness);
  const completenessColor =
    completenessColorLevel === 'green'
      ? {
        text: 'text-emerald-400',
        bar: 'bg-emerald-500',
      }
      : completenessColorLevel === 'amber'
        ? {
          text: 'text-amber-400',
          bar: 'bg-amber-500',
        }
        : {
          text: 'text-red-400',
          bar: 'bg-red-500',
        };

  const relationshipBreakdownFields = useMemo(
    () => [
      { key: 'status', label: 'Status', group: 'Core', filled: Boolean(status) },
      { key: 'relationship_summary', label: 'Relationship summary', group: 'Core', filled: Boolean(relationshipSummary?.trim()) },
      { key: 'diplomatic_relations', label: 'Diplomatic relations', group: 'Diplomacy', filled: Object.values(parsedDiplomatic || {}).some(Boolean) },
      { key: 'strategic_partnership', label: 'Strategic partnership', group: 'Diplomacy', filled: Object.values(parsedStrategic || {}).some(Boolean) },
      { key: 'defence_cooperation', label: 'Defence cooperation', group: 'Defence', filled: Object.values(parsedDefence || {}).some(Boolean) },
      { key: 'trade_relations', label: 'Trade relations', group: 'Trade', filled: Object.values(parsedTrade || {}).some(Boolean) },
      { key: 'border_disputes', label: 'Border disputes', group: 'Tensions', filled: Object.values(parsedBorders || {}).some(Boolean) },
      { key: 'political_tensions', label: 'Political tensions', group: 'Tensions', filled: Object.values(parsedTensions || {}).some(Boolean) },
      { key: 'treaties', label: 'Treaties', group: 'Diplomacy', filled: parsedTreaties.length > 0 },
      { key: 'historical_developments', label: 'Historical developments', group: 'History', filled: parsedHistory.length > 0 },
    ],
    [
      status,
      relationshipSummary,
      parsedDiplomatic,
      parsedStrategic,
      parsedDefence,
      parsedTrade,
      parsedBorders,
      parsedTensions,
      parsedTreaties,
      parsedHistory,
    ]
  );

  const statusBadgeClass =
    STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES.neutral;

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
                  <Link href="/relationships">
                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                    Back
                  </Link>
                </Button>
                <Separator orientation="vertical" className="h-6 bg-slate-800" />
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {meta.country_a_flag_url && (
                      <img
                        src={meta.country_a_flag_url}
                        alt={meta.country_a_name}
                        className="h-5 w-7 rounded-md border border-slate-700 object-cover shadow-sm"
                      />
                    )}
                    <h1 className="text-xl font-bold tracking-tight text-white">
                      {meta.country_a_name} – {meta.country_b_name}
                    </h1>
                    {meta.country_b_flag_url && (
                      <img
                        src={meta.country_b_flag_url}
                        alt={meta.country_b_name}
                        className="h-5 w-7 rounded-md border border-slate-700 object-cover shadow-sm"
                      />
                    )}
                    <Badge
                      variant="outline"
                      className="rounded-full border-teal-500/40 bg-teal-500/10 px-2.5 py-0.5 font-mono text-xs text-teal-300"
                    >
                      {a}-{b}
                    </Badge>
                    <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs capitalize ${statusBadgeClass}`}>
                      {status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Bilateral relationship profile &amp; structured geopolitical data
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* View / Edit Mode Switch */}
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

                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-full border-slate-700/80 bg-slate-900/80 px-3.5 text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
                  onClick={loadRelationship}
                  disabled={loading}
                >
                  <RefreshCw
                    className={`mr-1.5 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                  />
                  Refresh
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-full border-slate-700/80 bg-slate-900/80 px-3.5 text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
                  asChild
                >
                  <a
                    href={`${publicSiteOrigin}/relationship/${a}-${b}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                    Public Site
                  </a>
                </Button>
              </div>
            </div>
          </div>

          <div className="w-full space-y-6 p-6">
            {loading ? (
              <div className="space-y-6">
                {/* Country Pair & Quick Stats Banner Skeleton */}
                <div className="grid gap-4 md:grid-cols-3">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3.5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4"
                    >
                      <Skeleton className="h-12 w-12 shrink-0 rounded-full bg-slate-800/70" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32 rounded-md bg-slate-800/70" />
                        <Skeleton className="h-3 w-44 rounded-md bg-slate-800/50" />
                      </div>
                    </div>
                  ))}
                  <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-3.5 w-28 rounded-md bg-slate-800/70" />
                      <Skeleton className="h-3.5 w-10 rounded-md bg-slate-800/70" />
                    </div>
                    <Skeleton className="mt-3 h-2 w-full rounded-full bg-slate-800/70" />
                  </div>
                </div>

                {/* Tabs / Summary Skeleton */}
                <div className="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Skeleton className="h-11 w-full rounded-xl bg-slate-800/70" />
                    <div className="grid h-11 grid-cols-3 gap-2">
                      <Skeleton className="h-11 rounded-xl bg-slate-800/70" />
                      <Skeleton className="h-11 rounded-xl bg-slate-800/70" />
                      <Skeleton className="h-11 rounded-xl bg-slate-800/70" />
                    </div>
                  </div>
                  <Skeleton className="h-28 w-full rounded-xl bg-slate-800/60" />
                </div>

                {/* 2-Column Detail Cards Skeleton */}
                <div className="grid gap-6 lg:grid-cols-2">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">
                        <Skeleton className="h-4 w-36 rounded-md bg-slate-800/70" />
                        <Skeleton className="h-5 w-14 rounded-full bg-slate-800/70" />
                      </div>
                      <div className="space-y-2.5">
                        <Skeleton className="h-12 w-full rounded-xl bg-slate-800/60" />
                        <Skeleton className="h-8 w-3/4 rounded-lg bg-slate-800/50" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Treaties & History Side-by-Side Skeleton */}
                <div className="grid gap-4 lg:grid-cols-2">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="space-y-3 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4"
                    >
                      <Skeleton className="h-4 w-40 rounded-md bg-slate-800/70" />
                      <div className="space-y-2">
                        <Skeleton className="h-9 w-full rounded-xl bg-slate-800/60" />
                        <Skeleton className="h-9 w-full rounded-xl bg-slate-800/60" />
                        <Skeleton className="h-9 w-full rounded-xl bg-slate-800/60" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : loadError ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-6 text-center">
                <p className="text-sm font-medium text-rose-300">{loadError}</p>
                <Button
                  size="sm"
                  variant="destructive"
                  className="mt-4"
                  onClick={loadRelationship}
                >
                  Retry
                </Button>
              </div>
            ) : (
              <>
                {/* Country Pair & Quick Stats Banner */}
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="flex items-center gap-3.5 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 shadow-lg shadow-black/20">
                    {meta.country_a_flag_url ? (
                      <img
                        src={meta.country_a_flag_url}
                        alt={meta.country_a_name}
                        className="h-12 w-12 shrink-0 rounded-full border-2 border-slate-700 object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-slate-700 bg-slate-800 text-xs font-mono text-slate-300">
                        {a}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-base font-semibold text-white">
                          {meta.country_a_name}
                        </span>
                        <Badge variant="secondary" className="rounded-full bg-slate-800 font-mono text-[10px] text-slate-200">
                          {a}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {meta.country_a_region || 'Region —'} · Pop.{' '}
                        {formatPopulation(meta.country_a_population)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 shadow-lg shadow-black/20">
                    {meta.country_b_flag_url ? (
                      <img
                        src={meta.country_b_flag_url}
                        alt={meta.country_b_name}
                        className="h-12 w-12 shrink-0 rounded-full border-2 border-slate-700 object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-slate-700 bg-slate-800 text-xs font-mono text-slate-300">
                        {b}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-base font-semibold text-white">
                          {meta.country_b_name}
                        </span>
                        <Badge variant="secondary" className="rounded-full bg-slate-800 font-mono text-[10px] text-slate-200">
                          {b}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {meta.country_b_region || 'Region —'} · Pop.{' '}
                        {formatPopulation(meta.country_b_population)}
                      </p>
                    </div>
                  </div>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex cursor-help flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 shadow-lg shadow-black/20">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2 className={`h-3.5 w-3.5 ${completenessColor.text}`} />
                            Completeness: {dynamicCompleteness}%
                          </span>
                          <span className={`font-mono font-semibold ${completenessColor.text}`}>
                            {dynamicCompleteness}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all ${completenessColor.bar}`}
                            style={{
                              width: `${dynamicCompleteness}%`,
                            }}
                          />
                        </div>
                        <p className="mt-2 text-[11px] text-slate-500">
                          {scoreMismatch ? (
                            <span className="text-amber-400">Score mismatch — refresh</span>
                          ) : (
                            <>
                              Updated:{' '}
                              {meta.updated_at
                                ? new Date(meta.updated_at).toLocaleString()
                                : '—'}
                            </>
                          )}
                        </p>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="max-w-xs">
                      {missingDimensions.length === 0 ? (
                        <p className="text-xs text-emerald-300">All dimensions filled</p>
                      ) : (
                        <ul className="space-y-0.5 text-xs">
                          {missingDimensions.map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      )}
                    </TooltipContent>
                  </Tooltip>
                </div>

                {/* VIEW MODE */}
                {mode === 'view' ? (
                  <div className="space-y-6">
                    {/* Summary */}
                    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
                      <div className="mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-teal-400" />
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                          Relationship Summary
                        </h2>
                      </div>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">
                        {relationshipSummary || 'No summary provided.'}
                      </p>
                    </section>

                    {/* Trade & Defence */}
                    <div className="grid gap-6 lg:grid-cols-2">
                      <section className="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20">
                        <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">
                          <h2 className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wider text-slate-200">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                              <TrendingUp className="h-3.5 w-3.5" />
                            </span>
                            Trade Relations
                          </h2>
                          {parsedTrade.year && (
                            <Badge variant="outline" className="rounded-full border-slate-700 bg-slate-800/80 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                              {parsedTrade.year}
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5">
                          <div>
                            <span className="text-xs text-slate-400">Total Trade</span>
                            <p className="mt-0.5 font-mono text-base font-bold text-white">
                              {formatUsd(parsedTrade.total_usd)}
                            </p>
                          </div>
                          <div>
                            <span className="flex items-center gap-1 text-xs text-slate-400">
                              {a} <ArrowRight className="h-3 w-3 text-teal-400" /> {b}
                            </span>
                            <p className="mt-0.5 font-mono text-base font-bold text-teal-300">
                              {formatUsd(parsedTrade.exports_a_to_b)}
                            </p>
                          </div>
                          <div>
                            <span className="flex items-center gap-1 text-xs text-slate-400">
                              {b} <ArrowRight className="h-3 w-3 text-cyan-400" /> {a}
                            </span>
                            <p className="mt-0.5 font-mono text-base font-bold text-cyan-300">
                              {formatUsd(parsedTrade.exports_b_to_a)}
                            </p>
                          </div>
                        </div>
                        {parsedTrade.top_goods && parsedTrade.top_goods.length > 0 && (
                          <div>
                            <p className="mb-2 text-xs font-medium text-slate-400">Top Goods</p>
                            <div className="flex flex-wrap gap-1.5">
                              {parsedTrade.top_goods.map((g) => (
                                <Badge key={g} variant="secondary" className="rounded-full bg-slate-800/90 px-2.5 py-0.5 text-xs text-slate-200">
                                  {g}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {parsedTrade.trade_agreements && parsedTrade.trade_agreements.length > 0 && (
                          <div>
                            <p className="mb-2 text-xs font-medium text-slate-400">Trade Agreements</p>
                            <div className="flex flex-wrap gap-1.5">
                              {parsedTrade.trade_agreements.map((ag) => (
                                <Badge key={ag} variant="outline" className="rounded-full border-teal-500/40 bg-teal-500/10 px-2.5 py-0.5 text-xs text-teal-300">
                                  {ag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </section>

                      <section className="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20">
                        <div className="flex items-center gap-2.5 border-b border-slate-800/70 pb-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                            <Shield className="h-3.5 w-3.5" />
                          </span>
                          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                            Defence Cooperation
                          </h2>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-slate-400">Agreements</p>
                            <div className="flex flex-wrap gap-1.5">
                              {(parsedDefence.agreements || []).length > 0
                                ? parsedDefence.agreements!.map((item) => (
                                  <Badge key={item} variant="secondary" className="rounded-full bg-slate-800/90 px-2.5 py-0.5 text-xs text-slate-200">
                                    {item}
                                  </Badge>
                                ))
                                : <span className="text-xs text-slate-500">—</span>}
                            </div>
                          </div>
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-slate-400">Joint Exercises</p>
                            <div className="flex flex-wrap gap-1.5">
                              {(parsedDefence.joint_exercises || []).length > 0
                                ? parsedDefence.joint_exercises!.map((item) => (
                                  <Badge key={item} variant="outline" className="rounded-full border-slate-700 bg-slate-800/50 px-2.5 py-0.5 text-xs text-slate-200">
                                    {item}
                                  </Badge>
                                ))
                                : <span className="text-xs text-slate-500">—</span>}
                            </div>
                          </div>
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-slate-400">Arms Transfers</p>
                            <div className="flex flex-wrap gap-1.5">
                              {(parsedDefence.arms_transfers || []).length > 0
                                ? parsedDefence.arms_transfers!.map((item) => (
                                  <Badge key={item} variant="secondary" className="rounded-full bg-slate-800/90 px-2.5 py-0.5 text-xs text-slate-200">
                                    {item}
                                  </Badge>
                                ))
                                : <span className="text-xs text-slate-500">—</span>}
                            </div>
                          </div>
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-slate-400">Bases</p>
                            <div className="flex flex-wrap gap-1.5">
                              {(parsedDefence.bases || []).length > 0
                                ? parsedDefence.bases!.map((item) => (
                                  <Badge key={item} variant="outline" className="rounded-full border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-xs text-teal-300">
                                    {item}
                                  </Badge>
                                ))
                                : <span className="text-xs text-slate-500">—</span>}
                            </div>
                          </div>
                        </div>
                      </section>
                    </div>

                    {/* Diplomacy & Strategic Partnership */}
                    <div className="grid gap-6 lg:grid-cols-2">
                      <section className="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20">
                        <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">
                          <h2 className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wider text-slate-200">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                              <Building2 className="h-3.5 w-3.5" />
                            </span>
                            Diplomatic Relations
                          </h2>
                          {parsedDiplomatic.established_year && (
                            <Badge variant="outline" className="rounded-full border-slate-700 bg-slate-800/80 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                              Est. {parsedDiplomatic.established_year}
                            </Badge>
                          )}
                        </div>
                        {parsedDiplomatic.current_status && (
                          <p className="text-sm font-medium text-teal-300">
                            {parsedDiplomatic.current_status}
                          </p>
                        )}
                        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
                          <div>
                            <span className="text-slate-400">{a} Embassy in {b}</span>
                            <p className="mt-0.5 font-semibold text-white">
                              {parsedDiplomatic.embassies?.a_in_b || '—'}
                            </p>
                          </div>
                          <div>
                            <span className="text-slate-400">{b} Embassy in {a}</span>
                            <p className="mt-0.5 font-semibold text-white">
                              {parsedDiplomatic.embassies?.b_in_a || '—'}
                            </p>
                          </div>
                        </div>
                        {parsedDiplomatic.consulates && parsedDiplomatic.consulates.length > 0 && (
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-slate-400">Consulates</p>
                            <div className="flex flex-wrap gap-1.5">
                              {parsedDiplomatic.consulates.map((c) => (
                                <Badge key={c} variant="secondary" className="text-xs">
                                  {c}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </section>

                      <section className="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20">
                        <div className="flex items-center justify-between border-b border-slate-800/70 pb-3">
                          <h2 className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wider text-slate-200">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                              <Handshake className="h-3.5 w-3.5" />
                            </span>
                            Strategic Partnership
                          </h2>
                          {parsedStrategic.since_year && (
                            <Badge variant="outline" className="rounded-full border-slate-700 bg-slate-800/80 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                              Since {parsedStrategic.since_year}
                            </Badge>
                          )}
                        </div>
                        {parsedStrategic.level && (
                          <p className="text-sm font-medium text-white">
                            {parsedStrategic.level}
                          </p>
                        )}
                        {parsedStrategic.frameworks && parsedStrategic.frameworks.length > 0 && (
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-slate-400">Frameworks</p>
                            <div className="flex flex-wrap gap-1.5">
                              {parsedStrategic.frameworks.map((fw) => (
                                <Badge key={fw} variant="outline" className="rounded-full border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs text-cyan-300">
                                  {fw}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {parsedStrategic.summits && parsedStrategic.summits.length > 0 && (
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-slate-400">Recent Summits</p>
                            <div className="flex flex-wrap gap-1.5">
                              {parsedStrategic.summits.map((s) => (
                                <Badge key={s} variant="secondary" className="rounded-full bg-slate-800/90 px-2.5 py-0.5 text-xs text-slate-200">
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </section>
                    </div>

                    {/* Political Tensions & Border Disputes */}
                    <div className="grid gap-6 lg:grid-cols-2">
                      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
                            <AlertTriangle className="h-4 w-4 text-amber-400" />
                            Political Tensions
                          </h2>
                          {parsedTensions.level && (
                            <Badge
                              variant="outline"
                              className={`rounded-full px-2.5 py-0.5 capitalize text-xs ${parsedTensions.level === 'low' || parsedTensions.level === 'none'
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                                : parsedTensions.level === 'moderate'
                                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                                  : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                                }`}
                            >
                              Level: {parsedTensions.level}
                            </Badge>
                          )}
                        </div>
                        <div>
                          <p className="mb-1.5 text-xs font-medium text-slate-400">Recent Issues</p>
                          {(parsedTensions.recent_issues || []).length > 0 ? (
                            <ul className="list-disc space-y-1 pl-4 text-sm text-slate-200">
                              {parsedTensions.recent_issues!.map((issue) => (
                                <li key={issue}>{issue}</li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs text-slate-500">None reported</p>
                          )}
                        </div>
                      </section>

                      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
                            <Globe className="h-4 w-4 text-teal-400" />
                            Border Disputes
                          </h2>
                          <Badge
                            variant="outline"
                            className={`rounded-full px-2.5 py-0.5 text-xs ${parsedBorders.has_dispute
                              ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                              : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                              }`}
                          >
                            {parsedBorders.has_dispute ? 'Active Dispute' : 'No Dispute'}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-300">
                          Status: <span className="font-medium text-white">{parsedBorders.status || 'None'}</span>
                        </p>
                        {parsedBorders.last_incident && (
                          <p className="text-xs text-slate-400">
                            Last incident: {parsedBorders.last_incident}
                          </p>
                        )}
                      </section>
                    </div>

                    {/* Treaties & Historical Developments */}
                    <div className="grid items-start gap-4 lg:grid-cols-2">
                      <section className="space-y-3 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-xl shadow-black/20">
                        <div className="flex items-center gap-2 border-b border-slate-800/70 pb-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-teal-500/20 bg-teal-500/10 text-teal-400">
                            <FileText className="h-3.5 w-3.5" />
                          </span>
                          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                            Key Treaties ({parsedTreaties.length})
                          </h2>
                        </div>
                        {parsedTreaties.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow className="border-slate-800 hover:bg-transparent">
                                <TableHead className="h-8 text-[11px] text-slate-400">Treaty Name</TableHead>
                                <TableHead className="h-8 text-[11px] text-slate-400">Year</TableHead>
                                <TableHead className="h-8 text-[11px] text-slate-400">Type</TableHead>
                                <TableHead className="h-8 text-[11px] text-slate-400">Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {parsedTreaties.map((t, idx) => (
                                <TableRow key={`${t.name}-${idx}`} className="border-slate-800/80">
                                  <TableCell className="py-2 text-xs font-medium text-white">{t.name || '—'}</TableCell>
                                  <TableCell className="py-2 font-mono text-xs text-slate-300">{t.year || '—'}</TableCell>
                                  <TableCell className="py-2">
                                    <Badge variant="secondary" className="rounded-full bg-slate-800/90 px-2 py-0 text-[11px] capitalize text-slate-200">
                                      {t.type || '—'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="py-2">
                                    <Badge variant="outline" className="rounded-full border-emerald-500/40 bg-emerald-500/10 px-2 py-0 text-[11px] capitalize text-emerald-300">
                                      {t.status || '—'}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : (
                          <p className="text-xs text-slate-500">No treaties recorded.</p>
                        )}
                      </section>

                      <section className="space-y-3 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-xl shadow-black/20">
                        <div className="flex items-center gap-2 border-b border-slate-800/70 pb-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-teal-500/20 bg-teal-500/10 text-teal-400">
                            <History className="h-3.5 w-3.5" />
                          </span>
                          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                            Historical Developments ({parsedHistory.length})
                          </h2>
                        </div>
                        {parsedHistory.length > 0 ? (
                          <div className="space-y-1.5">
                            {parsedHistory.map((item, idx) => (
                              <div
                                key={`${item.year}-${idx}`}
                                className="flex items-start gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5"
                              >
                                <Badge variant="outline" className="h-fit shrink-0 rounded-full border-teal-500/40 bg-teal-500/10 px-2 py-0 font-mono text-[11px] text-teal-300">
                                  {item.year || '—'}
                                </Badge>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-white">{item.event}</p>
                                  {item.impact && (
                                    <p className="mt-0.5 text-[11px] text-slate-400">{item.impact}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">No historical developments recorded.</p>
                        )}
                      </section>
                    </div>
                  </div>
                ) : (
                  /* EDIT MODE */
                  <>
                    <Tabs defaultValue="overview" className="flex w-full flex-col gap-5">
                      <TabsList className="inline-flex h-auto w-fit max-w-full flex-wrap items-center gap-1 rounded-xl border border-slate-800/80 bg-slate-900/80 p-1">
                        <TabsTrigger
                          value="overview"
                          className="h-8 gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-400 transition-colors hover:text-slate-200 data-[state=active]:bg-teal-600 data-[state=active]:text-white data-[state=active]:shadow-sm"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Overview
                        </TabsTrigger>
                        <TabsTrigger
                          value="trade"
                          className="h-8 gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-400 transition-colors hover:text-slate-200 data-[state=active]:bg-teal-600 data-[state=active]:text-white data-[state=active]:shadow-sm"
                        >
                          <TrendingUp className="h-3.5 w-3.5" />
                          Trade &amp; Defence
                        </TabsTrigger>
                        <TabsTrigger
                          value="diplomacy"
                          className="h-8 gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-400 transition-colors hover:text-slate-200 data-[state=active]:bg-teal-600 data-[state=active]:text-white data-[state=active]:shadow-sm"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          Diplomacy
                        </TabsTrigger>
                        <TabsTrigger
                          value="tensions"
                          className="h-8 gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-400 transition-colors hover:text-slate-200 data-[state=active]:bg-teal-600 data-[state=active]:text-white data-[state=active]:shadow-sm"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Tensions &amp; Borders
                        </TabsTrigger>
                        <TabsTrigger
                          value="treaties"
                          className="h-8 gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-400 transition-colors hover:text-slate-200 data-[state=active]:bg-teal-600 data-[state=active]:text-white data-[state=active]:shadow-sm"
                        >
                          <History className="h-3.5 w-3.5" />
                          Treaties &amp; History
                        </TabsTrigger>
                      </TabsList>

                      {/* Overview Tab */}
                      <TabsContent
                        value="overview"
                        className="w-full space-y-6 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm data-[state=inactive]:hidden"
                      >
                        <div className="grid gap-6 md:grid-cols-2 md:items-start">
                          <div className="space-y-2.5">
                            <Label htmlFor="rel-status" className="text-xs font-medium uppercase tracking-wider text-slate-400">
                              Relationship Status
                            </Label>
                            <Select value={status} onValueChange={setStatus}>
                              <SelectTrigger
                                id="rel-status"
                                className="h-11 w-full rounded-xl border-slate-700/80 bg-slate-950/80 capitalize transition-colors focus:border-teal-500/60 focus:ring-teal-500/20"
                              >
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent className="border-slate-700 bg-slate-900 text-slate-100 shadow-xl">
                                {STATUS_OPTIONS.map((opt) => (
                                  <SelectItem
                                    key={opt}
                                    value={opt}
                                    className="capitalize"
                                  >
                                    {opt.replace(/_/g, ' ')}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2.5">
                            <Label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                              Bilateral Trade Snapshot
                            </Label>
                            <div className="grid h-11 grid-cols-3 gap-2">
                              <div className="flex items-center justify-between rounded-xl border border-slate-700/70 bg-slate-800/40 px-3">
                                <span className="text-[11px] font-medium text-slate-400">Total</span>
                                <span className="font-mono text-xs font-bold text-white">
                                  {formatUsd(parsedTrade.total_usd)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between rounded-xl border border-teal-500/25 bg-teal-500/10 px-3">
                                <span className="flex items-center gap-1 text-[11px] font-medium text-teal-200/80">
                                  {a} <ArrowRight className="h-3 w-3 text-teal-400" /> {b}
                                </span>
                                <span className="font-mono text-xs font-bold text-teal-300">
                                  {formatUsd(parsedTrade.exports_a_to_b)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3">
                                <span className="flex items-center gap-1 text-[11px] font-medium text-cyan-200/80">
                                  {b} <ArrowRight className="h-3 w-3 text-cyan-400" /> {a}
                                </span>
                                <span className="font-mono text-xs font-bold text-cyan-300">
                                  {formatUsd(parsedTrade.exports_b_to_a)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <Separator className="bg-slate-800/80" />

                        <div className="space-y-2.5">
                          <Label htmlFor="rel-summary" className="text-xs font-medium uppercase tracking-wider text-slate-400">
                            Relationship Summary
                          </Label>
                          <Textarea
                            id="rel-summary"
                            rows={7}
                            className="w-full rounded-xl border-slate-700/80 bg-slate-950/80 p-3.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                            value={relationshipSummary}
                            onChange={(e) => setRelationshipSummary(e.target.value)}
                            placeholder="Bilateral relationship overview…"
                          />
                        </div>
                      </TabsContent>

                      {/* Trade & Defence Tab */}
                      <TabsContent
                        value="trade"
                        className="grid w-full items-stretch gap-6 md:grid-cols-2 data-[state=inactive]:hidden"
                      >
                        <div className="flex h-full flex-col space-y-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
                          <div className="flex items-center gap-2.5 border-b border-slate-800/70 pb-3.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                              <TrendingUp className="h-4 w-4" />
                            </span>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                              Trade Relations
                            </h3>
                          </div>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor="trade-year" className="text-xs font-medium text-slate-300">
                                Year
                              </Label>
                              <div className="relative">
                                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                                <Input
                                  id="trade-year"
                                  type="number"
                                  placeholder="e.g. 2024"
                                  className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 pl-8 font-mono text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                  value={parsedTrade.year ?? ''}
                                  onChange={(e) =>
                                    updateTradeField({
                                      year: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="trade-total" className="text-xs font-medium text-slate-300">
                                  Total Trade (USD)
                                </Label>
                                <Badge variant="outline" className="rounded-full border-teal-500/30 bg-teal-500/10 font-mono text-[10px] text-teal-300">
                                  {formatUsd(parsedTrade.total_usd)}
                                </Badge>
                              </div>
                              <div className="relative">
                                <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-teal-400/80" />
                                <Input
                                  id="trade-total"
                                  type="number"
                                  placeholder="0"
                                  className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 pl-8 font-mono text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                  value={parsedTrade.total_usd ?? ''}
                                  onChange={(e) =>
                                    updateTradeField({
                                      total_usd: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="trade-a-to-b" className="flex items-center gap-1 text-xs font-medium text-slate-300">
                                  Exports {a} <ArrowRight className="h-3 w-3 text-teal-400" /> {b}
                                </Label>
                                <Badge variant="outline" className="rounded-full border-teal-500/30 bg-teal-500/10 font-mono text-[10px] text-teal-300">
                                  {formatUsd(parsedTrade.exports_a_to_b)}
                                </Badge>
                              </div>
                              <div className="relative">
                                <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-teal-400/80" />
                                <Input
                                  id="trade-a-to-b"
                                  type="number"
                                  placeholder="0"
                                  className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 pl-8 font-mono text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                  value={parsedTrade.exports_a_to_b ?? ''}
                                  onChange={(e) =>
                                    updateTradeField({
                                      exports_a_to_b: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="trade-b-to-a" className="flex items-center gap-1 text-xs font-medium text-slate-300">
                                  Exports {b} <ArrowRight className="h-3 w-3 text-cyan-400" /> {a}
                                </Label>
                                <Badge variant="outline" className="rounded-full border-cyan-500/30 bg-cyan-500/10 font-mono text-[10px] text-cyan-300">
                                  {formatUsd(parsedTrade.exports_b_to_a)}
                                </Badge>
                              </div>
                              <div className="relative">
                                <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-400/80" />
                                <Input
                                  id="trade-b-to-a"
                                  type="number"
                                  placeholder="0"
                                  className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 pl-8 font-mono text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                  value={parsedTrade.exports_b_to_a ?? ''}
                                  onChange={(e) =>
                                    updateTradeField({
                                      exports_b_to_a: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                  }
                                />
                              </div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="trade-goods" className="text-xs font-medium text-slate-300">
                              Top Goods (comma-separated)
                            </Label>
                            <Input
                              id="trade-goods"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedTrade.top_goods || []).join(', ')}
                              onChange={(e) =>
                                updateTradeField({ top_goods: splitCsv(e.target.value) })
                              }
                              placeholder="Automobiles, Aerospace, Machinery"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="trade-agreements" className="text-xs font-medium text-slate-300">
                              Trade Agreements (comma-separated)
                            </Label>
                            <Input
                              id="trade-agreements"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedTrade.trade_agreements || []).join(', ')}
                              onChange={(e) =>
                                updateTradeField({ trade_agreements: splitCsv(e.target.value) })
                              }
                              placeholder="EU Single Market"
                            />
                          </div>
                        </div>

                        <div className="flex h-full flex-col space-y-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
                          <div className="flex items-center gap-2.5 border-b border-slate-800/70 pb-3.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                              <Shield className="h-4 w-4" />
                            </span>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                              Defence Cooperation
                            </h3>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="def-agreements" className="text-xs font-medium text-slate-300">
                              Agreements (comma-separated)
                            </Label>
                            <Input
                              id="def-agreements"
                              placeholder="e.g. Aachen Treaty, FCAS"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedDefence.agreements || []).join(', ')}
                              onChange={(e) =>
                                updateDefenceField({ agreements: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="def-exercises" className="text-xs font-medium text-slate-300">
                              Joint Exercises (comma-separated)
                            </Label>
                            <Input
                              id="def-exercises"
                              placeholder="e.g. Franco-German Brigade, Orion"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedDefence.joint_exercises || []).join(', ')}
                              onChange={(e) =>
                                updateDefenceField({ joint_exercises: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="def-arms" className="text-xs font-medium text-slate-300">
                              Arms Transfers (comma-separated)
                            </Label>
                            <Input
                              id="def-arms"
                              placeholder="e.g. Eurocopter Tiger, NH90"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedDefence.arms_transfers || []).join(', ')}
                              onChange={(e) =>
                                updateDefenceField({ arms_transfers: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="def-bases" className="text-xs font-medium text-slate-300">
                              Bases (comma-separated)
                            </Label>
                            <Input
                              id="def-bases"
                              placeholder="e.g. Franco-German Brigade (Mullheim)"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedDefence.bases || []).join(', ')}
                              onChange={(e) =>
                                updateDefenceField({ bases: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                        </div>
                      </TabsContent>

                      {/* Diplomacy & Strategic Partnership Tab */}
                      <TabsContent
                        value="diplomacy"
                        className="grid w-full items-stretch gap-6 md:grid-cols-2 data-[state=inactive]:hidden"
                      >
                        <div className="flex h-full flex-col space-y-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
                          <div className="flex items-center gap-2.5 border-b border-slate-800/70 pb-3.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                              <Building2 className="h-4 w-4" />
                            </span>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                              Diplomatic Relations
                            </h3>
                          </div>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor="dip-year" className="text-xs font-medium text-slate-300">
                                Established Year
                              </Label>
                              <div className="relative">
                                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                                <Input
                                  id="dip-year"
                                  type="number"
                                  placeholder="e.g. 1950"
                                  className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 pl-8 font-mono text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                  value={parsedDiplomatic.established_year ?? ''}
                                  onChange={(e) =>
                                    updateDiplomaticField({
                                      established_year: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="dip-status" className="text-xs font-medium text-slate-300">
                                Current Status
                              </Label>
                              <Input
                                id="dip-status"
                                placeholder="e.g. Core EU/NATO Allies"
                                className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                value={parsedDiplomatic.current_status ?? ''}
                                onChange={(e) =>
                                  updateDiplomaticField({ current_status: e.target.value })
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="dip-emb-a" className="text-xs font-medium text-slate-300">
                                {a} Embassy in {b}
                              </Label>
                              <Input
                                id="dip-emb-a"
                                placeholder="City"
                                className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                value={parsedDiplomatic.embassies?.a_in_b ?? ''}
                                onChange={(e) =>
                                  updateDiplomaticField({
                                    embassies: {
                                      ...parsedDiplomatic.embassies,
                                      a_in_b: e.target.value,
                                    },
                                  })
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="dip-emb-b" className="text-xs font-medium text-slate-300">
                                {b} Embassy in {a}
                              </Label>
                              <Input
                                id="dip-emb-b"
                                placeholder="City"
                                className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                value={parsedDiplomatic.embassies?.b_in_a ?? ''}
                                onChange={(e) =>
                                  updateDiplomaticField({
                                    embassies: {
                                      ...parsedDiplomatic.embassies,
                                      b_in_a: e.target.value,
                                    },
                                  })
                                }
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="dip-consulates" className="text-xs font-medium text-slate-300">
                              Consulates (comma-separated)
                            </Label>
                            <Input
                              id="dip-consulates"
                              placeholder="e.g. Lyon, Marseille, Munich"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedDiplomatic.consulates || []).join(', ')}
                              onChange={(e) =>
                                updateDiplomaticField({ consulates: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                        </div>

                        <div className="flex h-full flex-col space-y-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
                          <div className="flex items-center gap-2.5 border-b border-slate-800/70 pb-3.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                              <Handshake className="h-4 w-4" />
                            </span>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                              Strategic Partnership
                            </h3>
                          </div>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor="strat-level" className="text-xs font-medium text-slate-300">
                                Partnership Level
                              </Label>
                              <Input
                                id="strat-level"
                                placeholder="e.g. Treaty-Bound Strategic Alliance"
                                className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                value={parsedStrategic.level ?? ''}
                                onChange={(e) =>
                                  updateStrategicField({ level: e.target.value })
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="strat-year" className="text-xs font-medium text-slate-300">
                                Since Year
                              </Label>
                              <div className="relative">
                                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                                <Input
                                  id="strat-year"
                                  type="number"
                                  placeholder="e.g. 1963"
                                  className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 pl-8 font-mono text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                                  value={parsedStrategic.since_year ?? ''}
                                  onChange={(e) =>
                                    updateStrategicField({
                                      since_year: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                  }
                                />
                              </div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="strat-frameworks" className="text-xs font-medium text-slate-300">
                              Frameworks (comma-separated)
                            </Label>
                            <Input
                              id="strat-frameworks"
                              placeholder="e.g. EU, NATO"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedStrategic.frameworks || []).join(', ')}
                              onChange={(e) =>
                                updateStrategicField({ frameworks: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="strat-summits" className="text-xs font-medium text-slate-300">
                              Summits (comma-separated)
                            </Label>
                            <Input
                              id="strat-summits"
                              placeholder="e.g. 2023 Paris, 2024 Meseberg"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedStrategic.summits || []).join(', ')}
                              onChange={(e) =>
                                updateStrategicField({ summits: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                        </div>
                      </TabsContent>

                      {/* Tensions & Border Disputes Tab */}
                      <TabsContent
                        value="tensions"
                        className="grid w-full items-stretch gap-6 md:grid-cols-2 data-[state=inactive]:hidden"
                      >
                        <div className="flex h-full flex-col space-y-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
                          <div className="flex items-center gap-2.5 border-b border-slate-800/70 pb-3.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-400">
                              <AlertTriangle className="h-4 w-4" />
                            </span>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                              Political Tensions
                            </h3>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="ten-level" className="text-xs font-medium text-slate-300">
                              Tension Level
                            </Label>
                            <Select
                              value={parsedTensions.level || 'low'}
                              onValueChange={(val) => updateTensionsField({ level: val })}
                            >
                              <SelectTrigger
                                id="ten-level"
                                className="h-10 w-full rounded-xl border-slate-700/80 bg-slate-950/80 capitalize transition-colors focus:border-teal-500/60 focus:ring-teal-500/20"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="border-slate-700 bg-slate-900 text-slate-100 shadow-xl">
                                {['none', 'low', 'moderate', 'high', 'critical'].map((lvl) => (
                                  <SelectItem key={lvl} value={lvl} className="capitalize">
                                    {lvl}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="ten-issues" className="text-xs font-medium text-slate-300">
                              Recent Issues (comma-separated)
                            </Label>
                            <Textarea
                              id="ten-issues"
                              rows={3}
                              placeholder="e.g. Energy policy, defense funding"
                              className="rounded-xl border-slate-700/80 bg-slate-950/80 p-3 text-sm leading-relaxed transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedTensions.recent_issues || []).join(', ')}
                              onChange={(e) =>
                                updateTensionsField({ recent_issues: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="ten-sanctions" className="text-xs font-medium text-slate-300">
                              Sanctions Imposed (comma-separated)
                            </Label>
                            <Input
                              id="ten-sanctions"
                              placeholder="None"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedTensions.sanctions_imposed || []).join(', ')}
                              onChange={(e) =>
                                updateTensionsField({ sanctions_imposed: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                        </div>

                        <div className="flex h-full flex-col space-y-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
                          <div className="flex items-center gap-2.5 border-b border-slate-800/70 pb-3.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                              <Globe className="h-4 w-4" />
                            </span>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                              Border Disputes
                            </h3>
                          </div>
                          <div className="flex items-center justify-between rounded-xl border border-slate-700/70 bg-slate-950/80 px-4 py-3">
                            <div className="space-y-0.5">
                              <Label htmlFor="border-has-dispute" className="cursor-pointer text-sm font-medium text-slate-200">
                                Has Active Border Dispute
                              </Label>
                              <p className="text-xs text-slate-500">
                                {parsedBorders.has_dispute ? 'Active territorial dispute' : 'No active dispute'}
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <Badge
                                variant="outline"
                                className={
                                  parsedBorders.has_dispute
                                    ? 'border-amber-500/40 bg-amber-500/10 text-[10px] text-amber-300'
                                    : 'border-slate-700 bg-slate-900 text-[10px] text-slate-400'
                                }
                              >
                                {parsedBorders.has_dispute ? 'Active' : 'None'}
                              </Badge>
                              <Switch
                                id="border-has-dispute"
                                className="data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-slate-700"
                                checked={Boolean(parsedBorders.has_dispute)}
                                onCheckedChange={(checked) =>
                                  updateBordersField({ has_dispute: checked })
                                }
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="border-status" className="text-xs font-medium text-slate-300">
                              Dispute Status
                            </Label>
                            <Input
                              id="border-status"
                              placeholder="e.g. None, Resolved, Ongoing"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={parsedBorders.status ?? ''}
                              onChange={(e) =>
                                updateBordersField({ status: e.target.value })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="border-areas" className="text-xs font-medium text-slate-300">
                              Disputed Areas (comma-separated)
                            </Label>
                            <Input
                              id="border-areas"
                              placeholder="None"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={(parsedBorders.disputed_areas || []).join(', ')}
                              onChange={(e) =>
                                updateBordersField({ disputed_areas: splitCsv(e.target.value) })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="border-incident" className="text-xs font-medium text-slate-300">
                              Last Incident
                            </Label>
                            <Input
                              id="border-incident"
                              placeholder="e.g. 2023 or None"
                              className="h-10 rounded-xl border-slate-700/80 bg-slate-950/80 text-sm transition-colors focus-visible:border-teal-500/60 focus-visible:ring-teal-500/20"
                              value={parsedBorders.last_incident ?? ''}
                              onChange={(e) =>
                                updateBordersField({
                                  last_incident: e.target.value || null,
                                })
                              }
                            />
                          </div>
                        </div>
                      </TabsContent>

                      {/* Treaties & Historical Developments Tab */}
                      <TabsContent
                        value="treaties"
                        className="grid w-full items-start gap-6 md:grid-cols-2 data-[state=inactive]:hidden"
                      >
                        {/* Treaties Structured Editor */}
                        <div className="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
                          <div className="flex items-center justify-between border-b border-slate-800/70 pb-3.5">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                                <FileText className="h-4 w-4" />
                              </span>
                              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                                Key Treaties ({parsedTreaties.length})
                              </h3>
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-full border-teal-500/40 bg-teal-500/10 px-3 text-xs font-medium text-teal-300 transition-colors hover:bg-teal-500/20"
                              onClick={() => {
                                const next = [
                                  ...parsedTreaties,
                                  { name: '', year: new Date().getFullYear(), type: 'strategic', status: 'active' },
                                ];
                                setTreatiesJson(JSON.stringify(next, null, 2));
                              }}
                            >
                              <Plus className="mr-1 h-3.5 w-3.5" />
                              Add Treaty
                            </Button>
                          </div>

                          <div className="space-y-3">
                            {parsedTreaties.length === 0 ? (
                              <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                                No treaties yet. Click &ldquo;Add Treaty&rdquo; to add one.
                              </p>
                            ) : (
                              parsedTreaties.map((t, idx) => (
                                <div
                                  key={idx}
                                  className="space-y-3 rounded-xl border border-slate-800/80 bg-slate-950/70 p-4 transition-colors hover:border-slate-700/80"
                                >
                                  <div className="flex items-end justify-between gap-2">
                                    <div className="flex-1 space-y-1">
                                      <span className="text-[11px] font-medium text-slate-400">Treaty Name</span>
                                      <Input
                                        placeholder="Treaty name"
                                        className="h-9 rounded-lg border-slate-700/80 bg-slate-900/80 text-sm transition-colors focus-visible:border-teal-500/60"
                                        value={t.name ?? ''}
                                        onChange={(e) => {
                                          const next = [...parsedTreaties];
                                          next[idx] = { ...t, name: e.target.value };
                                          setTreatiesJson(JSON.stringify(next, null, 2));
                                        }}
                                      />
                                    </div>
                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="ghost"
                                      className="h-9 w-9 shrink-0 rounded-lg text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                                      onClick={() => {
                                        const next = parsedTreaties.filter((_, i) => i !== idx);
                                        setTreatiesJson(JSON.stringify(next, null, 2));
                                      }}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  <div className="grid grid-cols-3 gap-2.5">
                                    <div className="space-y-1">
                                      <span className="text-[11px] font-medium text-slate-400">Year</span>
                                      <Input
                                        type="number"
                                        placeholder="Year"
                                        className="h-9 rounded-lg border-slate-700/80 bg-slate-900/80 font-mono text-xs transition-colors focus-visible:border-teal-500/60"
                                        value={t.year ?? ''}
                                        onChange={(e) => {
                                          const next = [...parsedTreaties];
                                          next[idx] = {
                                            ...t,
                                            year: e.target.value ? Number(e.target.value) : undefined,
                                          };
                                          setTreatiesJson(JSON.stringify(next, null, 2));
                                        }}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <span className="text-[11px] font-medium text-slate-400">Type</span>
                                      <Input
                                        placeholder="e.g. strategic"
                                        className="h-9 rounded-lg border-slate-700/80 bg-slate-900/80 text-xs transition-colors focus-visible:border-teal-500/60"
                                        value={t.type ?? ''}
                                        onChange={(e) => {
                                          const next = [...parsedTreaties];
                                          next[idx] = { ...t, type: e.target.value };
                                          setTreatiesJson(JSON.stringify(next, null, 2));
                                        }}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <span className="text-[11px] font-medium text-slate-400">Status</span>
                                      <Input
                                        placeholder="e.g. active"
                                        className="h-9 rounded-lg border-slate-700/80 bg-slate-900/80 text-xs transition-colors focus-visible:border-teal-500/60"
                                        value={t.status ?? ''}
                                        onChange={(e) => {
                                          const next = [...parsedTreaties];
                                          next[idx] = { ...t, status: e.target.value };
                                          setTreatiesJson(JSON.stringify(next, null, 2));
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        {/* Historical Developments Structured Editor */}
                        <div className="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-xl shadow-black/20 backdrop-blur-sm">
                          <div className="flex items-center justify-between border-b border-slate-800/70 pb-3.5">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                                <History className="h-4 w-4" />
                              </span>
                              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                                Historical Developments ({parsedHistory.length})
                              </h3>
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-full border-teal-500/40 bg-teal-500/10 px-3 text-xs font-medium text-teal-300 transition-colors hover:bg-teal-500/20"
                              onClick={() => {
                                const next = [
                                  ...parsedHistory,
                                  { year: new Date().getFullYear(), event: '', impact: '' },
                                ];
                                setHistoricalJson(JSON.stringify(next, null, 2));
                              }}
                            >
                              <Plus className="mr-1 h-3.5 w-3.5" />
                              Add Event
                            </Button>
                          </div>

                          <div className="space-y-3">
                            {parsedHistory.length === 0 ? (
                              <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                                No events yet. Click &ldquo;Add Event&rdquo; to add one.
                              </p>
                            ) : (
                              parsedHistory.map((item, idx) => (
                                <div
                                  key={idx}
                                  className="space-y-3 rounded-xl border border-slate-800/80 bg-slate-950/70 p-4 transition-colors hover:border-slate-700/80"
                                >
                                  <div className="flex items-end gap-2.5">
                                    <div className="w-24 shrink-0 space-y-1">
                                      <span className="text-[11px] font-medium text-slate-400">Year</span>
                                      <Input
                                        type="number"
                                        placeholder="Year"
                                        className="h-9 rounded-lg border-slate-700/80 bg-slate-900/80 font-mono text-xs transition-colors focus-visible:border-teal-500/60"
                                        value={item.year ?? ''}
                                        onChange={(e) => {
                                          const next = [...parsedHistory];
                                          next[idx] = {
                                            ...item,
                                            year: e.target.value ? Number(e.target.value) : undefined,
                                          };
                                          setHistoricalJson(JSON.stringify(next, null, 2));
                                        }}
                                      />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                      <span className="text-[11px] font-medium text-slate-400">Event Title</span>
                                      <Input
                                        placeholder="Event title"
                                        className="h-9 rounded-lg border-slate-700/80 bg-slate-900/80 text-sm transition-colors focus-visible:border-teal-500/60"
                                        value={item.event ?? ''}
                                        onChange={(e) => {
                                          const next = [...parsedHistory];
                                          next[idx] = { ...item, event: e.target.value };
                                          setHistoricalJson(JSON.stringify(next, null, 2));
                                        }}
                                      />
                                    </div>
                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="ghost"
                                      className="h-9 w-9 shrink-0 rounded-lg text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                                      onClick={() => {
                                        const next = parsedHistory.filter((_, i) => i !== idx);
                                        setHistoricalJson(JSON.stringify(next, null, 2));
                                      }}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  <div className="space-y-1">
                                    <span className="text-[11px] font-medium text-slate-400">Impact / Significance</span>
                                    <Input
                                      placeholder="Impact / significance"
                                      className="h-9 rounded-lg border-slate-700/80 bg-slate-900/80 text-xs transition-colors focus-visible:border-teal-500/60"
                                      value={item.impact ?? ''}
                                      onChange={(e) => {
                                        const next = [...parsedHistory];
                                        next[idx] = { ...item, impact: e.target.value };
                                        setHistoricalJson(JSON.stringify(next, null, 2));
                                      }}
                                    />
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                    <div className="sticky bottom-5 z-30 ml-auto flex w-fit items-center gap-2.5 rounded-full border border-teal-500/30 bg-slate-900/95 px-3.5 py-2 shadow-2xl shadow-black/80 ring-1 ring-white/10 backdrop-blur-md">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-9 rounded-full border-slate-700/80 bg-slate-950/80 px-4 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                        onClick={() => {
                          loadRelationship();
                          setMode('view');
                        }}
                        disabled={saving}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="h-9 rounded-full bg-teal-600 px-5 text-white shadow-md shadow-teal-950/50 transition-colors hover:bg-teal-500"
                        onClick={handleSave}
                        disabled={saving || loading}
                      >
                        <Save className="mr-1.5 h-3.5 w-3.5" />
                        {saving ? 'Saving…' : 'Save changes'}
                      </Button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
