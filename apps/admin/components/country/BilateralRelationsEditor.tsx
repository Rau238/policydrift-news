'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface RelationRow {
  id: number;
  country_a_code: string;
  country_b_code: string;
  counterparty_name?: string | null;
  relation_status: 'ally' | 'partner' | 'neutral' | 'tense' | 'hostile';
  key_disputes?: string | null;
  recent_visits?: string | null;
  embassy_presence: number | boolean;
  notes?: string | null;
  source_name?: string | null;
  source_url?: string | null;
  confidence?: string | null;
}

interface CountryOption {
  iso_alpha3: string;
  name_en: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4115';

export function BilateralRelationsEditor({ countryCode }: { countryCode: string }) {
  const [relations, setRelations] = useState<RelationRow[]>([]);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [search, setSearch] = useState('');
  const [counterparty, setCounterparty] = useState('');
  const [relationStatus, setRelationStatus] = useState<RelationRow['relation_status']>('neutral');
  const [keyDisputes, setKeyDisputes] = useState('');
  const [recentVisits, setRecentVisits] = useState('');
  const [embassyPresence, setEmbassyPresence] = useState(true);
  const [notes, setNotes] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [confidence, setConfidence] = useState<'high' | 'medium' | 'low'>('medium');
  const [mirror, setMirror] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [relRes, cRes] = await Promise.all([
        fetch(`${API_BASE}/api/countries/${encodeURIComponent(countryCode)}/relations`, { credentials: 'include' }),
        fetch(`${API_BASE}/api/countries?limit=250`, { credentials: 'include' }),
      ]);
      if (relRes.ok) {
        const d = await relRes.json();
        setRelations(Array.isArray(d.items) ? d.items : []);
      }
      if (cRes.ok) {
        const d = await cRes.json();
        const list = Array.isArray(d.items) ? d.items : Array.isArray(d) ? d : [];
        setCountries(list.filter((c: any) => c.iso_alpha3 && c.iso_alpha3 !== countryCode));
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, [countryCode]);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return countries.slice(0, 40);
    return countries
      .filter((c) => c.name_en.toLowerCase().includes(q) || c.iso_alpha3.toLowerCase().includes(q))
      .slice(0, 40);
  }, [countries, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!counterparty) {
      setError('Select a counterparty country.');
      return;
    }
    if (notes.trim().length > 0 && notes.trim().length < 200) {
      setError('Notes must be at least 200 characters.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/relations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          country_a_code: countryCode,
          country_b_code: counterparty,
          relation_status: relationStatus,
          key_disputes: keyDisputes || null,
          recent_visits: recentVisits || null,
          embassy_presence: embassyPresence,
          notes: notes || null,
          source_name: sourceName || null,
          source_url: sourceUrl || null,
          confidence,
          mirror,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg =
          typeof err?.error === 'string'
            ? err.error
            : err?.error?.message || err?.message || 'Failed to save bilateral relation.';
        setError(msg);
      } else {
        setKeyDisputes('');
        setRecentVisits('');
        setNotes('');
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`${API_BASE}/api/admin/relations/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-teal-400">
          Add / Update Bilateral Relation
        </h3>
        {error && <p className="rounded-lg bg-rose-950/60 px-3 py-2 text-xs text-rose-300">{error}</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Search Counterparty Country</Label>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or ISO code..."
              className="border-slate-700 bg-slate-950 text-slate-100"
            />
            <select
              value={counterparty}
              onChange={(e) => setCounterparty(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">Select counterparty...</option>
              {filteredCountries.map((c) => (
                <option key={c.iso_alpha3} value={c.iso_alpha3}>
                  {c.name_en} ({c.iso_alpha3})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Relation Status</Label>
            <select
              value={relationStatus}
              onChange={(e) => setRelationStatus(e.target.value as RelationRow['relation_status'])}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="ally">Ally</option>
              <option value="partner">Partner</option>
              <option value="neutral">Neutral</option>
              <option value="tense">Tense</option>
              <option value="hostile">Hostile</option>
            </select>
            <label className="mt-2 flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={embassyPresence}
                onChange={(e) => setEmbassyPresence(e.target.checked)}
              />
              Embassy Presence
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={mirror}
                onChange={(e) => setMirror(e.target.checked)}
              />
              Mirror (also upsert B → A with same relation_status)
            </label>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Key Disputes</Label>
            <Textarea
              value={keyDisputes}
              onChange={(e) => setKeyDisputes(e.target.value)}
              className="border-slate-700 bg-slate-950 text-slate-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Recent Visits</Label>
            <Textarea
              value={recentVisits}
              onChange={(e) => setRecentVisits(e.target.value)}
              className="border-slate-700 bg-slate-950 text-slate-100"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-slate-300">Notes (min 200 chars)</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Detailed bilateral assessment (minimum 200 characters)..."
            className="border-slate-700 bg-slate-950 text-slate-100"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            value={sourceName}
            onChange={(e) => setSourceName(e.target.value)}
            placeholder="Source Name"
            className="border-slate-700 bg-slate-950 text-slate-100"
          />
          <Input
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="Source URL"
            className="border-slate-700 bg-slate-950 text-slate-100"
          />
          <select
            value={confidence}
            onChange={(e) => setConfidence(e.target.value as 'high' | 'medium' | 'low')}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
          >
            <option value="high">High confidence</option>
            <option value="medium">Medium confidence</option>
            <option value="low">Low confidence</option>
          </select>
        </div>
        <Button type="submit" disabled={saving} className="bg-teal-600 hover:bg-teal-500">
          {saving ? 'Saving...' : 'Save Relation'}
        </Button>
      </form>

      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recorded Bilateral Relations ({relations.length})
        </h4>
        <div className="divide-y divide-slate-800">
          {relations.map((r) => (
            <div key={r.id} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <span className="font-semibold text-slate-100">
                  {r.counterparty_name || r.country_b_code} ({r.country_b_code})
                </span>
                <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 text-xs uppercase text-slate-300">
                  {r.relation_status}
                </span>
                {r.key_disputes && <p className="mt-0.5 text-xs text-slate-400">{r.key_disputes}</p>}
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleDelete(r.id)}
                className="text-xs text-rose-400 hover:text-rose-300"
              >
                Delete
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
