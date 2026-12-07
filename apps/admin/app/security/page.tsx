'use client';

import { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, ExternalLink, Eye, Pencil, Plus, Search, Shield, Trash2 } from 'lucide-react';
import { AdminSidebar } from '@/app/_components/AdminSidebar';
import { CountryFlag } from '../../../../packages/ui/src/components/CountryFlag';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SecurityEvent {
  id: number;
  source: string;
  event_date: string;
  country_code?: string | null;
  region?: string | null;
  event_type?: string | null;
  actor1?: string | null;
  actor2?: string | null;
  fatalities?: number;
  description?: string | null;
  source_url?: string | null;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

function formatDisplayDate(val: string | null | undefined): string {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getEventTypeBadgeClass(type?: string | null): string {
  const t = (type || '').toLowerCase();
  if (t.includes('battle')) return 'border-rose-500/30 bg-rose-500/15 text-rose-300';
  if (t.includes('explosion') || t.includes('remote')) return 'border-orange-500/30 bg-orange-500/15 text-orange-300';
  if (t.includes('violence')) return 'border-red-500/30 bg-red-500/15 text-red-300';
  if (t.includes('riot')) return 'border-amber-500/30 bg-amber-500/15 text-amber-300';
  if (t.includes('protest')) return 'border-yellow-500/30 bg-yellow-500/15 text-yellow-300';
  return 'border-slate-700 bg-slate-800/60 text-slate-200';
}

export default function AdminSecurityPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [countries, setCountries] = useState<{ code: string; name: string }[]>([]);
  const [countryFlagMap, setCountryFlagMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [viewTarget, setViewTarget] = useState<SecurityEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<SecurityEvent | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('__all__');
  const [regionFilter, setRegionFilter] = useState('__all__');
  const PAGE_SIZE = 20;
  const filteredEvents = events.filter((ev) => {
    if (typeFilter !== '__all__' && ev.event_type !== typeFilter) return false;
    if (regionFilter !== '__all__' && ev.region !== regionFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (ev.country_code || '').toLowerCase().includes(q) ||
      (ev.actor1 || '').toLowerCase().includes(q) ||
      (ev.actor2 || '').toLowerCase().includes(q) ||
      (ev.description || '').toLowerCase().includes(q)
    );
  });
  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const pagedEvents = filteredEvents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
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

  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [countryCode, setCountryCode] = useState('');
  const [region, setRegion] = useState('Europe');
  const [eventType, setEventType] = useState('Battles');
  const [actor1, setActor1] = useState('');
  const [actor2, setActor2] = useState('');
  const [fatalities, setFatalities] = useState('0');
  const [description, setDescription] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  async function loadEvents() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`${API_BASE}/api/security/global?days=90&limit=100`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error(`Failed to load events (${res.status})`);
      const data = await res.json();
      setEvents(Array.isArray(data?.events) ? data.events : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
    apiFetch(`${API_BASE}/api/countries?limit=500`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        const map: Record<string, string> = {};
        const opts: { code: string; name: string }[] = [];
        for (const c of list) {
          if (c?.code) {
            const code = String(c.code).toUpperCase();
            opts.push({ code, name: c.name_en || c.name || code });
            if (c.flag_url) map[code] = c.flag_url;
          }
        }
        setCountries(opts);
        setCountryFlagMap(map);
      })
      .catch(() => { });
  }, []);

  function openAddModal() {
    setEditingEvent(null);
    setEventDate(new Date().toISOString().slice(0, 10));
    setCountryCode('');
    setRegion('');
    setEventType('');
    setActor1('');
    setActor2('');
    setFatalities('0');
    setDescription('');
    setSourceUrl('');
    setFormOpen(true);
  }

  function openEditModal(ev: SecurityEvent) {
    setEditingEvent(ev);
    setEventDate(ev.event_date ? String(ev.event_date).slice(0, 10) : new Date().toISOString().slice(0, 10));
    setCountryCode(ev.country_code || '');
    setRegion(ev.region || '');
    setEventType(ev.event_type || '');
    setActor1(ev.actor1 || '');
    setActor2(ev.actor2 || '');
    setFatalities(String(ev.fatalities ?? 0));
    setDescription(ev.description || '');
    setSourceUrl(ev.source_url || '');
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const isEdit = editingEvent !== null;
    try {
      const url = isEdit
        ? `${API_BASE}/api/security/${editingEvent.id}`
        : `${API_BASE}/api/security`;
      const res = await apiFetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          source: editingEvent?.source || 'manual',
          event_date: eventDate,
          country_code: countryCode || null,
          region: region || null,
          event_type: eventType || null,
          actor1: actor1 || null,
          actor2: actor2 || null,
          fatalities: Number(fatalities) || 0,
          description: description || null,
          source_url: sourceUrl || null,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Failed to ${isEdit ? 'update' : 'create'} event (${res.status})`);
      }
      setEditingEvent(null);
      setCountryCode('');
      setActor1('');
      setActor2('');
      setFatalities('0');
      setDescription('');
      setSourceUrl('');
      toast.success(isEdit ? 'Security event updated' : 'Security event created');
      await loadEvents();
    } catch (err) {
      const msg = err instanceof Error ? err.message : `Failed to ${isEdit ? 'update' : 'create'} event`;
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      const res = await apiFetch(`${API_BASE}/api/security/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error(`Failed to delete event (${res.status})`);
      setEvents((prev) => prev.filter((ev) => ev.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event');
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
                <Shield className="h-6 w-6 text-teal-400" />
                Security Events
              </h1>
              <p className="text-sm text-slate-400">
                Manage dynamic security_events records in the database.
              </p>
            </div>
            <Button
              type="button"
              onClick={openAddModal}
              className="bg-teal-600 text-white hover:bg-teal-500"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Security Event
            </Button>
          </div>

          {error && (
            <div className="rounded-md border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Add Event Modal */}
          <Dialog
            open={formOpen}
            onOpenChange={(open) => {
              setFormOpen(open);
              if (!open) setModalPos({ x: 0, y: 0 });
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
                  {editingEvent ? 'Edit Security Event' : 'Add Security Event'}
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={async (e) => {
                  await handleSave(e);
                  setFormOpen(false);
                }}
                className="grid gap-4 sm:grid-cols-3 pt-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="event_date" className="text-slate-300">Event Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        id="event_date"
                        type="button"
                        className="flex h-9 w-full items-center justify-start rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-left text-sm font-normal text-white hover:bg-slate-900"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-slate-400" />
                        {eventDate ? formatDisplayDate(eventDate) : <span className="text-slate-500">Pick event date</span>}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0 border-slate-800 bg-slate-900 text-slate-100" align="start">
                      <Calendar
                        mode="single"
                        className="p-3 w-full"
                        selected={eventDate ? new Date(`${eventDate}T00:00:00`) : undefined}
                        onSelect={(d) => {
                          if (d) {
                            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                            setEventDate(iso);
                          }
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="country_code" className="text-slate-300">Country (ISO3)</Label>
                  <Select
                    value={countryCode || '__none__'}
                    onValueChange={(val) => setCountryCode(val === '__none__' ? '' : val)}
                  >
                    <SelectTrigger id="country_code" className="w-full border-slate-700 bg-slate-950 text-white">
                      <SelectValue placeholder="— Select Country —" />
                    </SelectTrigger>
                    <SelectContent className="border-slate-700 bg-slate-900 text-slate-100 max-h-64">
                      <SelectItem value="__none__">— Select Country —</SelectItem>
                      {countries.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          {c.name} ({c.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="region" className="text-slate-300">Region</Label>
                  <Select value={region} onValueChange={setRegion}>
                    <SelectTrigger id="region" className="w-full border-slate-700 bg-slate-950 text-white">
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                      <SelectItem value="Africa">Africa</SelectItem>
                      <SelectItem value="Americas">Americas</SelectItem>
                      <SelectItem value="Asia">Asia</SelectItem>
                      <SelectItem value="Europe">Europe</SelectItem>
                      <SelectItem value="Middle East">Middle East</SelectItem>
                      <SelectItem value="Oceania">Oceania</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="event_type" className="text-slate-300">Event Type</Label>
                  <Select value={eventType} onValueChange={setEventType}>
                    <SelectTrigger id="event_type" className="w-full border-slate-700 bg-slate-950 text-white">
                      <SelectValue placeholder="Select event type" />
                    </SelectTrigger>
                    <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                      <SelectItem value="Battles">Battles</SelectItem>
                      <SelectItem value="Explosions">Explosions</SelectItem>
                      <SelectItem value="Explosions/Remote violence">Explosions/Remote violence</SelectItem>
                      <SelectItem value="Protests">Protests</SelectItem>
                      <SelectItem value="Riots">Riots</SelectItem>
                      <SelectItem value="Violence against civilians">Violence against civilians</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="actor1" className="text-slate-300">Actor 1</Label>
                  <Input
                    id="actor1"
                    type="text"
                    value={actor1}
                    onChange={(e) => setActor1(e.target.value)}
                    className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="actor2" className="text-slate-300">Actor 2</Label>
                  <Input
                    id="actor2"
                    type="text"
                    value={actor2}
                    onChange={(e) => setActor2(e.target.value)}
                    className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fatalities" className="text-slate-300">Fatalities</Label>
                  <Input
                    id="fatalities"
                    type="number"
                    min={0}
                    value={fatalities}
                    onChange={(e) => setFatalities(e.target.value)}
                    className="border-slate-700 bg-slate-950 text-white [color-scheme:dark]"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="source_url" className="text-slate-300">Source URL</Label>
                  <Input
                    id="source_url"
                    type="url"
                    placeholder="https://..."
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-3">
                  <Label htmlFor="description" className="text-slate-300">Description</Label>
                  <Textarea
                    id="description"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="sm:col-span-3 flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFormOpen(false)}
                    className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={saving}
                    className="bg-teal-600 text-white hover:bg-teal-500"
                  >
                    {saving ? 'Saving...' : editingEvent ? 'Update Security Event' : 'Add Security Event'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Events Table */}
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
                  placeholder="Search country ISO3, actors, or description..."
                  className="pl-9 border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
                />
              </div>
              <Select
                value={typeFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setTypeFilter(val);
                }}
              >
                <SelectTrigger className="w-[170px] border-slate-700 bg-slate-950 text-white">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                  <SelectItem value="__all__">All Types</SelectItem>
                  <SelectItem value="Battles">Battles</SelectItem>
                  <SelectItem value="Explosions">Explosions</SelectItem>
                  <SelectItem value="Explosions/Remote violence">Explosions/Remote violence</SelectItem>
                  <SelectItem value="Protests">Protests</SelectItem>
                  <SelectItem value="Riots">Riots</SelectItem>
                  <SelectItem value="Violence against civilians">Violence against civilians</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={regionFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setRegionFilter(val);
                }}
              >
                <SelectTrigger className="w-[150px] border-slate-700 bg-slate-950 text-white">
                  <SelectValue placeholder="All Regions" />
                </SelectTrigger>
                <SelectContent className="border-slate-700 bg-slate-900 text-slate-100">
                  <SelectItem value="__all__">All Regions</SelectItem>
                  <SelectItem value="Africa">Africa</SelectItem>
                  <SelectItem value="Americas">Americas</SelectItem>
                  <SelectItem value="Asia">Asia</SelectItem>
                  <SelectItem value="Europe">Europe</SelectItem>
                  <SelectItem value="Middle East">Middle East</SelectItem>
                  <SelectItem value="Oceania">Oceania</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 overflow-auto">
              {loading ? (
                <Table>
                  <TableHeader className="bg-slate-900/95">
                    <TableRow className="border-slate-800 hover:bg-transparent">
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-20 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-16 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-16 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-20 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-28 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-14 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-32 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3"><Skeleton className="h-3.5 w-14 rounded bg-slate-800" /></TableHead>
                      <TableHead className="px-4 py-3 text-right"><Skeleton className="ml-auto h-3.5 w-14 rounded bg-slate-800" /></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-800/70">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <TableRow key={i} className="border-slate-800/80 hover:bg-transparent">
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-24 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-6 rounded bg-slate-800/70" />
                            <Skeleton className="h-4 w-10 rounded bg-slate-800/70" />
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-20 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-6 w-24 rounded-full bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-28 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-8 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-40 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5"><Skeleton className="h-4 w-14 rounded bg-slate-800/70" /></TableCell>
                        <TableCell className="px-4 py-3.5 text-right"><Skeleton className="ml-auto h-7 w-16 rounded bg-slate-800/70" /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : events.length === 0 ? (
                <p className="p-12 text-center text-sm text-slate-400">
                  No security events in database.
                </p>
              ) : (
                <Table>
                  <TableHeader className="sticky top-0 bg-slate-900/95 z-10 border-b border-slate-800">
                    <TableRow className="border-slate-800 hover:bg-transparent">
                      <TableHead className="text-xs uppercase text-slate-400">Date</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Country</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Region</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Type</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Actors</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Fatalities</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Description</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400">Source</TableHead>
                      <TableHead className="text-xs uppercase text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-800/70">
                    {pagedEvents.map((ev) => (
                      <TableRow key={ev.id} className="border-slate-800/70 hover:bg-slate-800/40">
                        <TableCell className="whitespace-nowrap text-slate-300">
                          {formatDisplayDate(ev.event_date)}
                        </TableCell>
                        <TableCell className="font-medium text-slate-100">
                          {ev.country_code ? (
                            <span className="inline-flex items-center gap-2">
                              {countryFlagMap[ev.country_code.toUpperCase()] ? (
                                <img
                                  src={countryFlagMap[ev.country_code.toUpperCase()]}
                                  alt={ev.country_code}
                                  className="h-4 w-6 rounded object-cover border border-slate-700 shrink-0"
                                />
                              ) : (
                                <CountryFlag country={ev.country_code} size={20} />
                              )}
                              <span>{ev.country_code}</span>
                            </span>
                          ) : (
                            '—'
                          )}
                        </TableCell>
                        <TableCell className="text-slate-400">{ev.region || '—'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(ev.event_type)}`}>
                            {ev.event_type || 'Event'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-400">
                          {[ev.actor1, ev.actor2].filter(Boolean).join(' vs. ') || '—'}
                        </TableCell>
                        <TableCell className="text-slate-200 tabular-nums">{ev.fatalities ?? 0}</TableCell>
                        <TableCell className="max-w-xs truncate text-slate-400">
                          {ev.description || '—'}
                        </TableCell>
                        <TableCell className="text-slate-400">{ev.source}</TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setViewTarget(ev)}
                              title="View Details"
                              className="h-8 w-8 text-teal-400 hover:bg-slate-800 hover:text-teal-300"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditModal(ev)}
                              title="Edit"
                              className="h-8 w-8 text-slate-300 hover:bg-slate-800 hover:text-white"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteTargetId(ev.id)}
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
                Showing {filteredEvents.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredEvents.length)} of {filteredEvents.length}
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
        </div>
      </main>

      <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
        <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
          <DialogHeader>
            <DialogTitle className="text-slate-100 flex items-center gap-2">
              <Shield className="h-5 w-5 text-teal-400" />
              Security Event #{viewTarget?.id}
            </DialogTitle>
          </DialogHeader>
          {viewTarget && (
            <div className="space-y-4 pt-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(viewTarget.event_type)}`}>
                  {viewTarget.event_type || 'Event'}
                </Badge>
                <span className="text-xs text-slate-400">{formatDisplayDate(viewTarget.event_date)}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <div>
                  <div className="text-xs text-slate-400">Country / Region</div>
                  <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                    {viewTarget.country_code && countryFlagMap[viewTarget.country_code.toUpperCase()] && (
                      <img
                        src={countryFlagMap[viewTarget.country_code.toUpperCase()]}
                        alt={viewTarget.country_code}
                        className="h-4 w-6 rounded object-cover border border-slate-700"
                      />
                    )}
                    <span>{viewTarget.country_code || '—'} {viewTarget.region ? `(${viewTarget.region})` : ''}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Fatalities</div>
                  <div className="text-slate-200 font-medium tabular-nums mt-0.5">{viewTarget.fatalities ?? 0}</div>
                </div>
                <div className="sm:col-span-2">
                  <div className="text-xs text-slate-400">Actors</div>
                  <div className="text-slate-200 mt-0.5">
                    {[viewTarget.actor1, viewTarget.actor2].filter(Boolean).join(' vs. ') || '—'}
                  </div>
                </div>
              </div>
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

      <AlertDialog
        open={deleteTargetId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
      >
        <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
          <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
            <DialogHeader>
              <DialogTitle className="text-slate-100 flex items-center gap-2">
                <Shield className="h-5 w-5 text-teal-400" />
                Security Event #{viewTarget?.id}
              </DialogTitle>
            </DialogHeader>
            {viewTarget && (
              <div className="space-y-4 pt-2 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(viewTarget.event_type)}`}>
                    {viewTarget.event_type || 'Event'}
                  </Badge>
                  <span className="text-xs text-slate-400">{formatDisplayDate(viewTarget.event_date)}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <div>
                    <div className="text-xs text-slate-400">Country / Region</div>
                    <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                      {viewTarget.country_code && countryFlagMap[viewTarget.country_code.toUpperCase()] && (
                        <img
                          src={countryFlagMap[viewTarget.country_code.toUpperCase()]}
                          alt={viewTarget.country_code}
                          className="h-4 w-6 rounded object-cover border border-slate-700"
                        />
                      )}
                      <span>{viewTarget.country_code || '—'} {viewTarget.region ? `(${viewTarget.region})` : ''}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Fatalities</div>
                    <div className="text-slate-200 font-medium tabular-nums mt-0.5">{viewTarget.fatalities ?? 0}</div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="text-xs text-slate-400">Actors</div>
                    <div className="text-slate-200 mt-0.5">
                      {[viewTarget.actor1, viewTarget.actor2].filter(Boolean).join(' vs. ') || '—'}
                    </div>
                  </div>
                </div>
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

        <AlertDialogContent className="border-slate-800 bg-slate-900 text-slate-100">
          <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
            <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
              <DialogHeader>
                <DialogTitle className="text-slate-100 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-teal-400" />
                  Security Event #{viewTarget?.id}
                </DialogTitle>
              </DialogHeader>
              {viewTarget && (
                <div className="space-y-4 pt-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(viewTarget.event_type)}`}>
                      {viewTarget.event_type || 'Event'}
                    </Badge>
                    <span className="text-xs text-slate-400">{formatDisplayDate(viewTarget.event_date)}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                    <div>
                      <div className="text-xs text-slate-400">Country / Region</div>
                      <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                        {viewTarget.country_code && countryFlagMap[viewTarget.country_code.toUpperCase()] && (
                          <img
                            src={countryFlagMap[viewTarget.country_code.toUpperCase()]}
                            alt={viewTarget.country_code}
                            className="h-4 w-6 rounded object-cover border border-slate-700"
                          />
                        )}
                        <span>{viewTarget.country_code || '—'} {viewTarget.region ? `(${viewTarget.region})` : ''}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Fatalities</div>
                      <div className="text-slate-200 font-medium tabular-nums mt-0.5">{viewTarget.fatalities ?? 0}</div>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="text-xs text-slate-400">Actors</div>
                      <div className="text-slate-200 mt-0.5">
                        {[viewTarget.actor1, viewTarget.actor2].filter(Boolean).join(' vs. ') || '—'}
                      </div>
                    </div>
                  </div>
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

          <AlertDialogHeader>
            <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
              <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
                <DialogHeader>
                  <DialogTitle className="text-slate-100 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-teal-400" />
                    Security Event #{viewTarget?.id}
                  </DialogTitle>
                </DialogHeader>
                {viewTarget && (
                  <div className="space-y-4 pt-2 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(viewTarget.event_type)}`}>
                        {viewTarget.event_type || 'Event'}
                      </Badge>
                      <span className="text-xs text-slate-400">{formatDisplayDate(viewTarget.event_date)}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <div>
                        <div className="text-xs text-slate-400">Country / Region</div>
                        <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                          {viewTarget.country_code && countryFlagMap[viewTarget.country_code.toUpperCase()] && (
                            <img
                              src={countryFlagMap[viewTarget.country_code.toUpperCase()]}
                              alt={viewTarget.country_code}
                              className="h-4 w-6 rounded object-cover border border-slate-700"
                            />
                          )}
                          <span>{viewTarget.country_code || '—'} {viewTarget.region ? `(${viewTarget.region})` : ''}</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400">Fatalities</div>
                        <div className="text-slate-200 font-medium tabular-nums mt-0.5">{viewTarget.fatalities ?? 0}</div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="text-xs text-slate-400">Actors</div>
                        <div className="text-slate-200 mt-0.5">
                          {[viewTarget.actor1, viewTarget.actor2].filter(Boolean).join(' vs. ') || '—'}
                        </div>
                      </div>
                    </div>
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

            <AlertDialogTitle>Delete Security Event?</AlertDialogTitle>
            <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
              <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
                <DialogHeader>
                  <DialogTitle className="text-slate-100 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-teal-400" />
                    Security Event #{viewTarget?.id}
                  </DialogTitle>
                </DialogHeader>
                {viewTarget && (
                  <div className="space-y-4 pt-2 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(viewTarget.event_type)}`}>
                        {viewTarget.event_type || 'Event'}
                      </Badge>
                      <span className="text-xs text-slate-400">{formatDisplayDate(viewTarget.event_date)}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <div>
                        <div className="text-xs text-slate-400">Country / Region</div>
                        <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                          {viewTarget.country_code && countryFlagMap[viewTarget.country_code.toUpperCase()] && (
                            <img
                              src={countryFlagMap[viewTarget.country_code.toUpperCase()]}
                              alt={viewTarget.country_code}
                              className="h-4 w-6 rounded object-cover border border-slate-700"
                            />
                          )}
                          <span>{viewTarget.country_code || '—'} {viewTarget.region ? `(${viewTarget.region})` : ''}</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400">Fatalities</div>
                        <div className="text-slate-200 font-medium tabular-nums mt-0.5">{viewTarget.fatalities ?? 0}</div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="text-xs text-slate-400">Actors</div>
                        <div className="text-slate-200 mt-0.5">
                          {[viewTarget.actor1, viewTarget.actor2].filter(Boolean).join(' vs. ') || '—'}
                        </div>
                      </div>
                    </div>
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

            <AlertDialogDescription className="text-slate-400">
              This action cannot be undone. This will permanently remove the security event from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
            <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
              <DialogHeader>
                <DialogTitle className="text-slate-100 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-teal-400" />
                  Security Event #{viewTarget?.id}
                </DialogTitle>
              </DialogHeader>
              {viewTarget && (
                <div className="space-y-4 pt-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(viewTarget.event_type)}`}>
                      {viewTarget.event_type || 'Event'}
                    </Badge>
                    <span className="text-xs text-slate-400">{formatDisplayDate(viewTarget.event_date)}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                    <div>
                      <div className="text-xs text-slate-400">Country / Region</div>
                      <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                        {viewTarget.country_code && countryFlagMap[viewTarget.country_code.toUpperCase()] && (
                          <img
                            src={countryFlagMap[viewTarget.country_code.toUpperCase()]}
                            alt={viewTarget.country_code}
                            className="h-4 w-6 rounded object-cover border border-slate-700"
                          />
                        )}
                        <span>{viewTarget.country_code || '—'} {viewTarget.region ? `(${viewTarget.region})` : ''}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Fatalities</div>
                      <div className="text-slate-200 font-medium tabular-nums mt-0.5">{viewTarget.fatalities ?? 0}</div>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="text-xs text-slate-400">Actors</div>
                      <div className="text-slate-200 mt-0.5">
                        {[viewTarget.actor1, viewTarget.actor2].filter(Boolean).join(' vs. ') || '—'}
                      </div>
                    </div>
                  </div>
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

          <AlertDialogFooter>
            <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
              <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
                <DialogHeader>
                  <DialogTitle className="text-slate-100 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-teal-400" />
                    Security Event #{viewTarget?.id}
                  </DialogTitle>
                </DialogHeader>
                {viewTarget && (
                  <div className="space-y-4 pt-2 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(viewTarget.event_type)}`}>
                        {viewTarget.event_type || 'Event'}
                      </Badge>
                      <span className="text-xs text-slate-400">{formatDisplayDate(viewTarget.event_date)}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <div>
                        <div className="text-xs text-slate-400">Country / Region</div>
                        <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                          {viewTarget.country_code && countryFlagMap[viewTarget.country_code.toUpperCase()] && (
                            <img
                              src={countryFlagMap[viewTarget.country_code.toUpperCase()]}
                              alt={viewTarget.country_code}
                              className="h-4 w-6 rounded object-cover border border-slate-700"
                            />
                          )}
                          <span>{viewTarget.country_code || '—'} {viewTarget.region ? `(${viewTarget.region})` : ''}</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400">Fatalities</div>
                        <div className="text-slate-200 font-medium tabular-nums mt-0.5">{viewTarget.fatalities ?? 0}</div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="text-xs text-slate-400">Actors</div>
                        <div className="text-slate-200 mt-0.5">
                          {[viewTarget.actor1, viewTarget.actor2].filter(Boolean).join(' vs. ') || '—'}
                        </div>
                      </div>
                    </div>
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

            <AlertDialogCancel className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700">
              Cancel
            </AlertDialogCancel>
            <Dialog open={!!viewTarget} onOpenChange={(open) => !open && setViewTarget(null)}>
              <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-y-auto border-slate-800 bg-slate-900 text-slate-100">
                <DialogHeader>
                  <DialogTitle className="text-slate-100 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-teal-400" />
                    Security Event #{viewTarget?.id}
                  </DialogTitle>
                </DialogHeader>
                {viewTarget && (
                  <div className="space-y-4 pt-2 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-xs ${getEventTypeBadgeClass(viewTarget.event_type)}`}>
                        {viewTarget.event_type || 'Event'}
                      </Badge>
                      <span className="text-xs text-slate-400">{formatDisplayDate(viewTarget.event_date)}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <div>
                        <div className="text-xs text-slate-400">Country / Region</div>
                        <div className="text-slate-200 font-medium flex items-center gap-2 mt-0.5">
                          {viewTarget.country_code && countryFlagMap[viewTarget.country_code.toUpperCase()] && (
                            <img
                              src={countryFlagMap[viewTarget.country_code.toUpperCase()]}
                              alt={viewTarget.country_code}
                              className="h-4 w-6 rounded object-cover border border-slate-700"
                            />
                          )}
                          <span>{viewTarget.country_code || '—'} {viewTarget.region ? `(${viewTarget.region})` : ''}</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400">Fatalities</div>
                        <div className="text-slate-200 font-medium tabular-nums mt-0.5">{viewTarget.fatalities ?? 0}</div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="text-xs text-slate-400">Actors</div>
                        <div className="text-slate-200 mt-0.5">
                          {[viewTarget.actor1, viewTarget.actor2].filter(Boolean).join(' vs. ') || '—'}
                        </div>
                      </div>
                    </div>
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

            <AlertDialogAction
              onClick={async () => {
                if (deleteTargetId !== null) {
                  const id = deleteTargetId;
                  setDeleteTargetId(null);
                  await handleDelete(id);
                  toast.success('Security event deleted');
                }
              }}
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
