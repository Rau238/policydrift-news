'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { SectionIcon } from '@/components/admin/SectionIcon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, ArrowLeft, CheckCircle2, Plus, RefreshCw } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

const TAB_GROUPS = [
  { key: 'risk', label: 'Risk & Outlook', sections: ['risk_outlook'] },
  { key: 'identity', label: 'Identity & Overview', sections: ['demographics', 'geography'] },
  { key: 'politics', label: 'Leadership & Politics', sections: ['governance', 'leadership'] },
  { key: 'economy', label: 'Economy & Trade', sections: ['economy', 'trade', 'finance', 'energy', 'infrastructure'] },
  { key: 'defence', label: 'Defence & Sanctions', sections: ['defence', 'sanctions', 'cyber'] },
  { key: 'diplomacy', label: 'Diplomacy & History', sections: ['diplomacy', 'treaties', 'soft_power'] },
  { key: 'organizations', label: 'Organizations & Events', sections: ['health'] },
  { key: 'news', label: 'News & Security', sections: ['disinfo', 'news_security'] },
] as const;

interface SectionEntrySummary {
  id: number;
  status?: string;
  updated_at?: string;
  payload?: { headline?: string; title?: string };
}

interface CountryDetail {
  code: string;
  name_en: string;
  region?: string | null;
  flag_url?: string | null;
}

function SectionList({
  countryCode,
  sections,
  entriesBySection,
}: {
  countryCode: string;
  sections: readonly string[];
  entriesBySection: Record<string, SectionEntrySummary[]>;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {sections.map((sectionKey) => {
        const list = entriesBySection[sectionKey] || [];
        const latest = list[0];
        const label = sectionKey
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

        return (
          <Card key={sectionKey}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <SectionIcon sectionKey={sectionKey} className="h-4 w-4 text-muted-foreground" />
                  <span>{label}</span>
                </CardTitle>
                <Badge variant="secondary">{list.length}</Badge>
              </div>
            </CardHeader>
            <CardContent className="text-sm">
              {latest ? (
                <div className="space-y-1.5">
                  <p className="font-medium line-clamp-1">
                    {latest.payload?.headline || latest.payload?.title || `${label} entry #${latest.id}`}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant={latest.status === 'published' ? 'default' : 'outline'}>
                      {latest.status || 'draft'}
                    </Badge>
                    {latest.updated_at && (
                      <span>Updated {new Date(latest.updated_at).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No entries recorded yet.</p>
              )}
            </CardContent>
            <CardFooter className="pt-2">
              <Button asChild variant="outline" size="sm">
                <Link href={`/countries/${countryCode}/edit?section=${sectionKey}`}>
                  {latest ? (
                    'Edit'
                  ) : (
                    <>
                      <Plus className="mr-1.5 h-3.5 w-3.5" />
                      Add entry
                    </>
                  )}
                </Link>
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}

export default function AdminCountryDetailPage() {
  const params = useParams();
  const code = String(params?.code || '').toUpperCase();

  const [country, setCountry] = useState<CountryDetail | null>(null);
  const [entriesBySection, setEntriesBySection] = useState<Record<string, SectionEntrySummary[]>>({});
  const [activeTab, setActiveTab] = useState<string>('risk');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const loadData = useCallback(async () => {
    if (!code) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`${API_BASE}/api/countries/${encodeURIComponent(code)}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error(`Failed to load country ${code} (${res.status})`);
      }
      const data = await res.json();
      setCountry(data?.country || data);
      setEntriesBySection(data?.sections || {});
    } catch (err: any) {
      setError(err?.message || 'Failed to load country details.');
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePublishAll = async () => {
    setPublishing(true);
    try {
      const res = await apiFetch(`${API_BASE}/api/countries/${encodeURIComponent(code)}/publish-all`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error(`Publish failed (${res.status})`);
      }
      toast.success(`Published all draft sections for ${country?.name_en || code}`);
      await loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to publish sections');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      <div className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {country?.flag_url && (
            <img
              src={country.flag_url}
              alt={`${country.name_en} flag`}
              className="h-8 w-12 rounded border object-cover"
            />
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {country?.name_en || code}
            </h1>
            <p className="text-sm text-muted-foreground">
              {country?.region || 'Country Dossier'} · {code}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/countries">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Back
            </Link>
          </Button>
          <Button size="sm" onClick={handlePublishAll} disabled={publishing || loading}>
            <CheckCircle2 className="mr-1.5 h-4 w-4" />
            {publishing ? 'Publishing...' : 'Publish All'}
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={loadData}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <>
          {/* Mobile Tab Selector */}
          <div className="md:hidden">
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TAB_GROUPS.map((t) => (
                  <SelectItem key={t.key} value={t.key}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="hidden h-auto flex-wrap justify-start gap-1 md:flex">
              {TAB_GROUPS.map((t) => (
                <TabsTrigger key={t.key} value={t.key} className="text-xs">
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {TAB_GROUPS.map((t) => (
              <TabsContent key={t.key} value={t.key}>
                <SectionList
                  countryCode={code}
                  sections={t.sections}
                  entriesBySection={entriesBySection}
                />
              </TabsContent>
            ))}
          </Tabs>
        </>
      )}
    </div>
  );
}
