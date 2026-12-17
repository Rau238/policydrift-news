'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Ban,
  BookOpen,
  Building2,
  CheckCircle2,
  Edit3,
  GitCompare,
  Globe,
  Plus,
  Save,
  Search,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { AdminSidebar } from '@/app/_components/AdminSidebar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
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
import { apiFetch } from '@/lib/api';
import { completenessColor } from '@/lib/completeness';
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

const API_BASE = '';

interface CountryRow {
  code: string;
  code_alpha2: string | null;
  name_en: string;
  region: string | null;
  subregion: string | null;
  flag_url: string | null;
  is_active: number;
  data_completeness: number;
  is_complete?: boolean;
  completeness?: {
    missing?: string[];
    missingKeys?: string[];
  };
}

const REGIONS = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];

export default function AdminCountriesPage() {
  const [items, setItems] = useState<CountryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('__all__');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);
  const [completenessSort, setCompletenessSort] = useState<'asc' | 'desc' | null>(null);
  const [sortField, setSortField] = useState<
    'code' | 'name_en' | 'region' | 'subregion' | 'data_completeness' | 'is_active' | null
  >(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [togglingCode, setTogglingCode] = useState<string | null>(null);

  const handleToggleActive = async (country: CountryRow) => {
    const nextActive = !country.is_active;
    setTogglingCode(country.code);
    try {
      const res = await apiFetch(`/api/backend/countries/${country.code}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: nextActive }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((item) =>
            item.code === country.code ? { ...item, is_active: nextActive ? 1 : 0 } : item
          )
        );
      }
    } finally {
      setTogglingCode(null);
    }
  };
  const [deleteTarget, setDeleteTarget] = useState<{ code: string; name: string } | null>(null);

  // Country View & Quick Edit Panel state
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [panelTab, setPanelTab] = useState<
    'overview' | 'economy' | 'relationships' | 'organizations' | 'sources'
  >('overview');
  const [panelLoading, setPanelLoading] = useState(false);
  const [panelCountry, setPanelCountry] = useState<any>(null);
  const [panelRelationships, setPanelRelationships] = useState<any[]>([]);
  const [panelEditing, setPanelEditing] = useState(false);
  const [panelSaving, setPanelSaving] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});
  const [expandedPair, setExpandedPair] = useState<string | null>(null);

  const loadCountries = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '50' });
    if (search.trim()) params.set('search', search.trim());
    if (region && region !== '__all__') params.set('region', region);
    params.set('include_inactive', 'true');
    if (sortField) {
      params.set('sort', sortField);
      params.set('order', sortDir);
    } else if (completenessSort) {
      params.set('sort', 'data_completeness');
      params.set('order', completenessSort);
    }

    try {
      const r = await apiFetch(`/api/backend/countries?${params.toString()}`, {
        credentials: 'include',
      });
      const data = await r.json();
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(Number(data.total || 0));
    } catch {
      setItems([]);
      toast.error('Failed to load countries');
    } finally {
      setLoading(false);
    }
  }, [page, search, region, completenessSort, sortField, sortDir]);

  const displayedItems = useMemo(() => {
    if (!sortField) return items;
    return [...items].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'data_completeness') {
        cmp = (a.data_completeness || 0) - (b.data_completeness || 0);
      } else if (sortField === 'is_active') {
        cmp = (a.is_active ? 1 : 0) - (b.is_active ? 1 : 0);
      } else {
        const av = String(a[sortField] || '').toLowerCase();
        const bv = String(b[sortField] || '').toLowerCase();
        cmp = av.localeCompare(bv);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [items, sortField, sortDir]);

  const toggleSort = (
    field: 'code' | 'name_en' | 'region' | 'subregion' | 'data_completeness' | 'is_active'
  ) => {
    setPage(1);
    if (sortField !== field) {
      setSortField(field);
      setSortDir('asc');
      setCompletenessSort(field === 'data_completeness' ? 'asc' : null);
    } else if (sortDir === 'asc') {
      setSortDir('desc');
      setCompletenessSort(field === 'data_completeness' ? 'desc' : null);
    } else {
      setSortField(null);
      setCompletenessSort(null);
    }
  };

  const allDisplayedSelected =
    displayedItems.length > 0 && displayedItems.every((c) => selectedCodes.includes(c.code));

  const toggleSelectAll = () => {
    if (allDisplayedSelected) {
      setSelectedCodes([]);
    } else {
      setSelectedCodes(displayedItems.map((c) => c.code));
    }
  };

  const toggleSelectRow = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleBulkToggleActive = async (nextActive: boolean) => {
    if (selectedCodes.length === 0) return;
    setBulkUpdating(true);
    try {
      const res = await apiFetch('/api/backend/countries/bulk-status', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codes: selectedCodes, is_active: nextActive }),
      });
      if (!res.ok) {
        toast.error('Bulk update failed');
        return;
      }
      const data = await res.json();
      const updatedSet = new Set<string>(Array.isArray(data?.codes) ? data.codes : selectedCodes);
      setItems((prev) =>
        prev.map((item) =>
          updatedSet.has(item.code) ? { ...item, is_active: nextActive ? 1 : 0 } : item
        )
      );
      const count = Number(data?.updated ?? updatedSet.size);
      toast.success(
        `${nextActive ? 'Enabled' : 'Disabled'} ${count} ${count === 1 ? 'country' : 'countries'}`
      );
      setSelectedCodes([]);
    } catch {
      toast.error('Bulk update failed');
    } finally {
      setBulkUpdating(false);
    }
  };

  useEffect(() => {
    loadCountries();
  }, [loadCountries]);

  const openCountryPanel = async (code: string) => {
    setSelectedCode(code);
    setPanelTab('overview');
    setPanelEditing(false);
    setPanelLoading(true);
    try {
      const [cRes, rRes] = await Promise.all([
        apiFetch(`/api/backend/countries/${code}`, { credentials: 'include' }),
        apiFetch(`${API_BASE}/api/relationships?country=${code}&limit=100`, {
          credentials: 'include',
        }),
      ]);
      const cData = await cRes.json();
      setPanelCountry(cData);
      const p = cData?.profile || {};
      setEditForm({
        name_en: cData?.name_en || '',
        name_local: cData?.name_local || '',
        region: cData?.region || '',
        subregion: cData?.subregion || '',
        capital: p.capital || '',
        head_of_state: p.head_of_state || '',
        head_of_government: p.head_of_government || '',
        political_system: p.political_system || '',
        overview: p.overview || '',
      });
      if (rRes.ok) {
        const rData = await rRes.json();
        setPanelRelationships(Array.isArray(rData?.data) ? rData.data : []);
      } else {
        setPanelRelationships([]);
      }
    } catch {
      toast.error('Failed to load country details.');
    } finally {
      setPanelLoading(false);
    }
  };

  const handlePanelSave = async () => {
    if (!selectedCode) return;
    setPanelSaving(true);
    try {
      const r1 = await apiFetch(`/api/backend/countries/${selectedCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name_en: editForm.name_en,
          name_local: editForm.name_local,
          region: editForm.region,
          subregion: editForm.subregion,
        }),
      });
      if (!r1.ok) {
        const err1 = await r1.json().catch(() => ({}));
        throw new Error(
          err1?.error || err1?.message || `Failed to update country (${r1.status})`
        );
      }
      const r2 = await apiFetch(`/api/backend/countries/${selectedCode}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          capital: editForm.capital,
          head_of_state: editForm.head_of_state,
          head_of_government: editForm.head_of_government,
          political_system: editForm.political_system,
          overview: editForm.overview,
        }),
      });
      if (!r2.ok) {
        const err2 = await r2.json().catch(() => ({}));
        throw new Error(
          err2?.error || err2?.message || `Failed to update profile (${r2.status})`
        );
      }
      setPanelEditing(false);
      toast.success('Country updated successfully.');
      await openCountryPanel(selectedCode);
      await loadCountries();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setPanelSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const { code, name } = deleteTarget;
    setDeleteTarget(null);
    setDeletingCode(code);
    try {
      const res = await apiFetch(`/api/backend/countries/${code}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        toast.success(`Deleted ${name} (${code})`);
        await loadCountries();
      } else {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error || 'Failed to delete country');
      }
    } catch {
      toast.error('Failed to delete country');
    } finally {
      setDeletingCode(null);
    }
  };

  const formatLabel = (k: string) =>
    k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  const renderStructuredValue = (val: any): React.ReactNode => {
    if (val === null || val === undefined || val === '')
      return <span className="text-muted-foreground">—</span>;
    if (typeof val === 'boolean') return <span>{val ? 'Yes' : 'No'}</span>;
    if (typeof val === 'number')
      return <span className="font-mono">{val.toLocaleString()}</span>;
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        if (typeof parsed === 'object' && parsed !== null)
          return renderStructuredValue(parsed);
      } catch {
        // plain string
      }
      return <span>{val}</span>;
    }
    if (Array.isArray(val)) {
      if (val.length === 0)
        return <span className="text-muted-foreground">None</span>;
      if (typeof val[0] !== 'object' || val[0] === null) {
        return (
          <div className="flex flex-wrap gap-1.5">
            {val.map((item, i) => (
              <Badge key={i} variant="secondary">
                {String(item)}
              </Badge>
            ))}
          </div>
        );
      }
      return (
        <div className="space-y-2">
          {val.map((item, i) => (
            <div
              key={i}
              className="rounded-lg border border-border bg-muted/40 p-2.5 grid grid-cols-2 gap-2 text-xs"
            >
              {Object.entries(item).map(([k, v]) => (
                <div key={k}>
                  <span className="text-muted-foreground">{formatLabel(k)}: </span>
                  <span>{v === null || v === undefined ? '—' : String(v)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    }
    if (typeof val === 'object') {
      return (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {Object.entries(val).map(([k, v]) => (
            <div key={k} className="rounded-lg border border-border bg-muted/30 p-2.5">
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">
                {formatLabel(k)}
              </div>
              <div className="text-xs">{renderStructuredValue(v)}</div>
            </div>
          ))}
        </div>
      );
    }
    return <span>{String(val)}</span>;
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="w-full space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Globe className="text-teal-400" size={24} />
                Country Master Data
              </h1>
              <p className="text-sm text-slate-400">
                {total} countries indexed across geopolitical profiles
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" asChild className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700">
                <Link href="/countries/import">
                  <Upload className="mr-2 h-4 w-4" />
                  Import CSV
                </Link>
              </Button>
              <Button asChild className="bg-teal-600 text-white hover:bg-teal-500">
                <Link href="/countries/NEW/edit">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Country
                </Link>
              </Button>
            </div>
          </div>

          {/* Table & Integrated Filters */}
          <Card className="border-slate-800 bg-slate-900/60 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-950/40 px-4 py-3">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setPage(1);
                    setSearch(e.target.value);
                  }}
                  placeholder="Search by name or ISO code..."
                  className="h-9 rounded-xl border-slate-800 bg-slate-950/90 pl-9 text-sm text-white placeholder:text-slate-500 focus-visible:border-teal-500 focus-visible:ring-teal-500/30"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={region}
                  onValueChange={(val) => {
                    setPage(1);
                    setRegion(val);
                  }}
                >
                  <SelectTrigger className="h-9 w-[180px] rounded-xl border-slate-800 bg-slate-950/90 text-sm text-white">
                    <SelectValue placeholder="All Regions" />
                  </SelectTrigger>
                  <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                    <SelectItem value="__all__">All Regions</SelectItem>
                    {REGIONS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <CardContent className="p-0">
              {selectedCodes.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-4 py-2.5">
                  <span className="text-xs font-medium text-slate-200">
                    {selectedCodes.length} {selectedCodes.length === 1 ? 'country' : 'countries'} selected
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={bulkUpdating}
                      onClick={() => handleBulkToggleActive(true)}
                      title="Enable selected countries"
                      aria-label="Enable selected countries"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 transition hover:bg-emerald-500/20 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={bulkUpdating}
                      onClick={() => handleBulkToggleActive(false)}
                      title="Disable selected countries"
                      aria-label="Disable selected countries"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 transition hover:bg-rose-500/20 disabled:opacity-50"
                    >
                      <Ban className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={bulkUpdating}
                      onClick={() => setSelectedCodes([])}
                      title="Clear selection"
                      aria-label="Clear selection"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              <Table>
                <TableHeader className="bg-slate-900 border-b border-slate-800">
                  <TableRow className="border-slate-800 hover:bg-transparent">
                    <TableHead className="w-10 px-3">
                      <input
                        type="checkbox"
                        checked={allDisplayedSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all countries"
                        className="h-4 w-4 rounded border-slate-600 bg-slate-950 accent-teal-500 cursor-pointer"
                      />
                    </TableHead>
                    {(
                      [
                        { key: 'code', label: 'Code' },
                        { key: 'name_en', label: 'Country' },
                        { key: 'region', label: 'Region' },
                        { key: 'subregion', label: 'Subregion' },
                        { key: 'data_completeness', label: 'Completeness' },
                        { key: 'is_active', label: 'Status' },
                      ] as const
                    ).map((col) => (
                      <TableHead
                        key={col.key}
                        onClick={() => toggleSort(col.key)}
                        className="cursor-pointer select-none text-xs uppercase text-slate-400 hover:text-white"
                      >
                        <span className="inline-flex items-center gap-1">
                          {col.label}
                          {sortField === col.key ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="h-3.5 w-3.5 text-teal-400" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5 text-teal-400" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
                          )}
                        </span>
                      </TableHead>
                    ))}
                    <TableHead className="text-xs uppercase text-slate-400 text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 8 }).map((_, i) => (
                      <TableRow key={i} className="border-slate-800/70">
                        <TableCell colSpan={8}>
                          <Skeleton className="h-8 w-full bg-slate-800/60" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : displayedItems.length === 0 ? (
                    <TableRow className="border-slate-800/70">
                      <TableCell
                        colSpan={6}
                        className="py-10 text-center text-slate-400"
                      >
                        No countries found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayedItems.map((c) => (
                      <TableRow
                        key={c.code}
                        onClick={() => {
                          window.location.href = `/countries/${c.code}/edit`;
                        }}
                        className={`cursor-pointer border-slate-800/70 hover:bg-slate-800/40 transition-colors ${selectedCode === c.code ? 'bg-slate-800/60' : ''
                          }`}
                      >
                        <TableCell
                          className="w-10 px-3"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedCodes.includes(c.code)}
                            onChange={() => toggleSelectRow(c.code)}
                            aria-label={`Select ${c.name_en}`}
                            className="h-4 w-4 rounded border-slate-600 bg-slate-950 accent-teal-500 cursor-pointer"
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-teal-300">
                          {c.code} {c.code_alpha2 ? `(${c.code_alpha2})` : ''}
                        </TableCell>
                        <TableCell className="font-medium text-white">
                          <span className="inline-flex items-center gap-2.5">
                            {c.flag_url && (
                              <img
                                src={c.flag_url}
                                alt={c.code}
                                className="h-4 w-6 rounded object-cover border border-slate-700"
                              />
                            )}
                            <span>{c.name_en}</span>
                          </span>
                        </TableCell>
                        <TableCell className="text-slate-300">{c.region || '—'}</TableCell>
                        <TableCell className="text-slate-400">{c.subregion || '—'}</TableCell>
                        <TableCell>
                          {(() => {
                            const pct = Math.min(100, Math.max(0, c.data_completeness || 0));
                            const color = completenessColor(pct);
                            const missingList = c.completeness?.missing ?? [];
                            return (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="flex cursor-help items-center gap-2">
                                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
                                        <div
                                          className={`h-full transition-all ${color === 'green'
                                            ? 'bg-emerald-500'
                                            : color === 'amber'
                                              ? 'bg-amber-500'
                                              : 'bg-red-500'
                                            }`}
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                      <span
                                        className={`inline-flex items-center gap-1 font-mono text-xs font-medium ${color === 'green'
                                          ? 'text-emerald-400'
                                          : color === 'amber'
                                            ? 'text-amber-400'
                                            : 'text-red-400'
                                          }`}
                                      >
                                        {pct}%
                                        {c.is_complete === true && (
                                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                        )}
                                      </span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-xs border-slate-700 bg-slate-900 text-xs text-slate-200">
                                    {c.is_complete === true
                                      ? 'All fields filled'
                                      : missingList.length > 0
                                        ? `Missing: ${missingList.join(', ')}`
                                        : 'Incomplete'}
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            );
                          })()}
                        </TableCell>
                        <TableCell>
                          <button
                            type="button"
                            disabled={togglingCode === c.code}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleActive(c);
                            }}
                            title={c.is_active ? 'Click to disable country' : 'Click to enable country'}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition ${c.is_active
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                              : 'border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                              } disabled:opacity-50`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${c.is_active ? 'bg-emerald-400' : 'bg-rose-400'
                                }`}
                            />
                            {togglingCode === c.code
                              ? 'Updating...'
                              : c.is_active
                                ? 'Enabled'
                                : 'Disabled'}
                          </button>
                        </TableCell>
                        <TableCell
                          className="text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              asChild
                              title="Edit"
                              className="h-8 w-8 text-slate-300 hover:bg-slate-800 hover:text-white"
                            >
                              <Link href={`/countries/${c.code}/edit`}>
                                <Edit3 className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={deletingCode === c.code}
                              onClick={() => setDeleteTarget({ code: c.code, name: c.name_en })}
                              title="Delete"
                              className="h-8 w-8 text-rose-400 hover:bg-rose-950/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Pagination */}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Page {page} • Showing {items.length} of {total}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page * 50 >= total}
                onClick={() => setPage((p) => p + 1)}
                className="border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Inline Country View & Edit Panel */}
      {selectedCode && (
        <div className="fixed inset-0 z-50 flex bg-slate-950 text-slate-100">
          <AdminSidebar />
          <div className="flex-1 overflow-y-auto p-6">
            <div className="w-full space-y-6">
              {/* Panel Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedCode(null)}
                    className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  >
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                    Back to Countries
                  </Button>
                  {panelCountry?.flag_url && (
                    <img
                      src={panelCountry.flag_url}
                      alt={selectedCode}
                      className="h-9 w-14 rounded object-cover border border-slate-700"
                    />
                  )}
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      {panelCountry?.name_en || selectedCode}
                      <Badge variant="secondary" className="font-mono text-xs text-teal-300 bg-slate-800">
                        {selectedCode}
                        {panelCountry?.code_alpha2 ? ` / ${panelCountry.code_alpha2}` : ''}
                      </Badge>
                    </h2>
                    <p className="text-xs text-slate-400">
                      {[panelCountry?.region, panelCountry?.subregion]
                        .filter(Boolean)
                        .join(' • ') || 'Country Profile'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {panelEditing ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPanelEditing(false)}
                        className="border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        disabled={panelSaving}
                        onClick={handlePanelSave}
                        className="bg-teal-600 text-white hover:bg-teal-500"
                      >
                        <Save className="mr-1.5 h-3.5 w-3.5" />
                        {panelSaving ? 'Saving...' : 'Save'}
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPanelEditing(true)}
                      className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                    >
                      <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                      Quick Edit
                    </Button>
                  )}
                </div>
              </div>

              {panelLoading ? (
                <div className="space-y-3 py-6">
                  <Skeleton className="h-10 w-full bg-slate-800/60" />
                  <Skeleton className="h-48 w-full bg-slate-800/60" />
                </div>
              ) : (
                <Tabs
                  value={panelTab}
                  onValueChange={(v) => setPanelTab(v as any)}
                  className="space-y-4"
                >
                  <TabsList className="bg-slate-900 border border-slate-800 flex-wrap h-auto p-1">
                    <TabsTrigger value="overview" className="text-xs">
                      <Globe className="mr-1.5 h-3.5 w-3.5" />
                      Overview &amp; Politics
                    </TabsTrigger>
                    <TabsTrigger value="economy" className="text-xs">
                      <TrendingUp className="mr-1.5 h-3.5 w-3.5" />
                      Economy &amp; Defence
                    </TabsTrigger>
                    <TabsTrigger value="relationships" className="text-xs">
                      <GitCompare className="mr-1.5 h-3.5 w-3.5" />
                      Relationships ({panelRelationships.length})
                    </TabsTrigger>
                    <TabsTrigger value="organizations" className="text-xs">
                      <Building2 className="mr-1.5 h-3.5 w-3.5" />
                      Organizations ({panelCountry?.organizations?.length || 0})
                    </TabsTrigger>
                    <TabsTrigger value="sources" className="text-xs">
                      <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                      Sources ({panelCountry?.sources?.length || 0})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    {panelEditing ? (
                      <Card className="border-slate-800 bg-slate-900/60">
                        <CardHeader>
                          <CardTitle className="text-base text-white">
                            Quick Edit Country Profile
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-1.5">
                              <Label>English Name</Label>
                              <Input
                                value={editForm.name_en || ''}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, name_en: e.target.value })
                                }
                                className="border-slate-700 bg-slate-950 text-white"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label>Local Name</Label>
                              <Input
                                value={editForm.name_local || ''}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, name_local: e.target.value })
                                }
                                className="border-slate-700 bg-slate-950 text-white"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label>Region</Label>
                              <Input
                                value={editForm.region || ''}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, region: e.target.value })
                                }
                                className="border-slate-700 bg-slate-950 text-white"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label>Subregion</Label>
                              <Input
                                value={editForm.subregion || ''}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, subregion: e.target.value })
                                }
                                className="border-slate-700 bg-slate-950 text-white"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label>Capital</Label>
                              <Input
                                value={editForm.capital || ''}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, capital: e.target.value })
                                }
                                className="border-slate-700 bg-slate-950 text-white"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label>Political System</Label>
                              <Input
                                value={editForm.political_system || ''}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    political_system: e.target.value,
                                  })
                                }
                                className="border-slate-700 bg-slate-950 text-white"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label>Head of State</Label>
                              <Input
                                value={editForm.head_of_state || ''}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    head_of_state: e.target.value,
                                  })
                                }
                                className="border-slate-700 bg-slate-950 text-white"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label>Head of Government</Label>
                              <Input
                                value={editForm.head_of_government || ''}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    head_of_government: e.target.value,
                                  })
                                }
                                className="border-slate-700 bg-slate-950 text-white"
                              />
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <Label>Overview</Label>
                            <Textarea
                              rows={5}
                              value={editForm.overview || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, overview: e.target.value })
                              }
                              className="border-slate-700 bg-slate-950 text-white"
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <Card className="border-slate-800 bg-slate-900/60">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm text-white flex items-center gap-2">
                              <Globe size={16} className="text-teal-400" />
                              Country Overview
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
                              {panelCountry?.profile?.overview || 'No overview recorded.'}
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="border-slate-800 bg-slate-900/60">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm text-white flex items-center gap-2">
                              <Building2 size={16} className="text-teal-400" />
                              Governance &amp; Leadership
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="grid grid-cols-2 gap-3 text-sm">
                            {[
                              { label: 'Capital', value: panelCountry?.profile?.capital },
                              { label: 'Local Name', value: panelCountry?.name_local },
                              {
                                label: 'Head of State',
                                value: panelCountry?.profile?.head_of_state,
                              },
                              {
                                label: 'Head of Government',
                                value: panelCountry?.profile?.head_of_government,
                              },
                              {
                                label: 'Political System',
                                value: panelCountry?.profile?.political_system,
                              },
                              { label: 'Elections', value: panelCountry?.profile?.elections },
                            ].map((item) => (
                              <div
                                key={item.label}
                                className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3"
                              >
                                <div className="text-[11px] uppercase tracking-wide text-slate-400">
                                  {item.label}
                                </div>
                                <div className="mt-1 font-medium text-slate-100">
                                  {item.value || '—'}
                                </div>
                              </div>
                            ))}
                          </CardContent>
                        </Card>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="economy" className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <Card className="border-slate-800 bg-slate-900/60">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-white">
                            Economy &amp; Trade
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-slate-300 space-y-2">
                          {renderStructuredValue(panelCountry?.profile?.economy)}
                        </CardContent>
                      </Card>
                      <Card className="border-slate-800 bg-slate-900/60">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-white">
                            Defence &amp; Security
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-slate-300 space-y-2">
                          {renderStructuredValue(panelCountry?.profile?.defence)}
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="relationships" className="space-y-3">
                    {panelRelationships.length === 0 ? (
                      <Card className="border-slate-800 bg-slate-900/60">
                        <CardContent className="py-8 text-center text-sm text-slate-400">
                          No bilateral relationships recorded for this country.
                        </CardContent>
                      </Card>
                    ) : (
                      panelRelationships.map((rel: any) => {
                        const pairKey = `${rel.country_a}-${rel.country_b}`;
                        const isExpanded = expandedPair === pairKey;
                        return (
                          <Card key={pairKey} className="border-slate-800 bg-slate-900/60">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs text-teal-300">
                                    {rel.country_a} ↔ {rel.country_b}
                                  </span>
                                  <Badge variant="outline" className="capitalize text-xs">
                                    {rel.status || 'neutral'}
                                  </Badge>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    setExpandedPair(isExpanded ? null : pairKey)
                                  }
                                  className="text-xs text-slate-300"
                                >
                                  {isExpanded ? 'Hide' : 'Details'}
                                </Button>
                              </div>
                              {isExpanded && (
                                <div className="mt-3 border-t border-slate-800 pt-3 text-xs text-slate-300">
                                  {rel.relationship_summary ||
                                    rel.diplomatic_relations ||
                                    'No summary available.'}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })
                    )}
                  </TabsContent>

                  <TabsContent value="organizations">
                    <Card className="border-slate-800 bg-slate-900/60">
                      <CardContent className="p-4 text-sm text-slate-300">
                        {renderStructuredValue(panelCountry?.organizations)}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="sources">
                    <Card className="border-slate-800 bg-slate-900/60">
                      <CardContent className="p-4 text-sm text-slate-300">
                        {renderStructuredValue(panelCountry?.sources)}
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="border-slate-800 bg-slate-900 text-slate-100">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Country?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete{' '}
              <strong className="text-slate-200">
                {deleteTarget?.name} ({deleteTarget?.code})
              </strong>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
