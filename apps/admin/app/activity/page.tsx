'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Loader2,
  RefreshCw,
  Zap,
  CheckCircle2,
  AlertCircle,
  Database,
  Server,
  BarChart3,
  Calendar,
  Layers,
  Rss,
  Terminal,
  Clock,
  Menu,
} from 'lucide-react';
import { AdminSidebar } from '../_components/AdminSidebar';
import { SystemHealthPanel } from '../_components/SystemHealthPanel';
import { apiFetch } from '@/lib/api';

interface ActivityData {
  recentArticles: {
    id: number;
    title: string;
    slug: string;
    status: string;
    category: string;
    created_at: string;
    view_count: number;
    source_name?: string;
  }[];
  recentSources: {
    id: number;
    name: string;
    category: string;
    is_active: number;
    last_fetched_at?: string;
    last_success_at?: string;
    last_error?: string;
    articles_imported: number;
  }[];
  serverTime: string;
}

interface WorkerLog {
  id: number;
  worker: string;
  status: 'success' | 'error';
  time: string;
  result: Record<string, unknown>;
}

function fmtDate(iso: string | null | undefined) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function AdminActivityPage() {
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [data, setData] = useState<ActivityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Worker state
  const [runningWorker, setRunningWorker] = useState<string | null>(null);
  const [workerLogs, setWorkerLogs] = useState<WorkerLog[]>([]);

  const fetchActivity = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/admin/activity');
      if (res.status === 401) {
        router.push('/');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch activity');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity]);

  async function triggerWorker(name: string, endpoint: string) {
    setRunningWorker(name);
    try {
      const start = Date.now();
      const res = await apiFetch(`/api/admin/${endpoint}`, { method: 'POST' });
      const result = await res.json();
      const duration = Date.now() - start;

      setWorkerLogs((prev) => [
        {
          id: Date.now(),
          worker: name,
          status: res.ok && result.ok !== false ? 'success' : 'error',
          time: new Date().toLocaleTimeString(),
          result: { ...result, durationMs: duration },
        },
        ...prev.slice(0, 19),
      ]);

      await fetchActivity();
    } catch (e) {
      setWorkerLogs((prev) => [
        {
          id: Date.now(),
          worker: name,
          status: 'error',
          time: new Date().toLocaleTimeString(),
          result: { error: e instanceof Error ? e.message : 'Network error' },
        },
        ...prev.slice(0, 19),
      ]);
    } finally {
      setRunningWorker(null);
    }
  }

  return (
    <div className="flex h-full w-full flex-1 min-w-0 overflow-hidden bg-[#070b14] font-sans text-slate-100 antialiased">
      <AdminSidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <main className="flex flex-1 min-w-0 w-full flex-col overflow-y-auto bg-[#070b14]">
        {/* Header */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#090d16]/95 px-4 sm:px-6 py-4 backdrop-blur-md">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {/* Mobile Sidebar Hamburger Toggle */}
              <button
                onClick={() => setMobileNavOpen(true)}
                className="flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                title="Open Navigation Menu"
              >
                <Menu size={18} />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">System & Workers Hub</h1>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-400 border border-emerald-500/20">
                    Healthy
                  </span>
                </div>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Pipeline execution logs, scheduler diagnostics & worker console
                </p>
              </div>
            </div>

            <button
              onClick={fetchActivity}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-300 shadow-sm transition hover:border-teal-500/40 hover:bg-slate-800 hover:text-white self-start sm:self-auto"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin text-teal-400' : ''} />
              Refresh Status
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-6 p-6">
            {/* Ingestion & Pipeline Worker Cards */}
          {/* System Health & Diagnostics (Primary Top Section) */}
          <SystemHealthPanel />

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                key: 'RSS Ingestion',
                endpoint: 'ingest',
                title: 'RSS Ingestion Worker',
                badge: 'RSS Cron',
                description:
                  'Fetches active RSS feeds, deduplicates URL hashes, and stores pending/published stories.',
                actionLabel: 'Execute Ingest',
                icon: Rss,
                actionIcon: RefreshCw,
                accentBorder: 'hover:border-teal-500/40',
                topBar: 'from-teal-500/80 via-emerald-400/50 to-transparent',
                iconBox: 'bg-teal-500/10 text-teal-400 border-teal-500/25 shadow-[0_0_16px_rgba(20,184,166,0.12)]',
                badgeStyle: 'bg-teal-500/15 text-teal-300 border-teal-500/25',
                buttonStyle: 'bg-teal-600 hover:bg-teal-500 shadow-teal-950/50',
              },
              {
                key: 'Ranking Engine',
                endpoint: 'ranking',
                title: 'Ranking Engine',
                badge: 'Algorithm',
                description:
                  'Calculates velocity score, freshness decay, and trending scores for feed sorting.',
                actionLabel: 'Run Ranking Pass',
                icon: Zap,
                actionIcon: Zap,
                accentBorder: 'hover:border-teal-500/40',
                topBar: 'from-teal-500/80 via-emerald-400/50 to-transparent',
                iconBox: 'bg-teal-500/10 text-teal-400 border-teal-500/25 shadow-[0_0_16px_rgba(20,184,166,0.12)]',
                badgeStyle: 'bg-teal-500/15 text-teal-300 border-teal-500/25',
                buttonStyle: 'bg-teal-600 hover:bg-teal-500 shadow-teal-950/50',
              },
              {
                key: 'Metrics Aggregator',
                endpoint: 'metrics',
                title: 'Metrics Aggregator',
                badge: 'Metrics',
                description:
                  'Rolls up engagement events (views, likes, shares) into 1h, 24h, and 7d metric buckets.',
                actionLabel: 'Aggregate Metrics',
                icon: BarChart3,
                actionIcon: BarChart3,
                accentBorder: 'hover:border-teal-500/40',
                topBar: 'from-teal-500/80 via-emerald-400/50 to-transparent',
                iconBox: 'bg-teal-500/10 text-teal-400 border-teal-500/25 shadow-[0_0_16px_rgba(20,184,166,0.12)]',
                badgeStyle: 'bg-teal-500/15 text-teal-300 border-teal-500/25',
                buttonStyle: 'bg-teal-600 hover:bg-teal-500 shadow-teal-950/50',
              },
              {
                key: 'Background Scheduler',
                endpoint: 'scheduler',
                title: 'Background Scheduler',
                badge: 'Scheduler',
                description:
                  'Publishes scheduled articles and expires breaking news / featured stories.',
                actionLabel: 'Run Scheduler',
                icon: Calendar,
                actionIcon: Calendar,
                accentBorder: 'hover:border-teal-500/40',
                topBar: 'from-teal-500/80 via-emerald-400/50 to-transparent',
                iconBox: 'bg-teal-500/10 text-teal-400 border-teal-500/25 shadow-[0_0_16px_rgba(20,184,166,0.12)]',
                badgeStyle: 'bg-teal-500/15 text-teal-300 border-teal-500/25',
                buttonStyle: 'bg-teal-600 hover:bg-teal-500 shadow-teal-950/50',
              },
            ].map((worker) => {
              const Icon = worker.icon;
              const ActionIcon = worker.actionIcon;
              const isRunning = runningWorker === worker.key;
              return (
                <div
                  key={worker.key}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-800/90 bg-[#0b1120]/90 p-5 shadow-lg backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0e1628] ${worker.accentBorder}`}
                >
                  <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${worker.topBar} opacity-75 group-hover:opacity-100 transition-opacity`} />

                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${worker.iconBox}`}>
                        <Icon size={19} />
                      </div>
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${worker.badgeStyle}`}>
                        {worker.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold tracking-tight text-white">
                        {worker.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {worker.description}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => triggerWorker(worker.key, worker.endpoint)}
                    disabled={Boolean(runningWorker)}
                    className={`mt-5 flex w-full items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-bold text-white shadow-md transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${worker.buttonStyle}`}
                  >
                    {isRunning ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <ActionIcon size={14} />
                    )}
                    <span>{isRunning ? 'Running...' : worker.actionLabel}</span>
                  </button>
                </div>
              );
            })}
          </section>

          {/* Console Logs */}
          {workerLogs.length > 0 && (
            <section className="rounded-xl border border-slate-800/90 bg-[#0b1120]/95 p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-400">
                  <Terminal size={15} />
                  <span>Live Execution Console Logs</span>
                </div>
                <button
                  type="button"
                  onClick={() => setWorkerLogs([])}
                  className="text-[11px] font-semibold text-slate-400 hover:text-white transition"
                >
                  Clear Logs
                </button>
              </div>
              <div className="space-y-2.5 font-mono text-xs max-h-64 overflow-y-auto pr-1">
                {workerLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col gap-1.5 rounded-lg border border-slate-800/90 bg-[#060a13] p-3"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            log.status === 'success' ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                        />
                        <span className="font-bold text-slate-200">{log.worker}</span>
                      </div>
                      <span className="text-slate-500">{log.time}</span>
                    </div>
                    <pre className="text-teal-300/90 whitespace-pre-wrap text-[11px] leading-relaxed">
                      {JSON.stringify(log.result, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>
      </main>
    </div>
  );
}
