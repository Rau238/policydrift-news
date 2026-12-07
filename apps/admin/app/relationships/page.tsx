'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { publicSiteOrigin } from '@/lib/site';
import { AdminSidebar } from '@/app/_components/AdminSidebar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  Copy,
  Download,
  Edit,
  ExternalLink,
  Eye,
  GitCompare,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';

interface RelationshipRow {
  country_a: string;
  country_b: string;
  country_a_name?: string;
  country_b_name?: string;
  country_a_name_en?: string;
  country_b_name_en?: string;
  country_a_flag?: string;
  country_b_flag?: string;
  country_a_flag_url?: string;
  country_b_flag_url?: string;
  status: string;
  bilateral_trade_usd?: number | null;
  trade_relations?: { total_usd?: number | null } | string | null;
  completeness?: number;
  data_completeness?: number;
  relationship_summary?: string | null;
  diplomatic_relations?: string | null;
  strategic_partnership?: string | null;
  defence_cooperation?: string | null;
  border_disputes?: string | null;
  political_tensions?: string | null;
  treaties?: string | null;
  historical_developments?: string | null;
  updated_at?: string;
}

type SortKey = 'pair' | 'status' | 'trade' | 'completeness' | 'updated_at';
type SortDir = 'asc' | 'desc';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

const STATUS_BADGE_VARIANT: Record<string, BadgeVariant> = {
  allied: 'default',
  friendly: 'secondary',
  strategic_partner: 'secondary',
  neutral: 'outline',
  competitive: 'outline',
  strained: 'secondary',
  hostile: 'destructive',
  sanctioned: 'destructive',
  at_war: 'destructive',
};

function formatDate(val?: string | null): string {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatUsd(val?: number | null): string {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return '—';
  const num = Number(val);
  if (num >= 1e12) return `$${(num / 1e12).toFixed(1)} T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(1)} B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)} M`;
  return `$${num.toLocaleString()}`;
}

function getTradeUsd(r: RelationshipRow): number | null {
  let raw: unknown = r.bilateral_trade_usd;
  if (raw === null || raw === undefined) {
    let parsed: Record<string, unknown> | null = null;
    if (typeof r.trade_relations === 'string') {
      try {
        const obj = JSON.parse(r.trade_relations);
        if (obj && typeof obj === 'object') parsed = obj as Record<string, unknown>;
      } catch {
        // Fallback: check if string contains a numeric dollar amount like "$120.5B" or "1200000000"
        const match = r.trade_relations.match(/\$?\s*([\d,.]+)\s*([TBMK])?/i);
        if (match) {
          const num = Number(match[1].replace(/,/g, ''));
          if (Number.isFinite(num)) {
            const unit = (match[2] || '').toUpperCase();
            const mult =
              unit === 'T' ? 1e12 : unit === 'B' ? 1e9 : unit === 'M' ? 1e6 : unit === 'K' ? 1e3 : 1;
            return num * mult;
          }
        }
      }
    } else if (typeof r.trade_relations === 'object' && r.trade_relations) {
      parsed = r.trade_relations as Record<string, unknown>;
    }

    if (parsed) {
      raw =
        parsed.total_usd ??
        parsed.bilateral_trade_usd ??
        parsed.trade_volume_usd ??
        parsed.annual_trade_usd ??
        parsed.volume_usd ??
        parsed.value_usd ??
        null;
      if (raw === null && parsed.exports_usd != null && parsed.imports_usd != null) {
        const exp = Number(parsed.exports_usd);
        const imp = Number(parsed.imports_usd);
        if (Number.isFinite(exp) && Number.isFinite(imp)) {
          raw = exp + imp;
        }
      }
    }
  }
  return raw !== null && raw !== undefined && Number.isFinite(Number(raw)) ? Number(raw) : null;
}

function computeCompleteness(r: RelationshipRow): number {
  const raw = r.data_completeness ?? r.completeness;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(100, Math.max(0, raw));
  }
  const fields = [
    r.relationship_summary,
    r.diplomatic_relations,
    r.strategic_partnership,
    r.defence_cooperation,
    r.trade_relations,
    r.border_disputes,
    r.political_tensions,
    r.treaties,
    r.historical_developments,
  ];
  const filled = fields.filter((f) => typeof f === 'string' && f.trim().length > 0).length;
  return (filled / fields.length) * 100;
}

interface CountryOption {
  code: string;
  name: string;
  flag_emoji?: string;
}

function CountrySearchSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  options: CountryOption[];
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = useMemo(
    () => options.find((c) => c.code === value),
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [options, query]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-700/80 bg-slate-950/80 px-3 text-sm text-white transition-colors hover:border-slate-600 focus:border-teal-500/60 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
      >
        <span className={selected ? 'truncate text-white' : 'truncate text-slate-400'}>
          {selected
            ? `${selected.flag_emoji ? `${selected.flag_emoji} ` : ''}${selected.name} (${selected.code})`
            : placeholder}
        </span>
        <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="border-b border-slate-800 p-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search country or ISO3..."
                  className="h-8 w-full rounded-md border border-slate-700/80 bg-slate-950 pl-8 pr-2.5 text-xs text-white placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none"
                />
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto p-1">
              {filtered.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-500">
                  No countries found
                </div>
              ) : (
                filtered.map((c) => {
                  const isSelected = c.code === value;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        onChange(c.code);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${isSelected
                        ? 'bg-teal-500/15 text-teal-300'
                        : 'text-slate-200 hover:bg-slate-800'
                        }`}
                    >
                      <span className="truncate">
                        {c.flag_emoji ? `${c.flag_emoji} ` : ''}
                        {c.name}{' '}
                        <span className="font-mono text-slate-400">({c.code})</span>
                      </span>
                      {isSelected && <Check className="ml-2 h-3.5 w-3.5 shrink-0 text-teal-400" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminRelationshipsListPage() {
  const router = useRouter();
  const [rows, setRows] = useState<RelationshipRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sortKey, setSortKey] = useState<SortKey>('updated_at');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  // Selection state for bulk actions
  const [selectedPairs, setSelectedPairs] = useState<string[]>([]);
  const [bulkSyncing, setBulkSyncing] = useState(false);

  // Create Relationship Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [countries, setCountries] = useState<Array<{ code: string; name: string; flag_emoji?: string }>>([]);
  const [newCountryA, setNewCountryA] = useState('');
  const [newCountryB, setNewCountryB] = useState('');
  const [newStatus, setNewStatus] = useState('neutral');
  const [newSummary, setNewSummary] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [modalPos, setModalPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (createOpen) setModalPos({ x: 0, y: 0 });
  }, [createOpen]);

  const startModalDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = modalPos.x;
    const origY = modalPos.y;

    const onMove = (ev: MouseEvent) => {
      setModalPos({
        x: origX + (ev.clientX - startX),
        y: origY + (ev.clientY - startY),
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  useEffect(() => {
    if (!createOpen || countries.length > 0) return;
    apiFetch(`${API_BASE}/api/countries?limit=250`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const raw = Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.countries)
            ? data.countries
            : Array.isArray(data)
              ? data
              : [];
        const list = raw
          .map((c: Record<string, unknown>) => ({
            code: String(c.code || c.iso_alpha3 || c.iso3 || '').trim(),
            name: String(c.name || c.name_en || c.code || c.iso_alpha3 || '').trim(),
            flag_emoji: typeof c.flag_emoji === 'string' ? c.flag_emoji : undefined,
          }))
          .filter((c: { code: string; name: string }) => c.code && c.name);
        setCountries(list);
      })
      .catch(() => setCountries([]));
  }, [createOpen, countries.length]);

  const handleCreateRelationship = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (!newCountryA || !newCountryB || newCountryA === newCountryB) {
      setCreateError('Please select two distinct countries.');
      return;
    }
    const canonicalA = newCountryA > newCountryB ? newCountryB : newCountryA;
    const canonicalB = newCountryA > newCountryB ? newCountryA : newCountryB;
    setCreating(true);
    try {
      const res = await apiFetch(`${API_BASE}/api/relationships`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country_a: canonicalA,
          country_b: canonicalB,
          status: newStatus,
          relationship_summary: newSummary.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || data?.error || `Failed (${res.status})`);
      }
      toast.success(`Created ${canonicalA}–${canonicalB} relationship`);
      setCreateOpen(false);
      setNewCountryA('');
      setNewCountryB('');
      setNewStatus('neutral');
      setNewSummary('');
      loadList();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create relationship');
    } finally {
      setCreating(false);
    }
  };

  // Re-sync modal state
  const [resyncTarget, setResyncTarget] = useState<{ a: string; b: string } | null>(null);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<{ a: string; b: string } | null>(null);

  const hasFilters = Boolean(statusFilter || search.trim() || region);

  const clearFilters = () => {
    setPage(1);
    setStatusFilter('');
    setSearch('');
    setRegion('');
  };

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (statusFilter) qs.set('status', statusFilter);
      if (search.trim()) qs.set('q', search.trim());
      if (region) qs.set('region', region);

      const res = await apiFetch(`${API_BASE}/api/relationships?${qs.toString()}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || data?.message || 'Failed to load relationships');
      }
      const list = Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.relationships)
          ? data.relationships
          : Array.isArray(data?.items)
            ? data.items
            : [];
      setRows(list);
      setTotal(Number(data?.meta?.total ?? data?.total ?? list.length ?? 0));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load relationships';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, search, region]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const sortedRows = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'pair') {
        cmp = `${a.country_a}-${a.country_b}`.localeCompare(`${b.country_a}-${b.country_b}`);
      } else if (sortKey === 'status') {
        cmp = (a.status || '').localeCompare(b.status || '');
      } else if (sortKey === 'trade') {
        cmp = (getTradeUsd(a) ?? -1) - (getTradeUsd(b) ?? -1);
      } else if (sortKey === 'completeness') {
        cmp = computeCompleteness(a) - computeCompleteness(b);
      } else if (sortKey === 'updated_at') {
        const ta = a.updated_at ? new Date(a.updated_at).getTime() : 0;
        const tb = b.updated_at ? new Date(b.updated_at).getTime() : 0;
        cmp = ta - tb;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleConfirmResync = async () => {
    if (!resyncTarget) return;
    try {
      const res = await apiFetch(
        `${API_BASE}/api/relationships/${resyncTarget.a}/${resyncTarget.b}/resync`,
        {
          method: 'POST',
          credentials: 'include',
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || data?.message || 'Failed to queue sync');
      }
      toast.success('Sync queued');
      setResyncTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to queue sync');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const pairSlug = `${deleteTarget.a}-${deleteTarget.b}`;
    try {
      const res = await apiFetch(`${API_BASE}/api/relationships/${pairSlug}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || data?.message || 'Failed to delete relationship');
      }
      toast.success('Deleted');
      setSelectedPairs((prev) => prev.filter((p) => p !== pairSlug));
      setDeleteTarget(null);
      await loadList();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete relationship');
    }
  };

  const handleCopyPairCode = async (pairSlug: string) => {
    try {
      await navigator.clipboard.writeText(pairSlug);
      toast.success(`Copied ${pairSlug}`);
    } catch {
      toast.error('Failed to copy pair code');
    }
  };

  const allRowSlugs = sortedRows.map((r) => `${r.country_a}-${r.country_b}`);
  const allSelectedOnPage =
    allRowSlugs.length > 0 && allRowSlugs.every((slug) => selectedPairs.includes(slug));

  const toggleSelectAll = () => {
    if (allSelectedOnPage) {
      setSelectedPairs((prev) => prev.filter((slug) => !allRowSlugs.includes(slug)));
    } else {
      setSelectedPairs((prev) => Array.from(new Set([...prev, ...allRowSlugs])));
    }
  };

  const toggleSelectRow = (pairSlug: string) => {
    setSelectedPairs((prev) =>
      prev.includes(pairSlug) ? prev.filter((p) => p !== pairSlug) : [...prev, pairSlug]
    );
  };

  const handleBulkResync = async () => {
    if (selectedPairs.length === 0) return;
    setBulkSyncing(true);
    let successCount = 0;
    let failCount = 0;
    try {
      await Promise.all(
        selectedPairs.map(async (slug) => {
          const [a, b] = slug.split('-');
          try {
            const res = await apiFetch(`${API_BASE}/api/relationships/${a}/${b}/resync`, {
              method: 'POST',
              credentials: 'include',
            });
            if (res.ok) successCount += 1;
            else failCount += 1;
          } catch {
            failCount += 1;
          }
        })
      );
      if (successCount > 0) {
        toast.success(`Sync queued for ${successCount} relationship${successCount > 1 ? 's' : ''}`);
      }
      if (failCount > 0) {
        toast.error(`Failed to queue sync for ${failCount} relationship${failCount > 1 ? 's' : ''}`);
      }
    } finally {
      setBulkSyncing(false);
    }
  };

  const handleBulkExport = () => {
    const selectedRows = rows.filter((r) =>
      selectedPairs.includes(`${r.country_a}-${r.country_b}`)
    );
    const blob = new Blob([JSON.stringify(selectedRows, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relationships-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${selectedRows.length} relationship${selectedRows.length > 1 ? 's' : ''}`);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const renderRowMenu = (r: RelationshipRow, pairSlug: string) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Row actions" className="h-8 w-8">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => router.push(`/relationships/${pairSlug}/edit?mode=edit`)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            window.open(
              `${publicSiteOrigin}/relationship/${pairSlug}`,
              '_blank',
              'noopener,noreferrer'
            )
          }
        >
          <Eye className="mr-2 h-4 w-4" />
          Preview public
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setResyncTarget({ a: r.country_a, b: r.country_b })}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Re-sync now
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <Download className="mr-2 h-4 w-4" />
          Duplicate pair
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleCopyPairCode(pairSlug)}>
          <Copy className="mr-2 h-4 w-4" />
          Copy pair code
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={() => {
            setDeleteConfirmText('');
            setDeleteTarget({ a: r.country_a, b: r.country_b });
          }}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete pair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) {
      return <ArrowUpDown size={12} className="ml-1.5 text-slate-500 opacity-60 transition-opacity group-hover:opacity-100" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp size={12} className="ml-1.5 text-teal-400" />
    ) : (
      <ArrowDown size={12} className="ml-1.5 text-teal-400" />
    );
  };

  const tableFilterBar = (
    <div className="flex flex-wrap items-center gap-3 border-b border-slate-800 bg-slate-900/80 px-4 py-3">
      <div className="relative min-w-[240px] flex-1">
        <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search country name or ISO3..."
          className="h-9 w-full rounded-lg border border-slate-700/80 bg-slate-950/80 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-teal-500/60 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
        />
      </div>
      <Select
        value={statusFilter || 'all'}
        onValueChange={(val) => {
          setPage(1);
          setStatusFilter(val === 'all' ? '' : val);
        }}
      >
        <SelectTrigger
          aria-label="Filter by status"
          className="h-9 w-44 rounded-lg border-slate-700/80 bg-slate-950/80 text-sm text-white transition-colors focus:border-teal-500/60 focus:ring-teal-500/20"
        >
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent className="border-slate-700 bg-slate-900 text-slate-100 shadow-xl">
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="allied">Allied</SelectItem>
          <SelectItem value="friendly">Friendly</SelectItem>
          <SelectItem value="strategic_partner">Strategic Partner</SelectItem>
          <SelectItem value="neutral">Neutral</SelectItem>
          <SelectItem value="competitive">Competitive</SelectItem>
          <SelectItem value="strained">Strained</SelectItem>
          <SelectItem value="hostile">Hostile</SelectItem>
          <SelectItem value="sanctioned">Sanctioned</SelectItem>
          <SelectItem value="at_war">At War</SelectItem>
        </SelectContent>
      </Select>
      <Select
        value={region || 'all'}
        onValueChange={(val) => {
          setPage(1);
          setRegion(val === 'all' ? '' : val);
        }}
      >
        <SelectTrigger
          aria-label="Filter by region"
          className="h-9 w-40 rounded-lg border-slate-700/80 bg-slate-950/80 text-sm text-white transition-colors focus:border-teal-500/60 focus:ring-teal-500/20"
        >
          <SelectValue placeholder="All Regions" />
        </SelectTrigger>
        <SelectContent className="border-slate-700 bg-slate-900 text-slate-100 shadow-xl">
          <SelectItem value="all">All Regions</SelectItem>
          <SelectItem value="Asia">Asia</SelectItem>
          <SelectItem value="Europe">Europe</SelectItem>
          <SelectItem value="Americas">Americas</SelectItem>
          <SelectItem value="Africa">Africa</SelectItem>
          <SelectItem value="Oceania">Oceania</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="flex min-h-full w-full flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-500/20 bg-teal-500/10 text-teal-400">
                <GitCompare size={20} />
              </span>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  Bilateral Relationships
                </h1>
                <p className="text-xs text-slate-400">
                  {total} geopolitical pairs indexed across treaties, trade, and timelines.
                </p>
              </div>
            </div>
            <Button
              onClick={() => setCreateOpen(true)}
              className="h-9 rounded-full bg-teal-600 px-4 text-xs font-medium text-white shadow-md shadow-teal-950/50 transition-colors hover:bg-teal-500"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              New Relationship
            </Button>
          </div>

          {/* Inline Error Card */}
          {error && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-rose-500/30 bg-rose-950/20 p-6 text-center">
              <AlertTriangle className="mb-2 h-6 w-6 text-rose-400" />
              <h3 className="text-sm font-semibold text-slate-100">Failed to load relationships</h3>
              <p className="mt-1 text-xs text-slate-400">{error}</p>
              <Button size="sm" variant="destructive" className="mt-4" onClick={loadList}>
                Retry
              </Button>
            </div>
          )}

          {/* Initial Loading Skeleton */}
          {loading && rows.length === 0 && !error && (
            <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
              {tableFilterBar}
              <Table>
                <TableHeader className="bg-slate-900/95">
                  <TableRow className="border-slate-800 hover:bg-transparent">
                    <TableHead className="w-10 px-4 py-3">
                      <Skeleton className="h-4 w-4 rounded bg-slate-800" />
                    </TableHead>
                    <TableHead className="px-4 py-3">
                      <Skeleton className="h-3.5 w-16 rounded bg-slate-800" />
                    </TableHead>
                    <TableHead className="w-40 px-4 py-3">
                      <Skeleton className="h-3.5 w-14 rounded bg-slate-800" />
                    </TableHead>
                    <TableHead className="w-36 px-4 py-3">
                      <Skeleton className="h-3.5 w-24 rounded bg-slate-800" />
                    </TableHead>
                    <TableHead className="w-44 px-4 py-3">
                      <Skeleton className="h-3.5 w-24 rounded bg-slate-800" />
                    </TableHead>
                    <TableHead className="w-36 px-4 py-3">
                      <Skeleton className="h-3.5 w-20 rounded bg-slate-800" />
                    </TableHead>
                    <TableHead className="w-36 px-4 py-3 text-right">
                      <Skeleton className="ml-auto h-3.5 w-14 rounded bg-slate-800" />
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-800/70">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <TableRow key={i} className="border-slate-800/80 hover:bg-transparent">
                      <TableCell className="px-4 py-3.5">
                        <Skeleton className="h-4 w-4 rounded bg-slate-800/70" />
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2 min-w-[160px]">
                            <Skeleton className="h-4 w-6 rounded bg-slate-800/70" />
                            <Skeleton className="h-4 w-24 rounded bg-slate-800/70" />
                          </div>
                          <Skeleton className="h-3.5 w-3.5 rounded bg-slate-800/50" />
                          <div className="flex items-center gap-2 min-w-[160px]">
                            <Skeleton className="h-4 w-6 rounded bg-slate-800/70" />
                            <Skeleton className="h-4 w-24 rounded bg-slate-800/70" />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <Skeleton className="h-6 w-20 rounded-full bg-slate-800/70" />
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <Skeleton className="h-4 w-16 rounded bg-slate-800/70" />
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-2 flex-1 rounded-full bg-slate-800/70" />
                          <Skeleton className="h-3.5 w-10 rounded bg-slate-800/70" />
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <Skeleton className="h-3.5 w-20 rounded bg-slate-800/70" />
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Skeleton className="h-7 w-7 rounded-lg bg-slate-800/70" />
                          <Skeleton className="h-7 w-7 rounded-lg bg-slate-800/70" />
                          <Skeleton className="h-7 w-7 rounded-lg bg-slate-800/70" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && sortedRows.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center">
              {hasFilters ? (
                <>
                  <Search className="mb-2 h-6 w-6 text-slate-400" />
                  <h3 className="text-sm font-semibold text-slate-100">No matches</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Try clearing filters or searching by a different country.
                  </p>
                  <Button size="sm" variant="outline" className="mt-4" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </>
              ) : (
                <>
                  <ExternalLink className="mb-2 h-6 w-6 text-slate-400" />
                  <h3 className="text-sm font-semibold text-slate-100">No relationships tracked yet</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Start by adding a bilateral relationship between two countries.
                  </p>
                  <Button
                    size="sm"
                    className="mt-4 rounded-full bg-teal-600 px-4 text-white hover:bg-teal-500"
                    onClick={() => setCreateOpen(true)}
                  >
                    Create relationship
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Table (Desktop) */}
          {sortedRows.length > 0 && (
            <>
              <div className="relative hidden md:flex md:flex-1 md:flex-col overflow-visible rounded-xl border border-slate-800 bg-slate-900/60">
                {tableFilterBar}
                {loading && (
                  <div className="h-0.5 w-full bg-teal-500 animate-pulse" />
                )}
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur">
                    <TableRow className="border-slate-800 hover:bg-transparent">
                      <TableHead className="w-10 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={allSelectedOnPage}
                          onChange={toggleSelectAll}
                          aria-label="Select all relationships on page"
                          className="h-4 w-4 rounded border-slate-700 bg-slate-950 text-teal-500 focus:ring-teal-500/40"
                        />
                      </TableHead>
                      <TableHead className="px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleSort('pair')}
                          className="group px-0 text-xs uppercase text-slate-400 hover:bg-transparent hover:text-white"
                        >
                          Pair <SortIcon col="pair" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-40 px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleSort('status')}
                          className="group px-0 text-xs uppercase text-slate-400 hover:bg-transparent hover:text-white"
                        >
                          Status <SortIcon col="status" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-36 px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleSort('trade')}
                          className="group px-0 text-xs uppercase text-slate-400 hover:bg-transparent hover:text-white"
                        >
                          Bilateral Trade <SortIcon col="trade" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-44 px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleSort('completeness')}
                          className="group px-0 text-xs uppercase text-slate-400 hover:bg-transparent hover:text-white"
                        >
                          Completeness <SortIcon col="completeness" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-36 px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleSort('updated_at')}
                          className="group px-0 text-xs uppercase text-slate-400 hover:bg-transparent hover:text-white"
                        >
                          Updated At <SortIcon col="updated_at" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-36 px-4 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody
                    className={`divide-y divide-slate-800/70 text-slate-200 transition-opacity ${loading ? 'opacity-60' : ''
                      }`}
                  >
                    {sortedRows.map((r) => {
                      const pairSlug = `${r.country_a}-${r.country_b}`;
                      const nameA = r.country_a_name_en || r.country_a_name || r.country_a;
                      const nameB = r.country_b_name_en || r.country_b_name || r.country_b;
                      const flagA = r.country_a_flag_url || r.country_a_flag;
                      const flagB = r.country_b_flag_url || r.country_b_flag;
                      const badgeVariant = STATUS_BADGE_VARIANT[r.status] || 'neutral';
                      const pct = computeCompleteness(r);
                      const barColor =
                        pct >= 80 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-rose-500';
                      const isSelected = selectedPairs.includes(pairSlug);
                      return (
                        <TableRow key={pairSlug} className="border-slate-800/80 hover:bg-slate-800/40 transition-colors">
                          <TableCell className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectRow(pairSlug)}
                              aria-label={`Select ${pairSlug}`}
                              className="h-4 w-4 rounded border-slate-700 bg-slate-950 text-teal-500 focus:ring-teal-500/40"
                            />
                          </TableCell>
                          <TableCell className="px-4 py-3 font-medium">
                            <Link
                              href={`/relationships/${pairSlug}/edit`}
                              className="flex items-center gap-3 text-white hover:text-teal-300 transition-colors"
                            >
                              <span className="inline-flex min-w-[175px] items-center gap-2">
                                {flagA ? (
                                  <img
                                    src={flagA}
                                    alt={r.country_a}
                                    className="h-4 w-6 shrink-0 rounded object-cover border border-slate-700"
                                  />
                                ) : (
                                  <span className="inline-flex h-4 w-6 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-800 font-mono text-[10px] text-slate-400">
                                    {r.country_a.slice(0, 2)}
                                  </span>
                                )}
                                <span className="truncate max-w-[130px]">{nameA}</span>
                                <span className="font-mono text-xs text-slate-400 shrink-0">({r.country_a})</span>
                              </span>
                              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                              <span className="inline-flex min-w-[175px] items-center gap-2">
                                {flagB ? (
                                  <img
                                    src={flagB}
                                    alt={r.country_b}
                                    className="h-4 w-6 shrink-0 rounded object-cover border border-slate-700"
                                  />
                                ) : (
                                  <span className="inline-flex h-4 w-6 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-800 font-mono text-[10px] text-slate-400">
                                    {r.country_b.slice(0, 2)}
                                  </span>
                                )}
                                <span className="truncate max-w-[130px]">{nameB}</span>
                                <span className="font-mono text-xs text-slate-400 shrink-0">({r.country_b})</span>
                              </span>
                            </Link>
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <Badge variant={badgeVariant} className="capitalize">
                              {(r.status || 'neutral').replace(/_/g, ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-3 font-mono text-xs text-slate-300">
                            {formatUsd(getTradeUsd(r))}
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center gap-2">
                                  <div className="h-2 flex-1 rounded-full bg-slate-800 overflow-hidden">
                                    <div
                                      className={`h-full transition-all ${barColor}`}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-slate-400 w-11 text-right">
                                    {pct.toFixed(1)}%
                                  </span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>{pct.toFixed(1)}% complete</TooltipContent>
                            </Tooltip>
                          </TableCell>
                          <TableCell className="px-4 py-3 text-xs text-slate-400">
                            {formatDate(r.updated_at)}
                          </TableCell>
                          <TableCell className="px-4 py-3 text-right">
                            <div className="inline-flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-teal-400 hover:bg-slate-800 hover:text-teal-300"
                                asChild
                              >
                                <Link href={`/relationships/${pairSlug}/edit`} aria-label={`View ${pairSlug}`}>
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-slate-300 hover:bg-slate-800 hover:text-white"
                                asChild
                              >
                                <Link href={`/relationships/${pairSlug}/edit?mode=edit`} aria-label={`Edit ${pairSlug}`}>
                                  <Edit className="h-4 w-4" />
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card Layout */}
              <div className={`space-y-3 md:hidden ${loading ? 'opacity-60' : ''}`}>
                {sortedRows.map((r) => {
                  const pairSlug = `${r.country_a}-${r.country_b}`;
                  const nameA = r.country_a_name_en || r.country_a_name || r.country_a;
                  const nameB = r.country_b_name_en || r.country_b_name || r.country_b;
                  const badgeVariant = STATUS_BADGE_VARIANT[r.status] || 'neutral';
                  const pct = computeCompleteness(r);
                  return (
                    <div
                      key={pairSlug}
                      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/relationships/${pairSlug}/edit`}
                          className="font-semibold text-white hover:text-teal-300"
                        >
                          {nameA} ({r.country_a}) ↔ {nameB} ({r.country_b})
                        </Link>
                        {renderRowMenu(r, pairSlug)}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Badge variant={badgeVariant} className="capitalize">
                          {(r.status || 'neutral').replace(/_/g, ' ')}
                        </Badge>
                        <span className="font-mono text-slate-300">{formatUsd(getTradeUsd(r))}</span>
                        <span className="text-slate-400">{pct.toFixed(1)}%</span>
                        <span className="text-slate-500 ml-auto">{formatDate(r.updated_at)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Page {page} of {totalPages} • Showing {sortedRows.length} of {total}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>

        {/* Sticky Bulk Actions Bar */}
        {selectedPairs.length > 0 && (
          <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900/95 px-5 py-3 shadow-2xl shadow-black/60 backdrop-blur-md">
            <span className="text-sm font-semibold text-white">
              {selectedPairs.length} selected
            </span>
            <div className="h-4 w-px bg-slate-700" />
            <Button
              size="sm"
              disabled={bulkSyncing}
              onClick={handleBulkResync}
            >
              <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${bulkSyncing ? 'animate-spin' : ''}`} />
              {bulkSyncing ? 'Queuing…' : 'Re-sync selected'}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleBulkExport}
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Export selected
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-xs text-slate-500 cursor-help px-1">
                  No bulk delete
                </span>
              </TooltipTrigger>
              <TooltipContent>
                Bulk delete is disabled because deleting relationships is too destructive. Delete pairs individually from row actions.
              </TooltipContent>
            </Tooltip>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedPairs([])}
            >
              Clear
            </Button>
          </div>
        )}
      </main>

      {/* Re-sync Confirm Modal */}
      <AlertDialog open={Boolean(resyncTarget)} onOpenChange={(open) => { if (!open) setResyncTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Re-sync this relationship?</AlertDialogTitle>
            <AlertDialogDescription>
              {resyncTarget
                ? `This will fetch the latest trade and UN vote data for ${resyncTarget.a}–${resyncTarget.b}. Existing manually-entered agreements are not overwritten.`
                : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmResync}>Re-sync</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Pair Confirm Modal */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete relationship permanently?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `This will remove the ${deleteTarget.a}–${deleteTarget.b} relationship, all timeline events, and metrics. Type ${deleteTarget.a}-${deleteTarget.b} to confirm.`
                : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteTarget && (
            <Input
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder={`${deleteTarget.a}-${deleteTarget.b}`}
            />
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={!deleteTarget || deleteConfirmText.trim() !== `${deleteTarget.a}-${deleteTarget.b}`}
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* New Relationship Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          style={{
            transform: `translate(calc(-50% + ${modalPos.x}px), calc(-50% + ${modalPos.y}px))`,
          }}
          className="border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl sm:max-w-xl"
        >
          <DialogHeader
            onMouseDown={startModalDrag}
            className="cursor-move select-none space-y-1.5 border-b border-slate-800/80 pb-4"
          >
            <DialogTitle className="flex items-center gap-2.5 text-lg font-semibold text-white">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-teal-500/20 bg-teal-500/10 text-teal-400">
                <GitCompare className="h-4 w-4" />
              </span>
              New Bilateral Relationship
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Select two countries to initialize a bilateral relationship record.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateRelationship} className="space-y-4 pt-3">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="block text-xs font-medium text-slate-300">Country A *</Label>
                <CountrySearchSelect
                  value={newCountryA}
                  onChange={setNewCountryA}
                  options={countries.filter((c) => c.code !== newCountryB)}
                  placeholder="Select Country A…"
                />
              </div>

              <div className="space-y-2">
                <Label className="block text-xs font-medium text-slate-300">Country B *</Label>
                <CountrySearchSelect
                  value={newCountryB}
                  onChange={setNewCountryB}
                  options={countries.filter((c) => c.code !== newCountryA)}
                  placeholder="Select Country B…"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="block text-xs font-medium text-slate-300">Initial Status</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger className="h-10 w-full rounded-lg border-slate-700/80 bg-slate-950/80 px-3 text-sm capitalize text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-50 border-slate-700 bg-slate-900 text-slate-100 shadow-xl">
                  {['allied', 'friendly', 'strategic_partner', 'neutral', 'competitive', 'strained', 'hostile'].map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="block text-xs font-medium text-slate-300">Relationship Summary</Label>
              <Textarea
                rows={4}
                placeholder="Brief summary of the bilateral relationship…"
                className="min-h-[96px] w-full resize-none rounded-lg border-slate-700/80 bg-slate-950/80 p-3 text-sm text-white placeholder:text-slate-500"
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
              />
            </div>

            {createError && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">
                {createError}
              </p>
            )}

            <DialogFooter className="flex items-center justify-end gap-3 border-t border-slate-800/80 pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 rounded-lg border-slate-700/80 bg-slate-950/80 px-4 text-slate-300 hover:bg-slate-800 hover:text-white"
                onClick={() => setCreateOpen(false)}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-9 rounded-lg bg-teal-600 px-5 text-white shadow-md shadow-teal-950/50 hover:bg-teal-500"
                disabled={creating || !newCountryA || !newCountryB || newCountryA === newCountryB}
              >
                {creating ? 'Creating…' : 'Create Relationship'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
