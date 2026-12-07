'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Calendar as CalendarIcon, Check, ChevronDown, ExternalLink, Eye, Globe2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { AdminSidebar } from '@/app/_components/AdminSidebar';
import { CountryFlag } from '../../../../packages/ui/src/components/CountryFlag';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiFetch } from '@/lib/api';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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

type SummitType =
  | 'bilateral'
  | 'multilateral'
  | 'g7'
  | 'g20'
  | 'brics'
  | 'un'
  | 'nato'
  | 'asean'
  | 'au'
  | 'other';

type SummitStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

interface Summit {
  id: number;
  name: string;
  summit_type: SummitType;
  host_country: string | null;
  location: string | null;
  start_date: string;
  end_date: string | null;
  participating_countries: string | null;
  description: string | null;
  source_url: string | null;
  status: SummitStatus;
}

interface CountryOption {
  code: string;
  name: string;
  flag_url?: string | null;
}

const SUMMIT_TYPES: { value: SummitType; label: string }[] = [
  { value: 'multilateral', label: 'Multilateral' },
  { value: 'bilateral', label: 'Bilateral' },
  { value: 'g7', label: 'G7' },
  { value: 'g20', label: 'G20' },
  { value: 'brics', label: 'BRICS' },
  { value: 'un', label: 'UN' },
  { value: 'nato', label: 'NATO' },
  { value: 'asean', label: 'ASEAN' },
  { value: 'au', label: 'AU' },
  { value: 'other', label: 'Other' },
];

const SUMMIT_STATUSES: { value: SummitStatus; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const emptyForm = {
  name: '',
  summit_type: 'multilateral' as SummitType,
  host_country: '',
  location: '',
  start_date: '',
  end_date: '',
  participating_countries: [] as string[],
  description: '',
  source_url: '',
  status: 'upcoming' as SummitStatus,
};

function toDateInput(val: string | null | undefined): string {
  if (!val) return '';
  return String(val).slice(0, 10);
}

function formatDisplayDate(val: string | null | undefined): string {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getSummitTypeBadgeClass(type: SummitType): string {
  if (type === 'g7' || type === 'g20' || type === 'brics') {
    return 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300';
  }
  if (type === 'un' || type === 'nato') {
    return 'border-sky-500/30 bg-sky-500/15 text-sky-300';
  }
  if (type === 'bilateral' || type === 'multilateral') {
    return 'border-cyan-500/30 bg-cyan-500/15 text-cyan-300';
  }
  if (type === 'asean' || type === 'au') {
    return 'border-teal-500/30 bg-teal-500/15 text-teal-300';
  }
  return 'border-slate-600 bg-slate-800 text-slate-300';
}

function getStatusBadgeClass(status: SummitStatus): string {
  if (status === 'upcoming') return 'border-teal-500/30 bg-teal-500/15 text-teal-300';
  if (status === 'ongoing') return 'border-amber-500/30 bg-amber-500/15 text-amber-300';
  if (status === 'completed') return 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300';
  return 'border-rose-500/30 bg-rose-500/15 text-rose-300';
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

const PAGE_SIZE = 20;

export default function AdminSummitsPage() {
  const [summits, setSummits] = useState<Summit[]>([]);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('__all__');
  const [statusFilter, setStatusFilter] = useState('__all__');
  const [modalPos, setModalPos] = useState({ x: 0, y: 0 });

  function handleModalDragStart(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    const startX = e.clientX - modalPos.x;
    const startY = e.clientY - modalPos.y;
    const onMove = (ev: MouseEvent) => {
      setModalPos({ x: ev.clientX - startX, y: ev.clientY - startY });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }
  const [form, setForm] = useState(emptyForm);
  const [countrySearch, setCountrySearch] = useState('');
  const [viewTarget, setViewTarget] = useState<Summit | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Summit | null>(null);
  const [page, setPage] = useState(1);

  async function loadData() {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([
        apiFetch(`${API_BASE}/api/summits/all`, { credentials: 'include' }),
        apiFetch(`${API_BASE}/api/countries?limit=500`, { credentials: 'include' }),
      ]);
      if (sRes.ok) {
        const sData = await sRes.json();
        setSummits(Array.isArray(sData.items) ? sData.items : []);
      }
      if (cRes.ok) {
        const cData = await cRes.json();
        const list = Array.isArray(cData.items)
          ? cData.items
          : Array.isArray(cData.countries)
            ? cData.countries
            : Array.isArray(cData)
              ? cData
              : [];
        setCountries(
          list
            .map((c: any) => ({
              code: String(c.iso_alpha3 || c.code || '').toUpperCase(),
              name: String(c.name_en || c.name || c.iso_alpha3 || c.code || ''),
            }))
            .filter((c: CountryOption) => c.code.length === 3)
            .sort((a: CountryOption, b: CountryOption) => a.name.localeCompare(b.name))
        );
      }
    } catch (err: any) {
      toast.error(`Failed to load summits: ${err?.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [countries, countrySearch]);

  const filteredSummits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summits.filter((s) => {
      if (typeFilter !== '__all__' && s.summit_type !== typeFilter) return false;
      if (statusFilter !== '__all__' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.location || '').toLowerCase().includes(q) ||
        (s.host_country || '').toLowerCase().includes(q)
      );
    });
  }, [summits, searchQuery, typeFilter, statusFilter]);

  const countryFlagMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of countries) {
      if (c.code && c.flag_url) map[c.code.toUpperCase()] = c.flag_url;
    }
    return map;
  }, [countries]);

  const totalPages = Math.max(1, Math.ceil(filteredSummits.length / PAGE_SIZE));
  const pagedSummits = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredSummits.slice(start, start + PAGE_SIZE);
  }, [filteredSummits, page]);

  function startEdit(s: Summit) {
    setEditingId(s.id);
    setFormOpen(true);
    setForm({
      name: s.name || '',
      summit_type: s.summit_type || 'multilateral',
      host_country: s.host_country || '',
      location: s.location || '',
      start_date: toDateInput(s.start_date),
      end_date: toDateInput(s.end_date),
      participating_countries: (s.participating_countries || '')
        .split(',')
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean),
      description: s.description || '',
      source_url: s.source_url || '',
      status: s.status || 'upcoming',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setFormOpen(false);
    setModalPos({ x: 0, y: 0 });
    setForm(emptyForm);
    setCountrySearch('');
  }

  function toggleParticipant(code: string) {
    setForm((prev) => {
      const exists = prev.participating_countries.includes(code);
      return {
        ...prev,
        participating_countries: exists
          ? prev.participating_countries.filter((c) => c !== code)
          : [...prev.participating_countries, code],
      };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        host_country: form.host_country || null,
        end_date: form.end_date || null,
        participating_countries: form.participating_countries.join(','),
      };
      const url = editingId ? `${API_BASE}/api/summits/${editingId}` : `${API_BASE}/api/summits`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      toast.success(editingId ? 'Record updated' : 'Summit created');
      resetForm();
      await loadData();
    } catch (err: any) {
      toast.error(`Failed to save: ${err?.message || 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    try {
      const res = await apiFetch(`${API_BASE}/api/summits/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Delete failed (${res.status})`);
      }
      toast.success('Summit deleted');
      setDeleteTarget(null);
      await loadData();
    } catch (err: any) {
      toast.error(`Failed to delete: ${err?.message || 'Unknown error'}`);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden bg-[#070b14] text-slate-100">
      <AdminSidebar />
      <main className="flex flex-1 flex-col overflow-hidden p-6">
        <div className="flex flex-1 flex-col overflow-hidden w-full space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Globe2 className="h-6 w-6 text-teal-400" />
                International Summits
              </h1>
              <p className="text-sm text-slate-400">
                Manage upcoming and past international summits displayed on country pages and /summits.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => {
                resetForm();
                setFormOpen(true);
              }}
              className="bg-teal-600 text-white hover:bg-teal-500"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Summit
            </Button>
          </div>

          <Dialog
            open={formOpen}
            onOpenChange={(open) => {
              if (!open) resetForm();
              else setFormOpen(true);
            }}
          >
            <DialogContent
              style={{ translate: `${modalPos.x}px ${modalPos.y}px` }}
              className="w-[95vw] sm:max-w-3xl max-h-[90vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100"
            >
              <DialogHeader
                onMouseDown={handleModalDragStart}
                className="cursor-move select-none"
              >
                <DialogTitle className="text-slate-100">
                  {editingId ? `Edit Summit #${editingId}` : 'Add New Summit'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Summit Name *</Label>
                    <Input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. G20 Leaders Summit"
                      className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Summit Type</Label>
                    <Select
                      value={form.summit_type}
                      onValueChange={(val) => setForm({ ...form, summit_type: val as SummitType })}
                    >
                      <SelectTrigger className="w-full border-slate-700 bg-slate-950 text-white">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                        {SUMMIT_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Host Country (ISO3)</Label>
                    <Select
                      value={form.host_country || '__none__'}
                      onValueChange={(val) =>
                        setForm({ ...form, host_country: val === '__none__' ? '' : val })
                      }
                    >
                      <SelectTrigger className="w-full border-slate-700 bg-slate-950 text-white">
                        <SelectValue placeholder="— Select Host Country —" />
                      </SelectTrigger>
                      <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                        <SelectItem value="__none__">— Select Host Country —</SelectItem>
                        {countries.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.name} ({c.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Location</Label>
                    <Input
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="e.g. Johannesburg, South Africa"
                      className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Start Date *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className="flex h-9 w-full items-center justify-start rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-left text-sm font-normal text-white hover:bg-slate-900"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4 text-slate-400" />
                          {form.start_date ? formatDisplayDate(form.start_date) : <span className="text-slate-500">Pick start date</span>}
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[280px] p-0 border-slate-800 bg-slate-900 text-slate-100" align="start">
                        <Calendar
                          mode="single"
                          className="p-3 w-full"
                          selected={form.start_date ? new Date(`${form.start_date}T00:00:00`) : undefined}
                          onSelect={(d) => {
                            if (d) {
                              const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                              setForm({ ...form, start_date: iso });
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-300">End Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className="flex h-9 w-full items-center justify-start rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-left text-sm font-normal text-white hover:bg-slate-900"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4 text-slate-400" />
                          {form.end_date ? formatDisplayDate(form.end_date) : <span className="text-slate-500">Pick end date</span>}
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[280px] p-0 border-slate-800 bg-slate-900 text-slate-100" align="start">
                        <Calendar
                          mode="single"
                          className="p-3 w-full"
                          selected={form.end_date ? new Date(`${form.end_date}T00:00:00`) : undefined}
                          onSelect={(d) => {
                            if (d) {
                              const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                              setForm({ ...form, end_date: iso });
                            } else {
                              setForm({ ...form, end_date: '' });
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Status</Label>
                    <Select
                      value={form.status}
                      onValueChange={(val) => setForm({ ...form, status: val as SummitStatus })}
                    >
                      <SelectTrigger className="w-full border-slate-700 bg-slate-950 text-white">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                        {SUMMIT_STATUSES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-300">Source URL</Label>
                    <Input
                      type="url"
                      value={form.source_url}
                      onChange={(e) => setForm({ ...form, source_url: e.target.value })}
                      placeholder="https://..."
                      className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">
                    Participating Countries ({form.participating_countries.length} selected)
                  </Label>
                  {form.participating_countries.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pb-1">
                      {form.participating_countries.map((code) => (
                        <Badge
                          key={code}
                          variant="outline"
                          className="rounded-full border-teal-500/30 bg-teal-500/15 text-teal-300 px-2.5 py-0.5 text-xs inline-flex items-center gap-1.5"
                        >
                          {countryFlagMap[code.toUpperCase()] && (
                            <img
                              src={countryFlagMap[code.toUpperCase()]}
                              alt={code}
                              className="h-3 w-4 rounded object-cover"
                            />
                          )}
                          <span>{code}</span>
                          <button
                            type="button"
                            onClick={() => toggleParticipant(code)}
                            className="hover:text-white"
                            aria-label={`Remove ${code}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className="flex h-9 w-full items-center justify-between rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-left text-sm text-white hover:bg-slate-900"
                      >
                        <span className={form.participating_countries.length === 0 ? 'text-slate-500' : 'text-slate-200'}>
                          {form.participating_countries.length === 0
                            ? 'Select participating countries...'
                            : `${form.participating_countries.length} countries selected`}
                        </span>
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[380px] p-0 border-slate-800 bg-slate-900 text-slate-100" align="start">
                      <div className="p-2 border-b border-slate-800">
                        <div className="relative">
                          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <Input
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder="Search country name or ISO3..."
                            className="h-8 pl-8 text-xs border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                          />
                        </div>
                      </div>
                      <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
                        {filteredCountries.length === 0 ? (
                          <div className="py-6 text-center text-xs text-slate-400">
                            No matching countries found.
                          </div>
                        ) : (
                          filteredCountries.map((c) => {
                            const checked = form.participating_countries.includes(c.code);
                            return (
                              <button
                                key={c.code}
                                type="button"
                                onClick={() => toggleParticipant(c.code)}
                                className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs transition-colors ${
                                  checked
                                    ? 'bg-teal-500/20 text-teal-300 font-medium'
                                    : 'text-slate-200 hover:bg-slate-800'
                                }`}
                              >
                                <span className="flex items-center gap-2 truncate">
                                  {countryFlagMap[c.code.toUpperCase()] ? (
                                    <img
                                      src={countryFlagMap[c.code.toUpperCase()]}
                                      alt={c.code}
                                      className="h-3.5 w-5 rounded object-cover border border-slate-700 shrink-0"
                                    />
                                  ) : (
                                    <CountryFlag country={c.code} size={16} />
                                  )}
                                  <span className="truncate">{c.name} ({c.code})</span>
                                </span>
                                {checked && <Check className="h-3.5 w-3.5 text-teal-400 shrink-0" />}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-slate-300">Description</Label>
                  <Textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Key agenda items and geopolitical significance..."
                    className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={saving}
                    className="bg-teal-600 text-white hover:bg-teal-500"
                  >
                    {saving ? 'Saving...' : editingId ? 'Update Summit' : 'Create Summit'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-800/80 px-4 py-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setPage(1);
                    setSearchQuery(e.target.value);
                  }}
                  placeholder="Search summit name, location, or ISO3..."
                  className="pl-9 border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setStatusFilter(val);
                }}
              >
                <SelectTrigger className="w-[150px] border-slate-700 bg-slate-950 text-white">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                  <SelectItem value="__all__">All Statuses</SelectItem>
                  {SUMMIT_STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={typeFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setTypeFilter(val);
                }}
              >
                <SelectTrigger className="w-[150px] border-slate-700 bg-slate-950 text-white">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                  <SelectItem value="__all__">All Types</SelectItem>
                  {SUMMIT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 overflow-auto">
              {loading ? (
                <Table>
                  <TableHeader className="bg-slate-900/95">
                    <TableRow className="border-slate-800 hover:bg-transparent">
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-24 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-16 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-24 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-24 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-16 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3 text-right"><Skeleton className="ml-auto h-3.5 w-16 rounded bg-slate-800" /></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-800/70">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <TableRow key={i} className="border-slate-800/80 hover:bg-transparent">
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-44 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-6 w-20 rounded-full bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-32 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-28 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-6 w-20 rounded-full bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5 text-right"><Skeleton className="ml-auto h-7 w-24 rounded bg-slate-800/70" /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : pagedSummits.length === 0 ? (
                <div className="p-12 text-center text-sm text-slate-400">No records found</div>
              ) : (
                <Table>
                  <TableHeader className="sticky top-0 bg-slate-900/95 z-10 border-b border-slate-800">
                    <TableRow className="border-slate-800 hover:bg-transparent">
                      <TableHead className="text-xs uppercase text-slate-400">Name</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Type</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Dates</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Location</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Status</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-800/70">
                    {pagedSummits.map((s) => (
                      <TableRow key={s.id} className="border-slate-800/70 hover:bg-slate-800/40">
                        <TableCell className="font-medium text-slate-100">{s.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 uppercase ${getSummitTypeBadgeClass(s.summit_type)}`}>
                            {s.summit_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-300">
                          {formatDisplayDate(s.start_date)}
                          {s.end_date ? ` → ${formatDisplayDate(s.end_date)}` : ''}
                        </TableCell>
                        <TableCell className="text-slate-300">
                          <span className="inline-flex items-center gap-2">
                            {s.host_country &&
                              (countryFlagMap[s.host_country.toUpperCase()] ? (
                                <img
                                  src={countryFlagMap[s.host_country.toUpperCase()]}
                                  alt={s.host_country}
                                  className="h-4 w-6 rounded object-cover border border-slate-700 shrink-0"
                                />
                              ) : (
                                <CountryFlag country={s.host_country} size={18} />
                              ))}
                            <span>{s.location || s.host_country || '—'}</span>
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`rounded-full text-xs px-2.5 py-0.5 capitalize ${getStatusBadgeClass(s.status)}`}
                          >
                            {s.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setViewTarget(s)}
                              title="View Details"
                              className="h-8 w-8 text-teal-400 hover:bg-slate-800 hover:text-teal-300"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => startEdit(s)}
                              title="Edit"
                              className="h-8 w-8 text-slate-300 hover:bg-slate-800 hover:text-white"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteTarget(s)}
                              title="Delete"
                              className="h-8 w-8 text-rose-400 hover:bg-rose-950/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-slate-800 bg-slate-900/80 text-xs text-slate-400">
              <span>
                Showing {filteredSummits.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredSummits.length)} of {filteredSummits.length}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  Next
                </Button>
              </div>
            </div>
          </div>

          <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
            <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
              <DialogHeader>
                <DialogTitle className="text-slate-100 flex items-center gap-2">
                  <Globe2 className="h-5 w-5 text-teal-400" />
                  {viewTarget?.name}
                </DialogTitle>
              </DialogHeader>
              {viewTarget && (
                <div className="space-y-4 pt-2 text-sm">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 uppercase ${getSummitTypeBadgeClass(viewTarget.summit_type)}`}>
                      {viewTarget.summit_type}
                    </Badge>
                    <Badge variant="outline" className={`rounded-full text-xs px-2.5 py-0.5 capitalize ${getStatusBadgeClass(viewTarget.status)}`}>
                      {viewTarget.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                    <div>
                      <div className="text-xs text-slate-400">Dates</div>
                      <div className="text-slate-200 font-medium">
                        {formatDisplayDate(viewTarget.start_date)}
                        {viewTarget.end_date ? ` → ${formatDisplayDate(viewTarget.end_date)}` : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Location / Host</div>
                      <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                        {viewTarget.host_country && countryFlagMap[viewTarget.host_country.toUpperCase()] && (
                          <img
                            src={countryFlagMap[viewTarget.host_country.toUpperCase()]}
                            alt={viewTarget.host_country}
                            className="h-4 w-6 rounded object-cover border border-slate-700"
                          />
                        )}
                        <span>{viewTarget.location || viewTarget.host_country || '—'}</span>
                      </div>
                    </div>
                  </div>
                  {viewTarget.participating_countries && (
                    <div>
                      <div className="text-xs text-slate-400 mb-1.5">Participating Countries</div>
                      <div className="flex flex-wrap gap-1.5">
                        {viewTarget.participating_countries.split(',').map((c) => c.trim()).filter(Boolean).map((code) => (
                          <Badge key={code} variant="outline" className="rounded-full border-slate-700 bg-slate-800/70 text-slate-200 text-xs px-2.5 py-0.5 inline-flex items-center gap-1.5">
                            {countryFlagMap[code.toUpperCase()] && (
                              <img src={countryFlagMap[code.toUpperCase()]} alt={code} className="h-3 w-4 rounded object-cover" />
                            )}
                            <span>{code}</span>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {viewTarget.description && (
                    <div>
                      <div className="text-xs text-slate-400 mb-1">Description</div>
                      <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{viewTarget.description}</p>
                    </div>
                  )}
                  {viewTarget.source_url && (
                    <div>
                      <a
                        href={viewTarget.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View Source
                      </a>
                    </div>
                  )}
                </div>
              )}
            </DialogContent>
          </Dialog>

          <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
            <AlertDialogContent className="border-slate-800 bg-slate-900 text-slate-100">
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-slate-400">
                  This will permanently delete &ldquo;{deleteTarget?.name}&rdquo;. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmDelete}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </main>
    </div>
  );
}
