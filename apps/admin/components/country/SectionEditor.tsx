'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { getSectionDefinition } from '@/lib/country/sections';
import { validateDescription } from '@/lib/country/description-validator';
import { SourceBadge, ConfidenceLevel } from './SourceBadge';
import { StandardDescriptionGroups } from './StandardDescriptionGroups';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SelectPopover } from '@/app/_components/SelectPopover';
import { DatePickerPopover } from '@/app/_components/DatePickerPopover';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

interface SectionEntry {
  id: number;
  country_code: string;
  section_key: string;
  payload: Record<string, any>;
  source_name: string;
  source_url: string;
  confidence: ConfidenceLevel;
  last_verified: string;
  status: 'draft' | 'published';
}

export interface SectionEditorProps {
  sectionKey: string;
  countryCode: string;
}

function formatFieldValue(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return JSON.stringify(v, null, 2);
  return String(v);
}

function hydrateStdPayload(raw: Record<string, any>, entry?: { as_of?: string; last_verified?: string; source_type?: string }) {
  return {
    ...raw,
    headline: raw.headline || raw.title || raw.name || '',
    summary: raw.summary || raw.description || '',
    body: raw.body || raw.notes || raw.description || '',
    as_of: raw.as_of || entry?.as_of || entry?.last_verified || '',
    source_type: raw.source_type || entry?.source_type || 'official',
    geographic_scope: raw.geographic_scope || 'national',
    classification: raw.classification || 'public',
  };
}

export function SectionEditor({ sectionKey, countryCode }: SectionEditorProps) {
  const def = getSectionDefinition(sectionKey);
  const [entries, setEntries] = useState<SectionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [payload, setPayload] = useState<Record<string, string>>({});
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [confidence, setConfidence] = useState<ConfidenceLevel>('reported');
  const [lastVerified, setLastVerified] = useState(() => new Date().toISOString().slice(0, 10));
  const [contradictingSources, setContradictingSources] = useState<Array<{ url: string; claim: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: number; actor_id: string; action: string; diff: any; created_at: string }>>([]);
  const [stdPayload, setStdPayload] = useState<Record<string, any>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showJson, setShowJson] = useState(false);
  const [selectedAuditLog, setSelectedAuditLog] = useState<{
    id: number;
    actor_id: string;
    action: string;
    diff: any;
    created_at: string;
  } | null>(null);
  const [showAllAudit, setShowAllAudit] = useState(false);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${API_BASE}/api/countries/${encodeURIComponent(countryCode)}/sections/${encodeURIComponent(sectionKey)}?includeDrafts=1`,
        { credentials: 'include' }
      );
      if (!res.ok) throw new Error(`Failed to load ${sectionKey} (${res.status})`);
      const data = await res.json();
      const list = Array.isArray(data?.entries) ? data.entries : [];
      setEntries(list);
      if (list.length > 0) {
        const first = list[0];
        const rawPayload = first.payload || {};
        const normalized: Record<string, string> = {};
        for (const [k, v] of Object.entries(rawPayload)) {
          if (Array.isArray(v)) {
            normalized[k] = v.some((item) => typeof item === 'object' && item !== null)
              ? JSON.stringify(v, null, 2)
              : v.join(', ');
          } else if (typeof v === 'object' && v !== null) {
            normalized[k] = JSON.stringify(v, null, 2);
          } else {
            normalized[k] = v == null ? '' : String(v);
          }
        }
        setPayload(normalized);
        setSourceName(first.source_name || '');
        setSourceUrl(first.source_url || '');
        setConfidence(first.confidence || 'reported');
        setLastVerified(first.last_verified || new Date().toISOString().slice(0, 10));
        setContradictingSources(
          Array.isArray(rawPayload.contradicting_sources)
            ? rawPayload.contradicting_sources.map((c: any) => ({
                url: String(c?.url || ''),
                claim: String(c?.claim || ''),
              }))
            : []
        );
        setStdPayload(hydrateStdPayload(rawPayload, first));
        if (def?.allowMultiple) {
          setEditingId(first.id);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load section data');
    } finally {
      setLoading(false);
    }
  }, [countryCode, sectionKey, def?.allowMultiple]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const activeEntryId = editingId ?? (!def?.allowMultiple && entries.length > 0 ? entries[0].id : null);

  useEffect(() => {
    if (!activeEntryId) {
      setAuditLogs([]);
      return;
    }
    let cancelled = false;
    fetch(`${API_BASE}/api/admin/entries/${activeEntryId}/history?limit=100`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.audit_logs)) {
          setAuditLogs(data.audit_logs);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeEntryId, entries]);

  if (!def) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
        Unknown section key: {sectionKey}
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    setFormError(null);
    const parsedPayload: Record<string, any> = {};
    for (const field of def!.fields) {
      const raw = payload[field.name];
      const val = formatFieldValue(raw).trim();
      if (field.required && !val) {
        toast.error(`${field.label} is required`);
        return;
      }
      if (field.minLength && val.length < field.minLength) {
        toast.error(`${field.label} must be at least ${field.minLength} characters (currently ${val.length})`);
        return;
      }
      if ((val.startsWith('{') && val.endsWith('}')) || (val.startsWith('[') && val.endsWith(']'))) {
        try {
          parsedPayload[field.name] = JSON.parse(val);
        } catch {
          toast.error(`${field.label} contains invalid JSON`);
          return;
        }
      } else {
        parsedPayload[field.name] = val;
      }
    }
    if (!sourceName.trim() || !sourceUrl.trim()) {
      toast.error('Source name and source URL are required');
      return;
    }

    const serializedPayload: Record<string, any> = {};
    for (const field of def!.fields) {
      const raw = String(payload[field.name] ?? '').trim();
      if (field.type === 'list') {
        serializedPayload[field.name] = raw
          ? raw.split(',').map((s) => s.trim()).filter(Boolean)
          : [];
      } else if (field.type === 'number') {
        if (raw !== '') {
          const num = Number(raw);
          serializedPayload[field.name] = Number.isFinite(num) ? num : raw;
        }
      } else if (raw !== '') {
        if (field.type === 'textarea' && (raw.startsWith('[') || raw.startsWith('{'))) {
          try {
            serializedPayload[field.name] = JSON.parse(raw);
          } catch {
            toast.error(`${field.label} must be valid JSON`);
            return;
          }
        } else {
          serializedPayload[field.name] = raw;
        }
      }
    }

    const cleanedContradictions = contradictingSources
      .map((c) => ({ url: c.url.trim(), claim: c.claim.trim() }))
      .filter((c) => c.url || c.claim);

    for (const [k, v] of Object.entries(stdPayload)) {
      if (k === 'verification_history' || k === 'contradicting_sources') continue;
      if (v !== undefined && v !== null && v !== '') {
        if (Array.isArray(v) && v.length === 0) continue;
        serializedPayload[k] = v;
      }
    }
    if (cleanedContradictions.length > 0) {
      serializedPayload.contradicting_sources = cleanedContradictions;
    }

    const sectionSpecs: Record<string, any> = {};
    for (const f of def!.fields) {
      sectionSpecs[f.name] = { type: f.type, required: f.required, minLength: f.minLength };
    }
    const validation = validateDescription(serializedPayload, sectionSpecs);
    if (!validation.ok) {
      const nextErrs: Record<string, string> = {};
      for (const msg of validation.errors) {
        const key = msg.split(' ')[0].replace(/[^a-zA-Z0-9_]/g, '');
        if (key && !nextErrs[key]) nextErrs[key] = msg;
      }
      setFieldErrors(nextErrs);
      setFormError(validation.errors[0] || 'Validation failed');
      toast.error(validation.errors[0] || 'Validation failed');
      return;
    }
    setFieldErrors({});

    setSaving(true);
    try {
      const existingSingle = !def!.allowMultiple && entries.length > 0 ? entries[0] : null;
      const targetId = editingId ?? existingSingle?.id ?? null;
      const url = targetId
        ? `${API_BASE}/api/admin/sections/${targetId}`
        : `${API_BASE}/api/admin/countries/${encodeURIComponent(countryCode)}/sections/${encodeURIComponent(sectionKey)}`;

      const res = await fetch(url, {
        method: targetId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          payload: serializedPayload,
          source_name: sourceName.trim(),
          source_url: sourceUrl.trim(),
          confidence,
          last_verified: lastVerified,
          status: 'published',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg =
          Array.isArray(data?.errors) && data.errors.length > 0
            ? data.errors.join(' • ')
            : typeof data?.error === 'string'
              ? data.error
              : data?.error?.message || data?.message || `Save failed (${res.status})`;
        setFormError(errMsg);
        throw new Error(errMsg);
      }
      toast.success(editingId ? `${def!.label} updated` : `${def!.label} saved`);
      setEditingId(null);
      await loadEntries();
    } catch (err: any) {
      const msg =
        typeof err?.error === 'string'
          ? err.error
          : err?.error?.message || (typeof err?.message === 'string' ? err.message : 'Save failed');
      toast.error(msg === '[object Object]' ? 'Save failed' : msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      const res = await fetch(`${API_BASE}/api/admin/sections/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('Entry deleted');
      await loadEntries();
    } catch (err: any) {
      toast.error(err?.message || 'Delete failed');
    }
  }

  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0b1120] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">{def.label}</h3>
        <div className="flex items-center gap-2">
          {entries.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const sibling = entries[0]?.payload || {};
                const blanked: Record<string, any> = {};
                for (const [k, v] of Object.entries(sibling)) {
                  if (k === 'verification_history') continue;
                  if (Array.isArray(v)) blanked[k] = [];
                  else if (typeof v === 'object' && v !== null) blanked[k] = {};
                  else if (typeof v === 'boolean') blanked[k] = false;
                  else blanked[k] = '';
                }
                setStdPayload(blanked);
                setPayload({});
                setContradictingSources([]);
                toast.success('Loaded structure from previous entry');
              }}
              className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
            >
              Load from previous entry
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowJson((prev) => !prev)}
            className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
          >
            {showJson ? 'Hide JSON' : 'View as JSON'}
          </Button>
          <span className="text-xs text-slate-400">{entries.length} entry(ies)</span>
        </div>
      </div>

      {showJson && (
        <pre className="max-h-64 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-emerald-300">
          {JSON.stringify({ ...stdPayload, ...payload, contradicting_sources: contradictingSources }, null, 2)}
        </pre>
      )}

      {loading && <div className="text-xs text-slate-400">Loading {def.label}...</div>}
      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
          {error}
        </div>
      )}
      {!loading && !error && entries.length === 0 && (
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
          No data recorded for this country.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <StandardDescriptionGroups
          part="top"
          stdPayload={stdPayload}
          setStdPayload={setStdPayload}
          fieldErrors={fieldErrors}
          contradictingSources={contradictingSources}
          setContradictingSources={setContradictingSources}
        />

        <div className="border-t border-slate-800 pt-3">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Section-specific data
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {def.fields.map((field) => (
          <div
            key={field.name}
            className={`space-y-1.5 ${field.type === 'textarea' ? 'sm:col-span-2' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <Label className="text-xs text-slate-300">
                {field.label}
                {field.required && <span className="text-rose-400"> *</span>}
                {field.minLength && (
                  <span className="ml-2 text-[11px] text-slate-500">
                    (min {field.minLength} chars: {(payload[field.name] || '').length}/{field.minLength})
                  </span>
                )}
              </Label>
              {field.type === 'textarea' &&
                (field.label.includes('JSON') || field.placeholder?.includes('JSON')) && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      try {
                        const parsed = JSON.parse(payload[field.name] || '');
                        setPayload((p) => ({
                          ...p,
                          [field.name]: JSON.stringify(parsed, null, 2),
                        }));
                      } catch {
                        toast.error(`Invalid JSON in ${field.label}`);
                      }
                    }}
                    className="h-6 rounded-md border-slate-700 bg-slate-900 px-2 text-[11px] text-slate-200 hover:bg-slate-800"
                  >
                    Format JSON
                  </Button>
                )}
            </div>
            {field.type === 'textarea' ? (
              <>
                <Textarea
                  rows={4}
                  value={payload[field.name] || ''}
                  onChange={(e) => setPayload((p) => ({ ...p, [field.name]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="rounded-xl border-slate-800 bg-slate-950/90 text-sm text-slate-100"
                />
                {(field.label.includes('JSON') || field.placeholder?.includes('JSON')) &&
                  (() => {
                    try {
                      const parsed = JSON.parse(payload[field.name] || '');
                      if (Array.isArray(parsed) && parsed.length > 0) {
                        return (
                          <div className="mt-1.5 grid grid-cols-1 gap-2 rounded-lg border border-slate-800/70 bg-slate-950/60 p-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {parsed.map((item, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200"
                              >
                                {item && typeof item === 'object'
                                  ? Object.values(item as Record<string, unknown>)
                                      .filter(Boolean)
                                      .join(' — ')
                                  : String(item)}
                              </span>
                            ))}
                          </div>
                        );
                      }
                      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                        const entries = Object.entries(parsed as Record<string, unknown>);
                        if (entries.length > 0) {
                          return (
                            <div className="mt-1.5 grid grid-cols-1 gap-2 rounded-lg border border-slate-800/70 bg-slate-950/60 p-2.5 sm:grid-cols-2 lg:grid-cols-3">
                              {entries.map(([k, v]) => (
                                <span
                                  key={k}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200"
                                >
                                  <span className="text-slate-400">{k.replace(/_/g, ' ')}:</span>
                                  <span className="font-medium text-teal-300">{String(v)}</span>
                                </span>
                              ))}
                            </div>
                          );
                        }
                      }
                    } catch {
                      return null;
                    }
                    return null;
                  })()}
              </>
            ) : field.type === 'select' ? (
              <SelectPopover
                value={payload[field.name] || ''}
                onChange={(val) => setPayload((p) => ({ ...p, [field.name]: val }))}
                options={(field.options || []).map((opt) => ({ value: opt, label: opt }))}
                placeholder="Select..."
              />
            ) : (
              <Input
                type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
                value={payload[field.name] || ''}
                onChange={(e) => setPayload((p) => ({ ...p, [field.name]: e.target.value }))}
                placeholder={field.placeholder}
                className="h-10 rounded-xl border-slate-800 bg-slate-950/90 text-sm text-slate-100"
              />
            )}
          </div>
        ))}
          </div>
        </div>

        <StandardDescriptionGroups
          part="bottom"
          stdPayload={stdPayload}
          setStdPayload={setStdPayload}
          fieldErrors={fieldErrors}
          contradictingSources={contradictingSources}
          setContradictingSources={setContradictingSources}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Source Name *</Label>
            <Input
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="e.g. World Bank, SIPRI"
              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 text-sm text-slate-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Source URL *</Label>
            <Input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
              className="h-10 rounded-xl border-slate-800 bg-slate-950/90 text-sm text-slate-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Confidence *</Label>
            <SelectPopover
              value={confidence}
              onChange={(val) => setConfidence(val as ConfidenceLevel)}
              options={[
                { value: 'verified', label: 'Verified' },
                { value: 'reported', label: 'Reported' },
                { value: 'estimated', label: 'Estimated' },
              ]}
              placeholder="Select confidence..."
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">Last Verified *</Label>
            <DatePickerPopover
              value={lastVerified}
              onChange={(val) => setLastVerified(val)}
            />
          </div>
        </div>

        {/* Contested sources repeater */}
        <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold uppercase tracking-wide text-amber-300">
              Contested ({contradictingSources.length})
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setContradictingSources((prev) => [...prev, { url: '', claim: '' }])}
              className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add Contradicting Source
            </Button>
          </div>
          {contradictingSources.length === 0 ? (
            <div className="text-xs text-slate-400">No contradicting sources recorded.</div>
          ) : (
            <div className="space-y-2">
              {contradictingSources.map((cs, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                  <Input
                    value={cs.url}
                    onChange={(e) =>
                      setContradictingSources((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item))
                      )
                    }
                    placeholder="https://..."
                    className="h-9 rounded-lg border-slate-800 bg-slate-950/90 text-xs text-slate-100"
                  />
                  <Input
                    value={cs.claim}
                    onChange={(e) =>
                      setContradictingSources((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, claim: e.target.value } : item))
                      )
                    }
                    placeholder="Conflicting claim..."
                    className="h-9 rounded-lg border-slate-800 bg-slate-950/90 text-xs text-slate-100"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setContradictingSources((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="h-9 w-9 shrink-0 rounded-lg border-rose-500/30 bg-rose-500/10 p-0 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                    title="Remove contradicting source"
                    aria-label="Remove contradicting source"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Approvals / Audit Log Table */}
        {activeEntryId && (
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Approvals &amp; Audit Log (Entry #{activeEntryId})
              </span>
              <span className="text-[11px] text-slate-400">{auditLogs.length} total</span>
            </div>
            {auditLogs.length === 0 ? (
              <div className="text-xs text-slate-500">No audit log entries yet.</div>
            ) : (
              <div className="max-h-64 overflow-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-900 text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Action</th>
                      <th className="px-3 py-2">Actor</th>
                      <th className="px-3 py-2">Changes</th>
                      <th className="px-3 py-2 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {[...auditLogs]
                      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                      .map((log) => {
                        const changedKeys =
                          log.diff && typeof log.diff === 'object' ? Object.keys(log.diff) : [];
                        return (
                          <tr key={log.id} className="hover:bg-slate-900/50">
                            <td className="whitespace-nowrap px-3 py-2 text-slate-400">
                              {String(log.created_at).slice(0, 19).replace('T', ' ')}
                            </td>
                            <td className="px-3 py-2">
                              <span className="rounded bg-teal-500/15 px-1.5 py-0.5 text-[11px] font-semibold uppercase text-teal-300">
                                {log.action}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-slate-300">{log.actor_id}</td>
                            <td className="px-3 py-2 text-slate-400">
                              {changedKeys.length > 0 ? changedKeys.join(', ') : '—'}
                            </td>
                            <td className="px-3 py-2 text-right">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedAuditLog(log)}
                                className="h-6 border-slate-700 bg-slate-900 px-2 text-[11px] text-slate-200 hover:bg-slate-800"
                              >
                                View
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Audit Log Details Modal */}
        {selectedAuditLog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-950 p-5 shadow-2xl">
              <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-semibold text-white">
                    Audit Log #{selectedAuditLog.id} · {selectedAuditLog.action.toUpperCase()}
                  </h4>
                  <p className="text-xs text-slate-400">
                    By {selectedAuditLog.actor_id} on{' '}
                    {String(selectedAuditLog.created_at).slice(0, 19).replace('T', ' ')}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedAuditLog(null)}
                  className="h-7 border-slate-700 bg-slate-900 px-2.5 text-xs text-slate-200"
                >
                  Close
                </Button>
              </div>
              <div className="max-h-96 overflow-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-[11px] uppercase text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Field</th>
                      <th className="px-3 py-2">Before</th>
                      <th className="px-3 py-2">After</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {selectedAuditLog.diff && typeof selectedAuditLog.diff === 'object' ? (
                      Object.entries(selectedAuditLog.diff).map(([k, v]: [string, any]) => (
                        <tr key={k}>
                          <td className="px-3 py-2 font-mono font-semibold text-slate-200">{k}</td>
                          <td className="px-3 py-2 text-rose-300">
                            {v && typeof v === 'object' && 'from' in v
                              ? JSON.stringify(v.from)
                              : '—'}
                          </td>
                          <td className="px-3 py-2 text-emerald-300">
                            {v && typeof v === 'object' && 'to' in v
                              ? JSON.stringify(v.to)
                              : JSON.stringify(v)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-3 py-3 text-center text-slate-500">
                          No diff details available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <Button type="submit" disabled={saving} className="bg-teal-600 text-white hover:bg-teal-500">
          {saving ? 'Saving...' : 'Save Section'}
        </Button>
        {formError && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            {formError}
          </div>
        )}
      </form>

      {def.allowMultiple && entries.length > 0 && (
        <div className="space-y-3 pt-2">
          {entries.map((entry) => (
            <div key={entry.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 text-xs text-slate-200">
                  {Object.entries(entry.payload || {}).map(([k, v]) => {
                    const fieldLabel =
                      def.fields.find((f) => ((f as any).key || f.name) === k)?.label ||
                      k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
                    return (
                      <div key={k}>
                        <span className="font-semibold text-slate-400">{fieldLabel}: </span>
                        <span>
                          {Array.isArray(v)
                            ? v
                                .map((item) =>
                                  item && typeof item === 'object'
                                    ? Object.values(item as Record<string, unknown>)
                                        .filter(Boolean)
                                        .join(' — ')
                                    : String(item)
                                )
                                .join(' • ')
                            : v && typeof v === 'object'
                              ? Object.entries(v as Record<string, unknown>)
                                  .filter(([, fv]) => fv !== null && fv !== undefined && fv !== '')
                                  .map(([fk, fv]) => `${fk}: ${String(fv)}`)
                                  .join(' · ')
                              : String(v)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const nextPayload: Record<string, string> = {};
                      for (const [k, v] of Object.entries(entry.payload || {})) {
                        nextPayload[k] = v === null || v === undefined ? '' : String(v);
                      }
                      setPayload(nextPayload);
                      setSourceName(entry.source_name || '');
                      setSourceUrl(entry.source_url || '');
                      setConfidence(entry.confidence || 'reported');
                      setLastVerified((entry.last_verified || '').slice(0, 10) || new Date().toISOString().slice(0, 10));
                      setContradictingSources(
                        Array.isArray(entry.payload?.contradicting_sources)
                          ? entry.payload.contradicting_sources.map((c: any) => ({
                              url: String(c?.url || ''),
                              claim: String(c?.claim || ''),
                            }))
                          : []
                      );
                      setEditingId(entry.id);
                      setStdPayload(hydrateStdPayload(entry.payload || {}, entry));
                      setFormError(null);
                    }}
                    className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(entry.id)}
                    className="h-7 border-rose-500/30 bg-rose-500/10 px-2.5 text-xs text-rose-400 hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    Delete
                  </Button>
                </div>
              </div>
              <SourceBadge
                sourceName={entry.source_name}
                sourceUrl={entry.source_url}
                confidence={entry.confidence}
                lastVerified={entry.last_verified}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
