'use client';

import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DatePickerPopover } from '@/app/_components/DatePickerPopover';
import { SelectPopover } from '@/app/_components/SelectPopover';

export interface StandardDescriptionGroupsProps {
  stdPayload: Record<string, any>;
  setStdPayload: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  fieldErrors: Record<string, string>;
  contradictingSources: Array<{ url: string; claim: string }>;
  setContradictingSources: React.Dispatch<React.SetStateAction<Array<{ url: string; claim: string }>>>;
  part: 'top' | 'bottom';
}

function GroupSummary({ title, hasError }: { title: string; hasError: boolean }) {
  return (
    <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-200">
      <span className="flex items-center gap-2">
        <span>{title}</span>
        {hasError && <span className="h-2 w-2 rounded-full bg-rose-500" title="Has validation errors" />}
      </span>
      <span className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] font-medium normal-case text-slate-300 hover:bg-slate-800">
        Toggle
      </span>
    </summary>
  );
}

function TextWithCounter({
  label,
  fieldKey,
  value,
  minLength,
  error,
  multiline = true,
  onChange,
}: {
  label: string;
  fieldKey: string;
  value: string;
  minLength?: number;
  error?: string;
  multiline?: boolean;
  onChange: (val: string) => void;
}) {
  const len = value.trim().length;
  const counterColor =
    minLength && len > 0 && len < minLength ? 'text-rose-400' : 'text-slate-500';
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-slate-300">{label}</Label>
        <span className={`text-[11px] ${counterColor}`}>
          {len}
          {minLength ? ` / ${minLength} min` : ' chars'}
        </span>
      </div>
      {multiline ? (
        <Textarea
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="rounded-xl border-slate-800 bg-slate-950/90 text-sm text-slate-100"
        />
      ) : (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 rounded-xl border-slate-800 bg-slate-950/90 text-sm text-slate-100"
        />
      )}
      {error && <div className="text-[11px] text-rose-400">{error}</div>}
    </div>
  );
}

export function StandardDescriptionGroups({
  stdPayload,
  setStdPayload,
  fieldErrors,
  contradictingSources,
  setContradictingSources,
  part,
}: StandardDescriptionGroupsProps) {
  const setField = (key: string, val: any) =>
    setStdPayload((prev) => ({ ...prev, [key]: val }));

  const hasErr = (keys: string[]) => keys.some((k) => Boolean(fieldErrors[k]));

  if (part === 'top') {
    const keyNumbers: Array<{ label: string; value: string; unit: string; year: string }> =
      Array.isArray(stdPayload.key_numbers) ? stdPayload.key_numbers : [];
    const trend = stdPayload.trend && typeof stdPayload.trend === 'object' ? stdPayload.trend : {};

    return (
      <div className="space-y-3">
        {/* Group A: Identity */}
        <details open className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <GroupSummary
            title="Group A · Identity"
            hasError={hasErr(['headline', 'summary', 'body', 'why_it_matters', 'impact'])}
          />
          <div className="mt-3 space-y-3">
            <TextWithCounter
              label="Headline"
              fieldKey="headline"
              value={String(stdPayload.headline || '')}
              multiline={false}
              error={fieldErrors.headline}
              onChange={(v) => setField('headline', v)}
            />
            <TextWithCounter
              label="Summary"
              fieldKey="summary"
              value={String(stdPayload.summary || '')}
              error={fieldErrors.summary}
              onChange={(v) => setField('summary', v)}
            />
            <TextWithCounter
              label="Body"
              fieldKey="body"
              value={String(stdPayload.body || '')}
              minLength={200}
              error={fieldErrors.body}
              onChange={(v) => setField('body', v)}
            />
            <TextWithCounter
              label="Why It Matters"
              fieldKey="why_it_matters"
              value={String(stdPayload.why_it_matters || '')}
              minLength={200}
              error={fieldErrors.why_it_matters}
              onChange={(v) => setField('why_it_matters', v)}
            />
            <TextWithCounter
              label="Impact"
              fieldKey="impact"
              value={String(stdPayload.impact || '')}
              error={fieldErrors.impact}
              onChange={(v) => setField('impact', v)}
            />
          </div>
        </details>

        {/* Group B: Analysis */}
        <details open className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <GroupSummary
            title="Group B · Analysis"
            hasError={hasErr([
              'trend',
              'outlook',
              'caveats',
              'methodology',
              'severity_rationale',
              'confidence_rationale',
            ])}
          />
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs text-slate-300">Trend Direction</Label>
                <SelectPopover
                  value={String(trend.direction || '')}
                  onChange={(v) => setField('trend', { ...trend, direction: v })}
                  placeholder="Select direction..."
                  options={[
                    { value: 'improving', label: 'improving' },
                    { value: 'stable', label: 'stable' },
                    { value: 'worsening', label: 'worsening' },
                    { value: 'mixed', label: 'mixed' },
                  ]}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-300">Trend Since</Label>
                <DatePickerPopover
                  value={String(trend.since || '').slice(0, 10)}
                  onChange={(v) => setField('trend', { ...trend, since: v })}
                />
              </div>
            </div>
            <TextWithCounter
              label="Outlook"
              fieldKey="outlook"
              value={String(stdPayload.outlook || '')}
              minLength={200}
              error={fieldErrors.outlook}
              onChange={(v) => setField('outlook', v)}
            />
            <TextWithCounter
              label="Caveats"
              fieldKey="caveats"
              value={String(stdPayload.caveats || '')}
              error={fieldErrors.caveats}
              onChange={(v) => setField('caveats', v)}
            />
            <TextWithCounter
              label="Methodology"
              fieldKey="methodology"
              value={String(stdPayload.methodology || '')}
              error={fieldErrors.methodology}
              onChange={(v) => setField('methodology', v)}
            />
            <TextWithCounter
              label="Severity Rationale"
              fieldKey="severity_rationale"
              value={String(stdPayload.severity_rationale || '')}
              minLength={100}
              error={fieldErrors.severity_rationale}
              onChange={(v) => setField('severity_rationale', v)}
            />
            <TextWithCounter
              label="Confidence Rationale"
              fieldKey="confidence_rationale"
              value={String(stdPayload.confidence_rationale || '')}
              minLength={80}
              error={fieldErrors.confidence_rationale}
              onChange={(v) => setField('confidence_rationale', v)}
            />
          </div>
        </details>

        {/* Group C: Facts */}
        <details className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <GroupSummary
            title="Group C · Facts"
            hasError={hasErr(['key_numbers', 'as_of', 'geographic_scope', 'legal_basis'])}
          />
          <div className="mt-3 space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-slate-300">
                  Key Numbers ({keyNumbers.length})
                  {fieldErrors?.key_numbers?.[0] && (
                    <span className="ml-2 text-[11px] font-normal text-rose-400">
                      {fieldErrors.key_numbers[0]}
                    </span>
                  )}
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setField('key_numbers', [
                      ...keyNumbers,
                      { label: '', value: '', unit: '', year: '' },
                    ])
                  }
                  className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
                >
                  + Add Row
                </Button>
              </div>
              {keyNumbers.map((row, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <Input
                    value={String(row.label || '')}
                    onChange={(e) =>
                      setField(
                        'key_numbers',
                        keyNumbers.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r))
                      )
                    }
                    placeholder="Label"
                    className="h-8 text-xs"
                  />
                  <Input
                    value={String(row.value || '')}
                    onChange={(e) =>
                      setField(
                        'key_numbers',
                        keyNumbers.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r))
                      )
                    }
                    placeholder="Value"
                    className="h-8 text-xs"
                  />
                  <Input
                    value={String(row.unit || '')}
                    onChange={(e) =>
                      setField(
                        'key_numbers',
                        keyNumbers.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r))
                      )
                    }
                    placeholder="Unit"
                    className="h-8 text-xs"
                  />
                  <Input
                    value={String(row.year || '')}
                    onChange={(e) =>
                      setField(
                        'key_numbers',
                        keyNumbers.map((r, i) => (i === idx ? { ...r, year: e.target.value } : r))
                      )
                    }
                    placeholder="Year"
                    className="h-8 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setField(
                        'key_numbers',
                        keyNumbers.filter((_, i) => i !== idx)
                      )
                    }
                    className="h-9 shrink-0 rounded-lg border-rose-500/30 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="space-y-1">
                <Label className="text-xs text-slate-300">As Of</Label>
                <div className="w-full [&_button]:w-full">
                  <DatePickerPopover
                    value={String(stdPayload.as_of || '').slice(0, 10)}
                    onChange={(v) => setField('as_of', v)}
                  />
                </div>
                {fieldErrors.as_of && (
                  <div className="text-[11px] text-rose-400">{fieldErrors.as_of}</div>
                )}
              </div>
              <TextWithCounter
                label="Geographic Scope"
                fieldKey="geographic_scope"
                value={String(stdPayload.geographic_scope || '')}
                multiline={false}
                error={fieldErrors.geographic_scope}
                onChange={(v) => setField('geographic_scope', v)}
              />
              <TextWithCounter
                label="Legal Basis"
                fieldKey="legal_basis"
                value={String(stdPayload.legal_basis || '')}
                multiline={false}
                error={fieldErrors.legal_basis}
                onChange={(v) => setField('legal_basis', v)}
              />
            </div>
          </div>
        </details>
      </div>
    );
  }

  // part === 'bottom': Groups D, E, F, G
  const corroborating: Array<{ url: string; note: string }> = Array.isArray(
    stdPayload.corroborating_sources
  )
    ? stdPayload.corroborating_sources
    : [];
  const actors: Array<{ type: string; name: string }> = Array.isArray(stdPayload.actors)
    ? stdPayload.actors
    : [];
  const stakeholderPositions: Array<{ actor: string; position: string }> = Array.isArray(
    stdPayload.stakeholder_positions
  )
    ? stdPayload.stakeholder_positions
    : [];
  const relatedEvents: Array<{ entry_id: string; relation: string }> = Array.isArray(
    stdPayload.related_events
  )
    ? stdPayload.related_events
    : [];
  const crossLinks: Array<{ section: string; entry_id: string }> = Array.isArray(
    stdPayload.cross_links
  )
    ? stdPayload.cross_links
    : [];
  const media: Array<{ type: string; url: string }> = Array.isArray(stdPayload.media)
    ? stdPayload.media
    : [];
  const verificationHistory: Array<{ date: string; from: string; to: string; by?: string }> =
    Array.isArray(stdPayload.verification_history) ? stdPayload.verification_history : [];

  return (
    <div className="space-y-3">
      {/* Group D: Sources */}
      <details className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
        <GroupSummary
          title="Group D · Sources"
          hasError={hasErr([
            'source_type',
            'source_published_at',
            'language_original',
            'translated',
            'corroborating_sources',
            'contradicting_sources',
          ])}
        />
        <div className="mt-3 space-y-3">
          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-4">
            <div className="space-y-1">
              <Label className="text-xs text-slate-300">Source Type</Label>
              <SelectPopover
                value={String(stdPayload.source_type || '')}
                onChange={(v) => setField('source_type', v)}
                placeholder="Select type..."
                options={[
                  { value: 'official', label: 'official' },
                  { value: 'ngo', label: 'ngo' },
                  { value: 'media', label: 'media' },
                  { value: 'leaked', label: 'leaked' },
                  { value: 'academic', label: 'academic' },
                ]}
              />
              {fieldErrors.source_type && (
                <div className="text-[11px] text-rose-400">{fieldErrors.source_type}</div>
              )}
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-300">Published At</Label>
              <div className="w-full [&_button]:w-full">
                <DatePickerPopover
                  value={String(stdPayload.source_published_at || '').slice(0, 10)}
                  onChange={(v) => setField('source_published_at', v)}
                />
              </div>
              {fieldErrors.source_published_at && (
                <div className="text-[11px] text-rose-400">{fieldErrors.source_published_at}</div>
              )}
            </div>
            <TextWithCounter
              label="Original Language"
              fieldKey="language_original"
              value={String(stdPayload.language_original || '')}
              multiline={false}
              error={fieldErrors.language_original}
              onChange={(v) => setField('language_original', v)}
            />
            <div className="space-y-1">
              <Label className="text-xs text-slate-300">Translation</Label>
              <label className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/90 px-3 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={Boolean(stdPayload.translated)}
                  onChange={(e) => setField('translated', e.target.checked)}
                />
                <span>Translated</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-slate-300">
                Corroborating Sources ({corroborating.length})
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setField('corroborating_sources', [...corroborating, { url: '', note: '' }])
                }
                className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
              >
                + Add
              </Button>
            </div>
            {corroborating.map((cs, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                <Input
                  value={String(cs.url || '')}
                  onChange={(e) =>
                    setField(
                      'corroborating_sources',
                      corroborating.map((r, i) => (i === idx ? { ...r, url: e.target.value } : r))
                    )
                  }
                  placeholder="https://..."
                  className="h-8 text-xs"
                />
                <Input
                  value={String(cs.note || '')}
                  onChange={(e) =>
                    setField(
                      'corroborating_sources',
                      corroborating.map((r, i) => (i === idx ? { ...r, note: e.target.value } : r))
                    )
                  }
                  placeholder="Note"
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setField(
                      'corroborating_sources',
                      corroborating.filter((_, i) => i !== idx)
                    )
                  }
                  className="h-9 w-9 shrink-0 rounded-lg border-rose-500/30 bg-rose-500/10 p-0 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                  title="Remove"
                  aria-label="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-slate-400">
            Contradicting sources ({contradictingSources.length}) are managed in the Contested panel below.
          </div>
        </div>
      </details>

      {/* Group E: Actors */}
      <details className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
        <GroupSummary
          title="Group E · Actors"
          hasError={hasErr(['actors', 'stakeholder_positions'])}
        />
        <div className="mt-3 space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-slate-300">Actors ({actors.length})</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setField('actors', [...actors, { type: '', name: '' }])}
                className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
              >
                + Add Actor
              </Button>
            </div>
            {actors.map((a, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                <Input
                  value={String(a.type || '')}
                  onChange={(e) =>
                    setField(
                      'actors',
                      actors.map((r, i) => (i === idx ? { ...r, type: e.target.value } : r))
                    )
                  }
                  placeholder="Type (state, ngo, corp)"
                  className="h-8 text-xs"
                />
                <Input
                  value={String(a.name || '')}
                  onChange={(e) =>
                    setField(
                      'actors',
                      actors.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                    )
                  }
                  placeholder="Name"
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setField(
                      'actors',
                      actors.filter((_, i) => i !== idx)
                    )
                  }
                  className="h-9 w-9 shrink-0 rounded-lg border-rose-500/30 bg-rose-500/10 p-0 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                  title="Remove"
                  aria-label="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-slate-300">
                Stakeholder Positions ({stakeholderPositions.length})
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setField('stakeholder_positions', [
                    ...stakeholderPositions,
                    { actor: '', position: '' },
                  ])
                }
                className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
              >
                + Add Position
              </Button>
            </div>
            {stakeholderPositions.map((sp, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                <Input
                  value={String(sp.actor || '')}
                  onChange={(e) =>
                    setField(
                      'stakeholder_positions',
                      stakeholderPositions.map((r, i) =>
                        i === idx ? { ...r, actor: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Actor"
                  className="h-8 text-xs"
                />
                <Input
                  value={String(sp.position || '')}
                  onChange={(e) =>
                    setField(
                      'stakeholder_positions',
                      stakeholderPositions.map((r, i) =>
                        i === idx ? { ...r, position: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Position"
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setField(
                      'stakeholder_positions',
                      stakeholderPositions.filter((_, i) => i !== idx)
                    )
                  }
                  className="h-9 w-9 shrink-0 rounded-lg border-rose-500/30 bg-rose-500/10 p-0 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                  title="Remove"
                  aria-label="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </details>

      {/* Group F: Links */}
      <details className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
        <GroupSummary
          title="Group F · Links"
          hasError={hasErr(['related_events', 'cross_links', 'media'])}
        />
        <div className="mt-3 space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-slate-300">
                Related Events ({relatedEvents.length})
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setField('related_events', [...relatedEvents, { entry_id: '', relation: '' }])
                }
                className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
              >
                + Add Event
              </Button>
            </div>
            {relatedEvents.map((ev, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                <Input
                  value={String(ev.entry_id || '')}
                  onChange={(e) =>
                    setField(
                      'related_events',
                      relatedEvents.map((r, i) =>
                        i === idx ? { ...r, entry_id: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Entry ID"
                  className="h-8 text-xs"
                />
                <Input
                  value={String(ev.relation || '')}
                  onChange={(e) =>
                    setField(
                      'related_events',
                      relatedEvents.map((r, i) =>
                        i === idx ? { ...r, relation: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Relation"
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setField(
                      'related_events',
                      relatedEvents.filter((_, i) => i !== idx)
                    )
                  }
                  className="h-9 w-9 shrink-0 rounded-lg border-rose-500/30 bg-rose-500/10 p-0 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                  title="Remove"
                  aria-label="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-slate-300">Cross Links ({crossLinks.length})</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setField('cross_links', [...crossLinks, { section: '', entry_id: '' }])
                }
                className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
              >
                + Add Link
              </Button>
            </div>
            {crossLinks.map((cl, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1.5fr_1fr_auto]">
                <Input
                  value={String(cl.section || '')}
                  onChange={(e) =>
                    setField(
                      'cross_links',
                      crossLinks.map((r, i) =>
                        i === idx ? { ...r, section: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Section key"
                  className="h-8 text-xs"
                />
                <Input
                  value={String(cl.entry_id || '')}
                  onChange={(e) =>
                    setField(
                      'cross_links',
                      crossLinks.map((r, i) =>
                        i === idx ? { ...r, entry_id: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Entry ID"
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setField(
                      'cross_links',
                      crossLinks.filter((_, i) => i !== idx)
                    )
                  }
                  className="h-9 w-9 shrink-0 rounded-lg border-rose-500/30 bg-rose-500/10 p-0 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                  title="Remove"
                  aria-label="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-slate-300">Media ({media.length})</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setField('media', [...media, { type: '', url: '' }])}
                className="h-8 rounded-lg border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-100 hover:bg-slate-800 hover:text-white"
              >
                + Add Media
              </Button>
            </div>
            {media.map((m, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                <Input
                  value={String(m.type || '')}
                  onChange={(e) =>
                    setField(
                      'media',
                      media.map((r, i) => (i === idx ? { ...r, type: e.target.value } : r))
                    )
                  }
                  placeholder="Type (image, video, doc)"
                  className="h-8 text-xs"
                />
                <Input
                  value={String(m.url || '')}
                  onChange={(e) =>
                    setField(
                      'media',
                      media.map((r, i) => (i === idx ? { ...r, url: e.target.value } : r))
                    )
                  }
                  placeholder="https://..."
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setField(
                      'media',
                      media.filter((_, i) => i !== idx)
                    )
                  }
                  className="h-9 w-9 shrink-0 rounded-lg border-rose-500/30 bg-rose-500/10 p-0 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                  title="Remove"
                  aria-label="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </details>

      {/* Group G: Governance */}
      <details className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
        <GroupSummary
          title="Group G · Governance"
          hasError={hasErr(['analyst', 'classification'])}
        />
        <div className="mt-3 space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <TextWithCounter
              label="Analyst"
              fieldKey="analyst"
              value={String(stdPayload.analyst || '')}
              multiline={false}
              error={fieldErrors.analyst}
              onChange={(v) => setField('analyst', v)}
            />
            <TextWithCounter
              label="Classification"
              fieldKey="classification"
              value={String(stdPayload.classification || '')}
              multiline={false}
              error={fieldErrors.classification}
              onChange={(v) => setField('classification', v)}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-300">
              Verification History (read-only · {verificationHistory.length})
            </Label>
            {verificationHistory.length === 0 ? (
              <div className="text-xs text-slate-500">
                No confidence changes recorded yet.
              </div>
            ) : (
              <ul className="space-y-1 border-l-2 border-slate-700 pl-3 text-xs">
                {[...verificationHistory].reverse().map((vh, idx) => (
                  <li key={idx} className="text-slate-300">
                    <span className="font-medium">
                      {vh.from} → {vh.to}
                    </span>{' '}
                    <span className="text-slate-500">
                      ({vh.date}
                      {vh.by ? ` · ${vh.by}` : ''})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </details>
    </div>
  );
}
