'use client';

import { useState, useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Sparkles,
  Layers,
  Eye,
  Clock,
  FileText,
  Star,
  Zap,
  Archive,
  Loader2,
  RefreshCw,
} from 'lucide-react';

export interface DashboardChartsData {
  total: number;
  published: number;
  pending: number;
  draft: number;
  archived: number;
  rejected?: number;
  featured: number;
  breaking: number;
  totalViews: number;
  todayPosts: number;
  totalSources: number;
  activeSources: number;
  totalImported: number;
  categoryDistribution?: { category: string; count: number; views: number }[];
  publishingTrend?: { date: string; count: number; views: number }[];
  topSources?: { name: string; count: number; category?: string; isActive?: boolean }[];
  topArticles?: {
    id: number | string;
    title: string;
    slug: string;
    category: string;
    views: number;
    publishedAt?: string | null;
    isFeatured?: boolean | number;
    isBreaking?: boolean | number;
    is_featured?: boolean | number;
    is_breaking?: boolean | number;
  }[];
}

interface DashboardChartsProps {
  stats: DashboardChartsData;
  onNavigateToArticles: (status?: string) => void;
  onPreviewArticle?: (article: any) => void;
  onTriggerWorker?: (worker: 'ingest' | 'ranking' | 'metrics') => void;
  workerRunning?: string | null;
  onPublishAllReview?: () => void;
  isPublishingReview?: boolean;
}

function fmtNum(n: number | undefined | null) {
  const val = Number(n);
  if (!Number.isFinite(val)) return '0';
  return val.toLocaleString();
}

function fmtCompact(n: number | undefined | null) {
  const val = Number(n);
  if (!Number.isFinite(val) || val === 0) return '0';
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(val >= 10_000 ? 0 : 1)}K`;
  return val.toLocaleString();
}

function fmtDateShort(dStr: string) {
  try {
    const d = new Date(dStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return dStr;
  }
}

/** High-contrast, dark-theme badges kept exported for backward compatibility */
export function getDarkCategoryBadge(category: string): string {
  const norm = (category || '').toLowerCase().trim();
  if (norm.includes('break')) return 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-xs';
  if (norm.includes('world')) return 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-xs';
  if (norm.includes('india')) return 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-xs';
  if (norm.includes('sport')) return 'bg-lime-500/20 text-lime-300 border border-lime-500/40 shadow-xs';
  if (norm.includes('busin')) return 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-xs';
  if (norm.includes('bank') || norm.includes('econ')) return 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs';
  if (norm.includes('polit')) return 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-xs';
  if (norm.includes('market') || norm.includes('stock')) return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-xs';
  if (norm.includes('crypt') || norm.includes('coin')) return 'bg-orange-500/20 text-orange-300 border border-orange-500/40 shadow-xs';
  return 'bg-zinc-500/20 text-zinc-300 border border-zinc-500/40 shadow-xs';
}

export function DashboardCharts({
  stats,
  onNavigateToArticles,
  onPreviewArticle,
  onTriggerWorker,
  workerRunning,
  onPublishAllReview,
  isPublishingReview,
}: DashboardChartsProps) {
  const [hoveredAreaIdx, setHoveredAreaIdx] = useState<number | null>(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [trendMetric, setTrendMetric] = useState<'views' | 'count'>('views');

  // Derived KPI metrics from real data
  const total = Math.max(0, stats.total || 0);
  const published = Math.max(0, stats.published || 0);
  const pending = Math.max(0, stats.pending || 0);
  const draft = Math.max(0, stats.draft || 0);
  const archived = Math.max(0, stats.archived || 0);
  const featured = Math.max(0, stats.featured || 0);
  const breaking = Math.max(0, stats.breaking || 0);
  const totalViews = Math.max(0, stats.totalViews || 0);
  const todayPosts = Math.max(0, stats.todayPosts || 0);
  const totalSources = Math.max(0, stats.totalSources || 0);
  const activeSources = Math.max(0, stats.activeSources || 0);

  const publishRate = total > 0 ? (published / total) * 100 : 0;
  const pendingShare = total > 0 ? (pending / total) * 100 : 0;
  const otherCount = Math.max(0, total - published - pending);
  const otherShare = total > 0 ? (otherCount / total) * 100 : 0;
  const activeSourcePct = totalSources > 0 ? Math.round((activeSources / totalSources) * 100) : 0;
  const featuredShare = published > 0 ? Math.round((featured / published) * 100) : 0;

  // Trend series (fallback to empty-safe flat series if API has none yet)
  const trendData = useMemo(() => {
    const raw = stats.publishingTrend && stats.publishingTrend.length > 0 ? stats.publishingTrend : [];
    return raw.slice(-30).map((item) => ({
      date: item.date,
      label: fmtDateShort(item.date),
      count: Number(item.count || 0),
      views: Number(item.views || 0),
    }));
  }, [stats.publishingTrend]);

  const totalPeriodPosts = useMemo(
    () => trendData.reduce((acc, d) => acc + d.count, 0),
    [trendData]
  );

  const peakBar = useMemo(() => {
    if (!trendData.length) return { idx: -1, count: 0, label: '—' };
    let bestIdx = 0;
    for (let i = 1; i < trendData.length; i++) {
      if (trendData[i].count > trendData[bestIdx].count) bestIdx = i;
    }
    return { idx: bestIdx, count: trendData[bestIdx].count, label: trendData[bestIdx].label };
  }, [trendData]);

  // SVG Area Chart path calculation
  const areaChart = useMemo(() => {
    const width = 760;
    const height = 220;
    const padLeft = 42;
    const padRight = 12;
    const padTop = 14;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const values = trendData.map((d) => (trendMetric === 'views' ? d.views : d.count));
    const maxVal = Math.max(...values, 1);
    const stepBase = maxVal <= 20 ? 4 : maxVal <= 100 ? 20 : maxVal <= 400 ? 100 : maxVal <= 2000 ? 400 : 1000;
    const niceMax = Math.ceil(maxVal / stepBase) * stepBase;

    const points = values.map((v, i) => {
      const x = padLeft + (values.length <= 1 ? plotW / 2 : (i / (values.length - 1)) * plotW);
      const y = padTop + plotH - (v / niceMax) * plotH;
      return { x, y, v, label: trendData[i]?.label || '', date: trendData[i]?.date || '' };
    });

    // Smooth cubic bezier line path
    let linePath = '';
    if (points.length > 0) {
      linePath = `M ${points[0].x} ${points[0].y}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const cx = (p0.x + p1.x) / 2;
        linePath += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
      }
    }

    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
        : '';

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      val: Math.round(niceMax * t),
      y: padTop + plotH - t * plotH,
    }));

    const xTickIndices =
      points.length <= 5
        ? points.map((_, i) => i)
        : [0, Math.floor(points.length * 0.25), Math.floor(points.length * 0.5), Math.floor(points.length * 0.75), points.length - 1];

    return { width, height, padLeft, padRight, padTop, padBottom, plotW, plotH, points, linePath, areaPath, yTicks, xTickIndices, niceMax };
  }, [trendData, trendMetric]);

  // Bar Chart max
  const maxBarVal = useMemo(() => {
    const m = Math.max(...trendData.map((d) => d.count), 1);
    return Math.ceil(m / 4) * 4 || 4;
  }, [trendData]);

  // Radial Tick Gauge config (60 ticks in open-bottom arc ~240deg)
  const gaugeTicks = useMemo(() => {
    const count = 56;
    const startDeg = 150;
    const sweepDeg = 240;
    const filledCount = Math.round((publishRate / 100) * count);
    const rInner = 64;
    const rOuter = 78;
    const cx = 92;
    const cy = 90;

    return Array.from({ length: count }, (_, i) => {
      const deg = startDeg + (i / (count - 1)) * sweepDeg;
      const rad = (deg * Math.PI) / 180;
      const x1 = cx + rInner * Math.cos(rad);
      const y1 = cy + rInner * Math.sin(rad);
      const x2 = cx + rOuter * Math.cos(rad);
      const y2 = cy + rOuter * Math.sin(rad);
      return { x1, y1, x2, y2, active: i < filledCount };
    });
  }, [publishRate]);

  // Horizontal tick bar for Active Sources (48 ticks)
  const sourceTicks = useMemo(() => {
    const count = 48;
    const filled = Math.round((activeSourcePct / 100) * count);
    return Array.from({ length: count }, (_, i) => i < filled);
  }, [activeSourcePct]);

  const needsAttentionItems = [
    {
      label: 'Review queue articles',
      count: pending,
      icon: <Clock size={14} className="text-zinc-400" />,
      status: 'pending',
    },
    {
      label: 'Draft articles',
      count: draft,
      icon: <FileText size={14} className="text-zinc-400" />,
      status: 'draft',
    },
    {
      label: 'Featured stories',
      count: featured,
      icon: <Star size={14} className="text-zinc-400" />,
      status: 'all',
    },
    {
      label: 'Breaking news',
      count: breaking,
      icon: <Zap size={14} className="text-zinc-400" />,
      status: 'all',
    },
    {
      label: 'Archived articles',
      count: archived,
      icon: <Archive size={14} className="text-zinc-400" />,
      status: 'archived',
    },
  ];

  return (
    <div className="w-full bg-[#0e0e0f] text-[#fafafa]">
      {/* Two-Column Hairline Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px]">
        {/* ═══ LEFT PRIMARY COLUMN ═══ */}
        <div className="min-w-0 flex flex-col h-full">
          {/* 1. Top KPI Row (3 equal columns, 1px hairline dividers) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border-b border-[#1f1f23] divide-y sm:divide-y-0 sm:divide-x divide-[#1f1f23]">
            {/* KPI 1: Publish rate */}
            <button
              type="button"
              onClick={() => onNavigateToArticles('published')}
              className="group p-4 sm:p-5 text-left transition-colors hover:bg-[#141416]"
            >
              <p className="text-[13px] font-medium text-[#a1a1aa]">Publish rate</p>
              <p className="mt-2 text-[26px] sm:text-[28px] font-semibold tracking-tight text-[#fafafa] tabular-nums leading-none">
                {publishRate.toFixed(1)}%
              </p>
              <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-0.5 font-medium text-[#34d399]">
                  <ArrowUpRight size={13} />
                  {fmtNum(todayPosts)}
                </span>
                <span className="text-[#71717a]">published today</span>
              </div>
            </button>

            {/* KPI 2: Published articles */}
            <button
              type="button"
              onClick={() => onNavigateToArticles('published')}
              className="group p-4 sm:p-5 text-left transition-colors hover:bg-[#141416]"
            >
              <p className="text-[13px] font-medium text-[#a1a1aa]">Published articles</p>
              <p className="mt-2 text-[26px] sm:text-[28px] font-semibold tracking-tight text-[#fafafa] tabular-nums leading-none">
                {fmtNum(published)}
              </p>
              <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-0.5 font-medium text-[#34d399]">
                  <ArrowUpRight size={13} />
                  {fmtNum(featured)}
                </span>
                <span className="text-[#71717a]">featured live</span>
              </div>
            </button>

            {/* KPI 3: Pending review */}
            <button
              type="button"
              onClick={() => onNavigateToArticles('pending')}
              className="group p-4 sm:p-5 text-left transition-colors hover:bg-[#141416]"
            >
              <p className="text-[13px] font-medium text-[#a1a1aa]">Pending review</p>
              <p className="mt-2 text-[26px] sm:text-[28px] font-semibold tracking-tight text-[#fafafa] tabular-nums leading-none">
                {fmtNum(pending)}
              </p>
              <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                {pending > 0 ? (
                  <>
                    <span className="inline-flex items-center gap-0.5 font-medium text-[#f87171]">
                      <ArrowDownRight size={13} />
                      {pendingShare.toFixed(1)}%
                    </span>
                    <span className="text-[#71717a]">awaiting editorial</span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-0.5 font-medium text-[#34d399]">
                      <ArrowUpRight size={13} />
                      Clear
                    </span>
                    <span className="text-[#71717a]">queue is empty</span>
                  </>
                )}
              </div>
            </button>
          </div>

          {/* 2. Side-by-Side Primary Charts Row (Area Chart | Daily Bar Chart) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-[#1f1f23] divide-y lg:divide-y-0 lg:divide-x divide-[#1f1f23]">
            <div className="p-4 sm:p-5 min-w-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[26px] sm:text-[28px] font-semibold tracking-tight text-[#fafafa] tabular-nums leading-none">
                  {trendMetric === 'views' ? fmtCompact(totalViews) : fmtNum(total)}
                </p>
                <p className="mt-1.5 text-[13px] text-[#71717a]">
                  {trendMetric === 'views' ? 'Total article views' : 'Total articles published'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-md border border-[#27272a] bg-[#141416] p-0.5 text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() => setTrendMetric('views')}
                    className={`rounded px-2.5 py-1 transition-colors ${
                      trendMetric === 'views' ? 'bg-[#27272a] text-[#fafafa]' : 'text-[#71717a] hover:text-[#d4d4d8]'
                    }`}
                  >
                    Views
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrendMetric('count')}
                    className={`rounded px-2.5 py-1 transition-colors ${
                      trendMetric === 'count' ? 'bg-[#27272a] text-[#fafafa]' : 'text-[#71717a] hover:text-[#d4d4d8]'
                    }`}
                  >
                    Posts
                  </button>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <span className="inline-flex items-center gap-0.5 font-medium text-[#34d399]">
                    <ArrowUpRight size={13} />
                    {fmtNum(todayPosts)}
                  </span>
                  <span className="text-[#71717a] hidden sm:inline">today</span>
                </div>
              </div>
            </div>

            <div className="mt-5 w-full">
              {trendData.length === 0 ? (
                <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed border-[#27272a] text-xs text-[#71717a]">
                  No trend data available yet
                </div>
              ) : (
                <div className="relative flex w-full">
                  {/* Crisp HTML Y-axis labels (never stretched by SVG aspect ratio) */}
                  <div className="flex h-[150px] w-10 shrink-0 flex-col justify-between pr-2 text-right text-[10px] font-medium text-[#71717a] tabular-nums select-none">
                    {[...areaChart.yTicks].reverse().map((tick, i) => (
                      <span key={i} className="leading-none">
                        {fmtCompact(tick.val)}
                      </span>
                    ))}
                  </div>

                  {/* Full-width chart plot area */}
                  <div className="relative flex-1 min-w-0">
                    <svg
                      viewBox={`${areaChart.padLeft} ${areaChart.padTop} ${areaChart.plotW} ${areaChart.plotH}`}
                      preserveAspectRatio="none"
                      className="w-full h-[150px] overflow-visible"
                      onMouseLeave={() => setHoveredAreaIdx(null)}
                    >
                      <defs>
                        <linearGradient id="efferdAreaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="rgba(212,212,216,0.24)" />
                          <stop offset="65%" stopColor="rgba(161,161,170,0.06)" />
                          <stop offset="100%" stopColor="rgba(161,161,170,0.0)" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal dashed gridlines */}
                      {areaChart.yTicks.map((tick, i) => (
                        <line
                          key={i}
                          x1={areaChart.padLeft}
                          x2={areaChart.padLeft + areaChart.plotW}
                          y1={tick.y}
                          y2={tick.y}
                          stroke="#27272a"
                          strokeDasharray="3 3"
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}

                      {/* Area fill & crisp non-scaling stroke */}
                      <path d={areaChart.areaPath} fill="url(#efferdAreaFill)" />
                      <path
                        d={areaChart.linePath}
                        fill="none"
                        stroke="#d4d4d8"
                        strokeWidth={2}
                        vectorEffect="non-scaling-stroke"
                      />

                      {/* Interactive hover zones */}
                      {areaChart.points.map((p, i) => (
                        <g key={i} onMouseEnter={() => setHoveredAreaIdx(i)} className="cursor-pointer">
                          <rect
                            x={p.x - areaChart.plotW / Math.max(areaChart.points.length * 2, 2)}
                            y={areaChart.padTop}
                            width={areaChart.plotW / Math.max(areaChart.points.length, 1)}
                            height={areaChart.plotH}
                            fill="transparent"
                          />
                          {hoveredAreaIdx === i && (
                            <line
                              x1={p.x}
                              x2={p.x}
                              y1={areaChart.padTop}
                              y2={areaChart.padTop + areaChart.plotH}
                              stroke="#52525b"
                              strokeDasharray="2 2"
                              vectorEffect="non-scaling-stroke"
                            />
                          )}
                        </g>
                      ))}
                    </svg>

                    {/* Crisp HTML hover tooltip */}
                    {hoveredAreaIdx !== null && areaChart.points[hoveredAreaIdx] && (
                      <div
                        className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#27272a] bg-[#18181b]/95 px-2.5 py-1 text-[11px] font-medium text-[#fafafa] tabular-nums shadow-sm"
                        style={{
                          left: `${Math.min(
                            Math.max(
                              ((areaChart.points[hoveredAreaIdx].x - areaChart.padLeft) / Math.max(areaChart.plotW, 1)) * 100,
                              8
                            ),
                            92
                          )}%`,
                        }}
                      >
                        <span className="text-[#a1a1aa] mr-1.5">{areaChart.points[hoveredAreaIdx].label}</span>
                        {fmtCompact(areaChart.points[hoveredAreaIdx].v)}
                      </div>
                    )}

                    {/* Crisp HTML X-axis labels */}
                    <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-[#71717a] tabular-nums select-none">
                      {areaChart.xTickIndices.map((idx) => {
                        const p = areaChart.points[idx];
                        if (!p) return null;
                        return <span key={idx}>{p.label}</span>;
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Half of Row: Daily Articles Published Bar Chart */}
          <div className="p-4 sm:p-5 flex flex-col justify-between min-w-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[24px] sm:text-[26px] font-semibold tracking-tight text-[#fafafa] tabular-nums leading-none">
                  {fmtNum(totalPeriodPosts)}
                </p>
                <p className="mt-1 text-xs text-[#71717a]">
                  Published in last {trendData.length || 30} days
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[11px] text-[#71717a]">
                  Peak <span className="font-semibold text-[#fafafa] tabular-nums">{fmtNum(peakBar.count)}</span> on{' '}
                  <span className="font-semibold text-[#fafafa]">{peakBar.label}</span>
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#34d399]">
                  <ArrowUpRight size={12} />
                  {fmtNum(todayPosts)} today
                </p>
              </div>
            </div>

            <div className="mt-4 w-full">
              {trendData.length === 0 ? (
                <div className="flex h-[150px] items-center justify-center rounded-lg border border-dashed border-[#27272a] text-xs text-[#71717a]">
                  No daily publishing bars available yet
                </div>
              ) : (
                <div className="relative flex h-[150px] w-full items-end justify-between gap-1.5 sm:gap-2 pt-3 pb-2 border-b border-[#1f1f23]">
                  {trendData.map((d, i) => {
                    const pct = Math.max((d.count / maxBarVal) * 100, d.count > 0 ? 6 : 2);
                    const isPeak = i === peakBar.idx && d.count > 0;
                    const isHovered = hoveredBarIdx === i;
                    return (
                      <div
                        key={d.date || i}
                        className="relative flex flex-1 h-full flex-col justify-end items-center group"
                        onMouseEnter={() => setHoveredBarIdx(i)}
                        onMouseLeave={() => setHoveredBarIdx(null)}
                      >
                        {isHovered && (
                          <div className="absolute -top-2 z-10 whitespace-nowrap rounded border border-[#27272a] bg-[#18181b] px-2 py-0.5 text-[10px] font-medium text-[#fafafa] tabular-nums">
                            {d.label}: {d.count}
                          </div>
                        )}
                        <div
                          className={`w-full max-w-[32px] rounded-t-[3px] transition-colors ${
                            isPeak
                              ? 'bg-gradient-to-b from-[#a1a1aa] to-[#52525b]'
                              : isHovered
                              ? 'bg-gradient-to-b from-[#71717a] to-[#3f3f46]'
                              : 'bg-gradient-to-b from-[#3f3f46] to-[#18181b]'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
              {trendData.length > 0 && (
                <div className="mt-2 flex items-center justify-between text-[10px] text-[#71717a]">
                  <span>{trendData[0]?.label}</span>
                  {trendData.length > 2 && <span>{trendData[Math.floor(trendData.length / 2)]?.label}</span>}
                  <span>{trendData[trendData.length - 1]?.label}</span>
                </div>
              )}
            </div>
          </div>
          </div>

          {/* 3. Middle Split Row (Editorial Insights | Content Status Breakdown) */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-[#1f1f23] divide-y md:divide-y-0 md:divide-x divide-[#1f1f23]">
            {/* Left: Editorial Insights */}
            <div className="p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[13px] font-medium text-[#a1a1aa]">
                  <Sparkles size={14} className="text-[#a1a1aa]" />
                  <span>Editorial Insights</span>
                </div>
                {onTriggerWorker && (
                  <button
                    type="button"
                    onClick={() => onTriggerWorker('ranking')}
                    disabled={Boolean(workerRunning)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#27272a] bg-[#141416] px-2.5 py-1 text-[11px] font-medium text-[#d4d4d8] transition-colors hover:bg-[#1f1f23] hover:text-[#fafafa] disabled:opacity-50"
                  >
                    {workerRunning === 'ranking' ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      <RefreshCw size={11} />
                    )}
                    <span>Run Ranking</span>
                  </button>
                )}
              </div>

              <p className="mt-5 text-[18px] sm:text-[19px] leading-relaxed text-[#a1a1aa] font-normal">
                Published coverage reached{' '}
                <span className="font-semibold text-[#fafafa] tabular-nums">{fmtNum(published)} articles</span>{' '}
                with{' '}
                <span className="font-semibold text-[#fafafa] tabular-nums">{fmtCompact(totalViews)} views</span>{' '}
                across{' '}
                <span className="font-semibold text-[#fafafa] tabular-nums">{fmtNum(activeSources)} active sources</span>.
              </p>

              {pending > 0 && onPublishAllReview && (
                <div className="mt-5 pt-4 border-t border-[#1f1f23] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#71717a]">
                    {fmtNum(pending)} articles waiting in review
                  </span>
                  <button
                    type="button"
                    onClick={onPublishAllReview}
                    disabled={isPublishingReview}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#fafafa] px-2.5 py-1 text-[11px] font-semibold text-[#0a0a0a] transition hover:bg-[#e4e4e7] disabled:opacity-50"
                  >
                    {isPublishingReview && <Loader2 size={11} className="animate-spin" />}
                    Publish All
                  </button>
                </div>
              )}
            </div>

            {/* Right: Content Status (Segmented Bar) */}
            <div className="p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#a1a1aa]">Content status</span>
                <button
                  type="button"
                  onClick={() => onNavigateToArticles('all')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#27272a] bg-[#141416] px-2.5 py-1 text-[11px] font-medium text-[#d4d4d8] transition-colors hover:bg-[#1f1f23] hover:text-[#fafafa]"
                >
                  <Layers size={11} />
                  <span>Manage Articles</span>
                </button>
              </div>

              <div className="mt-4">
                <p className="text-[26px] sm:text-[28px] font-semibold tracking-tight text-[#fafafa] tabular-nums leading-none">
                  {fmtNum(total)}
                </p>

                {/* Percentage labels above segmented bar */}
                <div className="mt-5 flex items-center justify-between text-[11px] font-medium text-[#a1a1aa] tabular-nums gap-2">
                  <span className="whitespace-nowrap">{publishRate.toFixed(0)}%</span>
                  <span className="whitespace-nowrap">{pendingShare.toFixed(0)}%</span>
                  <span className="whitespace-nowrap">{otherShare.toFixed(0)}%</span>
                </div>

                {/* 3-segment monochrome bar */}
                <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-sm bg-[#1a1a1d] gap-[2px]">
                  <div
                    className="h-full bg-[#a1a1aa] transition-all"
                    style={{ width: `${publishRate}%` }}
                    title={`Published: ${fmtNum(published)}`}
                  />
                  <div
                    className="h-full bg-[#52525b] transition-all"
                    style={{ width: `${pendingShare}%` }}
                    title={`Pending: ${fmtNum(pending)}`}
                  />
                  <div
                    className="h-full bg-[#27272a] transition-all"
                    style={{ width: `${otherShare}%` }}
                    title={`Draft / Archived: ${fmtNum(otherCount)}`}
                  />
                </div>

                {/* Legend dots */}
                <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-[#71717a]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#a1a1aa]" />
                    Published
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#52525b]" />
                    Pending
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#27272a]" />
                    Draft / Other
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Colorful Micro-Chart Row (fills left column seamlessly alongside right rail) */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1f1f23]">
            {/* 1. Split Emerald/Violet Pill Bars — Coverage Mix */}
            <div className="p-4 sm:p-5 flex flex-col justify-between bg-[#0e0e0f]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[15px] font-semibold text-[#fafafa] tabular-nums">
                    {fmtCompact(published)}{' '}
                    <span className="ml-1 text-xs font-medium text-[#10b981]">{publishRate.toFixed(0)}%</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#71717a]">Coverage Mix</p>
                </div>
              </div>
              <div className="mt-4 flex h-16 items-end justify-center gap-5 px-1">
                {(trendData.length > 0 ? trendData.slice(-5) : [{ label: 'M', count: 60 }, { label: 'T', count: 48 }, { label: 'W', count: 72 }, { label: 'T', count: 80 }, { label: 'F', count: 42 }]).map((d, i) => {
                  const max = Math.max(...(trendData.length > 0 ? trendData.slice(-5).map((x) => x.count) : [80]), 1);
                  const totalH = Math.max((d.count / max) * 100, 32);
                  return (
                    <div key={i} className="flex flex-col items-center gap-1 justify-end h-full">
                      <div className="flex flex-col gap-0.5 items-center" style={{ height: `${totalH}%` }}>
                        <span className="w-3 flex-1 rounded-t-full bg-[#10b981]" />
                        <span className="w-3 flex-1 rounded-b-full bg-[#a855f7]" />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-[#71717a]">
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#10b981]" />Published</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#a855f7]" />Imported</span>
              </div>
            </div>

            {/* 2. Blue Rounded Capsule Bars — Daily Activity */}
            <div className="p-4 sm:p-5 flex flex-col justify-between bg-[#0e0e0f]">
              <div>
                <p className="text-[13px] font-semibold text-[#fafafa]">Daily Activity</p>
                <p className="mt-0.5 text-xs text-[#71717a]">Recent window</p>
              </div>
              <div className={`mt-4 flex h-16 items-end gap-3 px-1 ${trendData.length > 0 && trendData.length < 5 ? 'justify-center' : 'justify-between'}`}>
                {(trendData.length > 0 ? trendData.slice(-7) : [{ label: '1', count: 35 }, { label: '2', count: 78 }, { label: '3', count: 55 }, { label: '4', count: 60 }, { label: '5', count: 90 }, { label: '6', count: 50 }, { label: '7', count: 70 }]).map((d, i) => {
                  const max = Math.max(...(trendData.length > 0 ? trendData.slice(-7).map((x) => x.count) : [90]), 1);
                  const pct = Math.max((d.count / max) * 100, 14);
                  return (
                    <div key={i} className="flex h-full w-3 flex-col justify-end rounded-full bg-[#27272a] overflow-hidden">
                      <div
                        className="w-full rounded-full bg-[#2563eb] transition-all"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#fafafa] tabular-nums">{fmtNum(todayPosts)}</span>
                <span className="font-medium text-[#10b981] tabular-nums">today</span>
              </div>
            </div>

            {/* 3. Emerald Line + Dot Sparkline — Views Velocity */}
            <div className="p-4 sm:p-5 flex flex-col justify-between bg-[#0e0e0f]">
              <div>
                <p className="text-[13px] font-semibold text-[#fafafa]">Views Velocity</p>
                <p className="mt-0.5 text-xs text-[#71717a]">Cumulative trend</p>
              </div>
              <div className="mt-4 h-16 w-full">
                {(() => {
                  const pts = (trendData.length > 1 ? trendData.slice(-7) : [
                    { views: 120 }, { views: 260 }, { views: 210 }, { views: 390 }, { views: 330 }, { views: 510 }, { views: Math.max(totalViews, 580) },
                  ]).map((d) => Number(d.views || 0));
                  const maxV = Math.max(...pts, 1);
                  const w = 220;
                  const h = 88;
                  const coords = pts.map((v, i) => ({
                    x: (i / Math.max(pts.length - 1, 1)) * (w - 16) + 8,
                    y: h - 10 - (v / maxV) * (h - 22),
                  }));
                  const dPath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
                  return (
                    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
                      {coords.map((c, i) => (
                        <line key={`g-${i}`} x1={c.x} x2={c.x} y1={4} y2={h - 4} stroke="#27272a" strokeDasharray="3 3" />
                      ))}
                      <path d={dPath} fill="none" stroke="#10b981" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" />
                      {coords.map((c, i) => (
                        <circle key={`d-${i}`} cx={c.x} cy={c.y} r={3.5} fill="#10b981" stroke="#0e0e0f" strokeWidth={1.5} />
                      ))}
                    </svg>
                  );
                })()}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#fafafa] tabular-nums">{fmtCompact(totalViews)}</span>
                <span className="font-medium text-[#10b981] tabular-nums">live</span>
              </div>
            </div>

            {/* 4. Rose Circular Donut Ring — Active Sources */}
            <div className="p-4 sm:p-5 flex flex-col justify-between bg-[#0e0e0f]">
              <div>
                <p className="text-[13px] font-semibold text-[#fafafa]">Source Reach</p>
                <p className="mt-0.5 text-xs text-[#71717a]">Active feeds</p>
              </div>
              <div className="my-1 flex items-center justify-center">
                {(() => {
                  const r = 34;
                  const circ = 2 * Math.PI * r;
                  const dashOffset = circ * (1 - Math.min(Math.max(activeSourcePct, 0), 100) / 100);
                  return (
                    <div className="relative h-20 w-20 flex items-center justify-center">
                      <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
                        <circle cx="42" cy="42" r={r} fill="none" stroke="#27272a" strokeWidth={7} />
                        <circle
                          cx="42"
                          cy="42"
                          r={r}
                          fill="none"
                          stroke="#f43f5e"
                          strokeWidth={7}
                          strokeLinecap="round"
                          strokeDasharray={circ}
                          strokeDashoffset={dashOffset}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-sm font-semibold text-[#fafafa] tabular-nums">{fmtNum(activeSources)}</span>
                        <span className="text-[10px] text-[#71717a]">Sources</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#fafafa] tabular-nums">{fmtNum(totalSources)} total</span>
                <span className="font-medium text-[#f43f5e] tabular-nums">{activeSourcePct}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ RIGHT SIDEBAR RAIL ═══ */}
        <aside className="border-t xl:border-t-0 xl:border-l border-[#1f1f23] flex flex-col divide-y divide-[#1f1f23]">
          {/* 1. Radial Tick-Mark Gauge */}
          <div className="p-4 sm:p-5 flex flex-col items-center">
            <div className="relative flex items-center justify-center w-[156px] h-[132px]">
              <svg viewBox="0 0 184 160" className="w-full h-full">
                {gaugeTicks.map((t, i) => (
                  <line
                    key={i}
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke={t.active ? '#a1a1aa' : '#27272a'}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-3">
                <div className="mb-1.5 flex h-7 w-7 items-center justify-center rounded-md border border-[#27272a] bg-[#18181b]">
                  <Eye size={13} className="text-[#a1a1aa]" />
                </div>
                <span className="text-[11px] text-[#71717a]">Total Views</span>
                <span className="mt-0.5 text-[20px] font-semibold tracking-tight text-[#fafafa] tabular-nums leading-none">
                  {fmtCompact(totalViews)}
                </span>
              </div>
            </div>

            <div className="mt-1 flex items-center justify-center gap-4 text-[11px] text-[#71717a]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#a1a1aa]" />
                Published ({publishRate.toFixed(0)}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#3f3f46]" />
                Featured ({featuredShare}%)
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToArticles('all')}
              className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#27272a] bg-[#1a1a1d] px-3 py-2 text-xs font-medium text-[#fafafa] transition-colors hover:bg-[#242428]"
            >
              <span>View Articles</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {/* 2. Active Sources (Horizontal Tick Bar) */}
          <div className="p-4 sm:p-5">
            <p className="text-[13px] font-medium text-[#a1a1aa]">Active sources</p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="text-[24px] font-semibold tracking-tight text-[#fafafa] tabular-nums">
                {fmtNum(activeSources)}
              </span>
              <span className="text-xs font-medium text-[#a1a1aa] tabular-nums">
                {activeSourcePct}%
              </span>
            </div>

            {/* Horizontal thin vertical-tick bar */}
            <div className="mt-3.5 flex items-center gap-[2px] h-7">
              {sourceTicks.map((active, i) => (
                <span
                  key={i}
                  className={`flex-1 h-full rounded-[1px] ${
                    active ? 'bg-[#d4d4d8]' : 'bg-[#27272a]'
                  }`}
                />
              ))}
            </div>

            <div className="mt-3 flex items-center gap-4 text-[11px] text-[#71717a]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#d4d4d8]" />
                Active ({fmtNum(activeSources)})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#27272a]" />
                Inactive ({fmtNum(Math.max(0, totalSources - activeSources))})
              </span>
            </div>
          </div>

          {/* 3. Pipeline Summary (Key-Value Summary) */}
          <div className="p-4 sm:p-5">
            <p className="text-[13px] font-medium text-[#fafafa]">Pipeline Summary</p>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#71717a]">Total imported:</span>
                <span className="font-medium text-[#d4d4d8] tabular-nums">{fmtNum(stats.totalImported)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717a]">Today&apos;s posts:</span>
                <span className="font-medium text-[#d4d4d8] tabular-nums">{fmtNum(todayPosts)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717a]">Breaking stories:</span>
                <span className="font-medium text-[#d4d4d8] tabular-nums">{fmtNum(breaking)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717a]">Status:</span>
                <span className="rounded-full bg-[#27272a] px-2.5 py-0.5 text-[11px] font-medium text-[#fafafa]">
                  Operational
                </span>
              </div>
            </div>

            {onTriggerWorker && (
              <button
                type="button"
                onClick={() => onTriggerWorker('ingest')}
                disabled={Boolean(workerRunning)}
                className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#27272a] bg-[#1a1a1d] px-3 py-2 text-xs font-medium text-[#fafafa] transition-colors hover:bg-[#242428] disabled:opacity-50"
              >
                {workerRunning === 'ingest' ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <RefreshCw size={13} />
                )}
                <span>Run RSS Ingest</span>
                {workerRunning !== 'ingest' && <ArrowRight size={13} />}
              </button>
            )}
          </div>

          {/* 4. Needs Attention */}
          <div className="p-4 sm:p-5">
            <p className="text-[13px] font-medium text-[#fafafa]">Needs attention</p>
            <div className="mt-3 space-y-1">
              {needsAttentionItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigateToArticles(item.status)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-xs transition-colors hover:bg-[#1a1a1d] group"
                >
                  <span className="flex items-center gap-2.5 text-[#a1a1aa] group-hover:text-[#fafafa] min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0 ml-2">
                    <span className="rounded-full bg-[#1f1f23] px-2 py-0.5 text-[11px] font-medium text-[#d4d4d8] tabular-nums">
                      {fmtNum(item.count)}
                    </span>
                    <ChevronRight size={13} className="text-[#52525b] group-hover:text-[#a1a1aa]" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* ═══ CATEGORY VOLUME BAR CHART (Emerald Peak Highlight) ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 border-t border-[#1f1f23] divide-y lg:divide-y-0 lg:divide-x divide-[#1f1f23]">
        <div className="p-4 sm:p-5 bg-[#0e0e0f]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[14px] font-semibold text-[#fafafa]">Category Volume</p>
              <p className="mt-0.5 text-xs text-[#71717a]">Articles published by section</p>
            </div>
            <span className="text-xs text-[#71717a] tabular-nums">
              {stats.categoryDistribution?.length || 0} sections
            </span>
          </div>
          <div className="mt-4 flex h-32 items-end justify-between gap-2 sm:gap-3">
            {(stats.categoryDistribution && stats.categoryDistribution.length > 0 ? stats.categoryDistribution.slice(0, 8) : []).map((cat, i, arr) => {
              const maxCat = Math.max(...arr.map((c) => c.count), 1);
              const pct = Math.max((cat.count / maxCat) * 100, 10);
              const isPeak = cat.count === maxCat;
              return (
                <div key={cat.category || i} className="flex flex-1 h-full flex-col items-center justify-end gap-1.5 min-w-0">
                  <span className="text-[10px] font-semibold text-[#d4d4d8] tabular-nums">
                    {fmtCompact(cat.count)}
                  </span>
                  <div
                    className={`w-full max-w-[38px] rounded-t-md transition-all ${
                      isPeak ? 'bg-[#10b981]' : 'bg-[#0f3a2e] hover:bg-[#145342]'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-[10px] capitalize text-[#71717a] truncate w-full text-center" title={cat.category}>
                    {(cat.category || 'general').slice(0, 8)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Colored Icon Report Summary */}
        <div className="p-4 sm:p-5 bg-[#0e0e0f] flex flex-col justify-between">
          <div>
            <p className="text-[14px] font-semibold text-[#fafafa]">Editorial Report</p>
            <p className="mt-0.5 text-xs text-[#71717a]">Live publishing &amp; queue breakdown</p>
          </div>

          <div className="mt-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10b981]/15 text-[#10b981]">
                  <Sparkles size={16} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#fafafa]">Published live</p>
                  <p className="text-[11px] text-[#71717a]">All public categories</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-[#fafafa] tabular-nums">{fmtNum(published)}</span>
                <span className="ml-2 text-xs font-medium text-[#10b981] tabular-nums">{publishRate.toFixed(1)}%</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563eb]/15 text-[#60a5fa]">
                  <Layers size={16} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#fafafa]">Total imported</p>
                  <p className="text-[11px] text-[#71717a]">RSS pipeline ingestion</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-[#fafafa] tabular-nums">{fmtNum(stats.totalImported)}</span>
                <span className="ml-2 text-xs font-medium text-[#60a5fa] tabular-nums">+{fmtNum(todayPosts)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f43f5e]/15 text-[#fb7185]">
                  <Clock size={16} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#fafafa]">Pending review</p>
                  <p className="text-[11px] text-[#71717a]">Awaiting moderation</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-[#fafafa] tabular-nums">{fmtNum(pending)}</span>
                <span className="ml-2 text-xs font-medium text-[#fb7185] tabular-nums">{pendingShare.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#1f1f23] flex items-center justify-between">
            <div>
              <p className="text-[11px] text-[#71717a]">Breaking &amp; Featured</p>
              <p className="text-sm font-semibold text-[#fafafa] tabular-nums">{fmtNum(breaking + featured)} highlighted</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToArticles('published')}
              className="rounded-lg bg-[#fafafa] px-3 py-1.5 text-xs font-semibold text-[#0a0a0a] transition hover:bg-[#e4e4e7]"
            >
              View Report
            </button>
          </div>
        </div>
      </div>

      {/* ═══ BOTTOM 3-COLUMN ANALYTICS BAND (Distinct Designs: Category Distribution | Top RSS Sources | Top Articles) ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 border-t border-[#1f1f23] divide-y lg:divide-y-0 lg:divide-x divide-[#1f1f23]">
        {/* 1. Category Distribution — Multi-Color Horizontal Progress Bars */}
        <div className="p-4 sm:p-5 bg-[#0e0e0f]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] font-semibold text-[#fafafa]">Category distribution</p>
              <p className="mt-0.5 text-[11px] text-[#71717a]">Share of published coverage</p>
            </div>
            <span className="rounded-full border border-[#27272a] bg-[#141416] px-2.5 py-0.5 text-[11px] font-medium text-[#a1a1aa] tabular-nums">
              {stats.categoryDistribution?.length || 0} sections
            </span>
          </div>
          <div className="mt-5 space-y-3.5">
            {(stats.categoryDistribution && stats.categoryDistribution.length > 0) ? (
              stats.categoryDistribution.slice(0, 6).map((cat, idx) => {
                const palette = ['#10b981', '#2563eb', '#a855f7', '#f43f5e', '#f59e0b', '#06b6d4'];
                const barColor = palette[idx % palette.length];
                const maxCat = Math.max(...(stats.categoryDistribution || []).map((c) => c.count), 1);
                const pct = Math.max((cat.count / maxCat) * 100, 4);
                const share = total > 0 ? (cat.count / total) * 100 : 0;
                return (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 capitalize text-[#e4e4e7] font-medium truncate pr-2">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: barColor }} />
                        <span className="truncate">{cat.category || 'general'}</span>
                      </span>
                      <span className="text-[#a1a1aa] tabular-nums shrink-0 text-[11px]">
                        <span className="font-semibold text-[#fafafa]">{fmtNum(cat.count)}</span>
                        <span className="ml-1.5 text-[#71717a]">{share.toFixed(1)}%</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#1a1a1d] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-[#71717a] py-8 text-center">No category data available</p>
            )}
          </div>
        </div>

        {/* 2. Top RSS Sources — Ranked Leaderboard with Monogram Avatars */}
        <div className="p-4 sm:p-5 bg-[#0e0e0f]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] font-semibold text-[#fafafa]">Top RSS sources</p>
              <p className="mt-0.5 text-[11px] text-[#71717a]">Highest-volume feed contributors</p>
            </div>
            <span className="rounded-full bg-[#10b981]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#10b981] tabular-nums">
              {fmtNum(activeSources)} active
            </span>
          </div>
          <div className="mt-4 divide-y divide-[#1f1f23]">
            {(stats.topSources && stats.topSources.length > 0) ? (
              stats.topSources.slice(0, 6).map((src, idx) => {
                const maxSrc = Math.max(...(stats.topSources || []).map((s) => s.count), 1);
                const rel = Math.max((src.count / maxSrc) * 100, 6);
                const initials = (src.name || 'S').slice(0, 2).toUpperCase();
                return (
                  <div
                    key={`${src.name}-${idx}`}
                    className="flex items-center gap-3 py-2.5 text-xs hover:bg-[#141416]/60 px-1.5 rounded-md transition-colors"
                  >
                    <span className="w-5 text-[11px] font-semibold text-[#52525b] tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#27272a] bg-[#141416] text-[10px] font-semibold text-[#d4d4d8]">
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-medium text-[#e4e4e7]">{src.name}</span>
                        <span
                          className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                            src.isActive !== false ? 'bg-[#10b981]' : 'bg-[#52525b]'
                          }`}
                        />
                      </div>
                      <div className="mt-1 h-1 w-full rounded-full bg-[#1a1a1d] overflow-hidden">
                        <div className="h-full rounded-full bg-[#2563eb]" style={{ width: `${rel}%` }} />
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold text-[#fafafa] tabular-nums">
                      {fmtNum(src.count)}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-[#71717a] py-8 text-center">No source data available</p>
            )}
          </div>
        </div>

        {/* 3. Top Performing Articles — Editorial Ranked Cards */}
        <div className="p-4 sm:p-5 bg-[#0e0e0f]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] font-semibold text-[#fafafa]">Top articles</p>
              <p className="mt-0.5 text-[11px] text-[#71717a]">Most viewed stories live</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToArticles('published')}
              className="rounded-md border border-[#27272a] bg-[#141416] px-2.5 py-1 text-[11px] font-medium text-[#d4d4d8] hover:bg-[#1f1f23] hover:text-[#fafafa] transition-colors"
            >
              View all →
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {(stats.topArticles && stats.topArticles.length > 0) ? (
              stats.topArticles.slice(0, 5).map((art, idx) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onPreviewArticle?.(art)}
                  className="flex w-full items-start gap-3 rounded-lg border border-[#1f1f23] bg-[#121214] p-2.5 text-left hover:border-[#27272a] hover:bg-[#18181b] transition-colors group"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1f1f23] text-[10px] font-semibold text-[#a1a1aa] tabular-nums group-hover:bg-[#10b981]/15 group-hover:text-[#10b981] transition-colors">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#e4e4e7] group-hover:text-[#fafafa] line-clamp-2 leading-snug">
                      {art.title}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="rounded bg-[#1f1f23] px-1.5 py-0.5 text-[10px] font-medium capitalize text-[#a1a1aa]">
                        {art.category || 'general'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10b981] tabular-nums">
                        <Eye size={10} />
                        {fmtCompact(art.views)}
                      </span>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <p className="text-xs text-[#71717a] py-8 text-center">No top articles yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
