'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { apiFetch } from '@/lib/api';

interface CountryOption {
  code: string;
  name: string;
  flag_emoji?: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

type SelectOption = { value: string; label: string; disabled?: boolean; dotColor?: string };

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'allied', label: 'Allied', dotColor: '#10b981' },
  { value: 'friendly', label: 'Friendly', dotColor: '#14b8a6' },
  { value: 'neutral', label: 'Neutral', dotColor: '#64748b' },
  { value: 'strained', label: 'Strained', dotColor: '#f59e0b' },
  { value: 'hostile', label: 'Hostile', dotColor: '#ef4444' },
];

export default function NewRelationshipPage() {
  const router = useRouter();
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [countryA, setCountryA] = useState('');
  const [countryB, setCountryB] = useState('');
  const [status, setStatus] = useState('neutral');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState<{ a?: boolean; b?: boolean }>({});
  const [serverErrorB, setServerErrorB] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    apiFetch(`${API_BASE}/api/countries`, { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data?.countries) ? data.countries : [];
        setCountries(
          list.map((c: CountryOption) => ({
            code: c.code,
            name: c.name,
            flag_emoji: c.flag_emoji,
          }))
        );
      })
      .catch(() => setCountries([]));
  }, []);

  const optionsA: SelectOption[] = useMemo(
    () =>
      countries
        .filter((c) => c.code !== countryB)
        .map((c) => ({
          value: c.code,
          label: `${c.flag_emoji ? `${c.flag_emoji} ` : ''}${c.name} (${c.code})`,
        })),
    [countries, countryB]
  );

  const optionsB: SelectOption[] = useMemo(
    () =>
      countries
        .filter((c) => c.code !== countryA)
        .map((c) => ({
          value: c.code,
          label: `${c.flag_emoji ? `${c.flag_emoji} ` : ''}${c.name} (${c.code})`,
        })),
    [countries, countryA]
  );

  const needsSwap = Boolean(countryA && countryB && countryA > countryB);
  const canonicalA = needsSwap ? countryB : countryA;
  const canonicalB = needsSwap ? countryA : countryB;

  const countryAObj = countries.find((c) => c.code === canonicalA);
  const countryBObj = countries.find((c) => c.code === canonicalB);

  const errorA = touched.a && !countryA ? 'Country A is required' : undefined;
  const errorB =
    serverErrorB ||
    (touched.b && !countryB
      ? 'Country B is required'
      : countryA && countryB && countryA === countryB
      ? 'Countries must be distinct'
      : undefined);

  const isValid = Boolean(countryA && countryB && countryA !== countryB);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ a: true, b: true });
    setServerErrorB(null);
    if (!isValid) return;

    setSubmitting(true);
    try {
      const res = await apiFetch(`${API_BASE}/api/relationships`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country_a: canonicalA,
          country_b: canonicalB,
          status,
          relationship_summary: summary.trim() || undefined,
        }),
      });

      if (res.status === 409) {
        setServerErrorB(`Relationship ${canonicalA}–${canonicalB} already exists.`);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setServerErrorB(data?.error || 'Failed to create relationship');
        return;
      }

      setToast(`Created ${canonicalA}–${canonicalB}. Redirecting…`);
      setTimeout(() => {
        router.push(`/relationships/${canonicalA}-${canonicalB}/edit`);
      }, 600);
    } catch (err) {
      setServerErrorB(err instanceof Error ? err.message : 'Failed to create relationship');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            New Bilateral Relationship
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Select two countries to initialize a bilateral relationship record.
          </p>
        </div>
        <Link href="/relationships" className="text-sm text-teal-600 hover:underline dark:text-teal-400">
          Back to list
        </Link>
      </div>

      {toast && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
          {toast}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="country-a">Country A *</Label>
            <Select
              value={countryA}
              onValueChange={(val) => {
                setCountryA(val);
                setTouched((t) => ({ ...t, a: true }));
                setServerErrorB(null);
              }}
            >
              <SelectTrigger id="country-a" aria-invalid={Boolean(errorA)}>
                <SelectValue placeholder="Select Country A…" />
              </SelectTrigger>
              <SelectContent>
                {optionsA.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errorA && <p className="text-xs text-destructive">{errorA}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="country-b">Country B *</Label>
            <Select
              value={countryB}
              onValueChange={(val) => {
                setCountryB(val);
                setTouched((t) => ({ ...t, b: true }));
                setServerErrorB(null);
              }}
            >
              <SelectTrigger id="country-b" aria-invalid={Boolean(errorB)}>
                <SelectValue placeholder="Select Country B…" />
              </SelectTrigger>
              <SelectContent>
                {optionsB.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errorB && <p className="text-xs text-destructive">{errorB}</p>}
          </div>
        </div>

        {canonicalA && canonicalB && canonicalA !== canonicalB && (
          <div className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50/70 px-4 py-2.5 text-sm text-teal-900 dark:border-teal-900/50 dark:bg-teal-950/30 dark:text-teal-200">
            <span>Will be stored as</span>
            <strong className="font-semibold">
              {countryAObj?.flag_emoji ? `${countryAObj.flag_emoji} ` : ''}
              {canonicalA}–{countryBObj?.flag_emoji ? `${countryBObj.flag_emoji} ` : ''}
              {canonicalB}
            </strong>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="rel-status">Initial Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="rel-status">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rel-summary">Relationship Summary</Label>
          <Textarea
            id="rel-summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={4}
            maxLength={4000}
            placeholder="Brief summary of the bilateral relationship…"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push('/relationships')}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!isValid || submitting}
          >
            {submitting ? 'Creating…' : 'Create relationship'}
          </Button>
        </div>
      </form>
    </div>
  );
}
