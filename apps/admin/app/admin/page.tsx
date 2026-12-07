'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe, Link2, Calendar, Shield, Newspaper, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiFetch } from '@/lib/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface ModuleHealth {
  key: string;
  name: string;
  total: number;
  completeness: number;
  last_sync: string | null;
  href: string;
  settingsHref: string;
}

interface AuditLogItem {
  id: number;
  entity?: string;
  action?: string;
  actor?: string;
  created_at?: string;
}

interface AdminHealthResponse {
  stats: {
    countries_tracked: number;
    relationships: number;
    upcoming_summits: number;
    security_events_7d: number;
  };
  modules: ModuleHealth[];
  recent_updates: AuditLogItem[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

function formatTimestamp(value?: string | null): string {
  if (!value) return 'Never';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getStatusBadge(pct: number) {
  if (pct >= 80) {
    return (
      <Badge className="bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/30">
        Healthy
      </Badge>
    );
  }
  if (pct >= 40) {
    return (
      <Badge className="bg-amber-500/15 text-amber-500 hover:bg-amber-500/20 border-amber-500/30">
        Partial
      </Badge>
    );
  }
  return (
    <Badge className="bg-red-500/15 text-red-500 hover:bg-red-500/20 border-red-500/30">
      Needs Attention
    </Badge>
  );
}

function getModuleIcon(key: string) {
  switch (key) {
    case 'countries':
      return Globe;
    case 'relationships':
      return Link2;
    case 'summits':
      return Calendar;
    case 'security':
      return Shield;
    case 'news_tagging':
    default:
      return Newspaper;
  }
}

interface RecentErrorItem {
  id: number;
  method: string;
  endpoint: string;
  status_code: number;
  error_code: string | null;
  created_at: string;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminHealthResponse | null>(null);
  const [recentErrors, setRecentErrors] = useState<RecentErrorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchHealth() {
    setLoading(true);
    setError(null);
    try {
      const [res, errRes] = await Promise.all([
        apiFetch(`${API_BASE}/api/admin/health`),
        apiFetch('/api/admin/error-logs?limit=5'),
      ]);
      if (!res.ok) throw new Error(`Failed to fetch admin health (${res.status})`);
      const json = (await res.json()) as AdminHealthResponse;
      setData(json);
      if (errRes.ok) {
        const errJson = (await errRes.json()) as { items?: RecentErrorItem[] };
        setRecentErrors(errJson.items ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHealth();
  }, []);

  const statCards = [
    {
      label: 'Countries Tracked',
      value: data?.stats?.countries_tracked ?? 0,
      href: '/countries',
    },
    {
      label: 'Relationships',
      value: data?.stats?.relationships ?? 0,
      href: '/relationships',
    },
    {
      label: 'Upcoming Summits',
      value: data?.stats?.upcoming_summits ?? 0,
      href: '/summits',
    },
    {
      label: 'Security Events (7d)',
      value: data?.stats?.security_events_7d ?? 0,
      href: '/security',
    },
  ];

  const modules = data?.modules || [];
  const recentUpdates = data?.recent_updates || [];

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Overview</h1>
          <p className="text-sm text-muted-foreground">
            Live platform health, data completeness, and recent activity.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchHealth} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </header>

      {error && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-4 text-sm text-destructive">{error}</CardContent>
        </Card>
      )}

      {/* Top Row: 4 Stat Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, idx) => (
              <Card key={idx}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-28" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-20" />
                </CardContent>
              </Card>
            ))
          : statCards.map((stat) => (
              <Link key={stat.label} href={stat.href} className="block transition-opacity hover:opacity-90">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>{stat.label}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stat.value.toLocaleString()}</div>
                    <p className="mt-1 text-xs text-muted-foreground">View module &rarr;</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
      </section>

      {/* Second Row: Tabs */}
      <Tabs defaultValue="completeness" className="space-y-4">
        <TabsList>
          <TabsTrigger value="completeness">Data Completeness</TabsTrigger>
          <TabsTrigger value="updates">Recent Updates</TabsTrigger>
          <TabsTrigger value="status">Module Status</TabsTrigger>
        </TabsList>

        {/* Tab 1: Data Completeness */}
        <TabsContent value="completeness">
          <Card>
            <CardHeader>
              <CardTitle>Data Completeness</CardTitle>
              <CardDescription>
                Percentage of records with populated critical fields per module.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Module</TableHead>
                    <TableHead>Total Records</TableHead>
                    <TableHead>% Complete</TableHead>
                    <TableHead>Last Sync</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : modules.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No module data available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    modules.map((mod) => (
                      <TableRow key={mod.key}>
                        <TableCell className="font-medium">
                          <Link href={mod.href} className="hover:underline">
                            {mod.name}
                          </Link>
                        </TableCell>
                        <TableCell>{mod.total.toLocaleString()}</TableCell>
                        <TableCell>{mod.completeness}%</TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatTimestamp(mod.last_sync)}
                        </TableCell>
                        <TableCell>{getStatusBadge(mod.completeness)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Recent Updates */}
        <TabsContent value="updates">
          <Card>
            <CardHeader>
              <CardTitle>Recent Updates</CardTitle>
              <CardDescription>Latest 10 entries from audit_logs.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-10 w-full" />
                  ))}
                </div>
              ) : recentUpdates.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No recent changes.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entity</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Actor</TableHead>
                      <TableHead>Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentUpdates.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.entity || '—'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.action || 'update'}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {item.actor || 'system'}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatTimestamp(item.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Module Status */}
        <TabsContent value="status">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 5 }).map((_, idx) => (
                  <Card key={idx}>
                    <CardHeader>
                      <Skeleton className="h-5 w-32" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-8 w-full" />
                    </CardContent>
                  </Card>
                ))
              : modules.map((mod) => {
                  const Icon = getModuleIcon(mod.key);
                  return (
                    <Card key={mod.key}>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-base font-semibold">{mod.name}</CardTitle>
                        <Icon className="h-5 w-5 text-muted-foreground" />
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="text-sm text-muted-foreground">
                          <p>
                            Records:{' '}
                            <span className="font-semibold text-foreground">
                              {mod.total.toLocaleString()}
                            </span>
                          </p>
                          <p>Last sync: {formatTimestamp(mod.last_sync)}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button asChild size="sm" variant="default">
                            <Link href={mod.href}>View</Link>
                          </Button>
                          <Button size="sm" variant="outline" onClick={fetchHealth}>
                            Sync
                          </Button>
                          <Button asChild size="sm" variant="ghost">
                            <Link href={mod.settingsHref}>Settings</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Recent Errors */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Errors</CardTitle>
            <CardDescription>Latest 5 backend errors logged by the API.</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/logs">View All Logs</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-8 w-full" />
              ))}
            </div>
          ) : recentErrors.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent errors recorded.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Error Code</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentErrors.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatTimestamp(item.created_at)}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {item.method} {item.endpoint}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          item.status_code >= 500
                            ? 'border-red-500/40 bg-red-500/15 text-red-400'
                            : 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                        }
                      >
                        {item.status_code}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {item.error_code ?? 'unknown'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
