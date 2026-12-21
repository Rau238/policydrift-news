'use client';

import { useEffect, useState, useCallback, useMemo, Suspense, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { DeskCategorySelect } from '../create/_components/DeskCategorySelect';
import {
  Newspaper,
  FileText,
  CheckCircle2,
  Clock,
  Radio,
  Loader2,
  RefreshCw,
  Star,
  Zap,
  Eye,
  Search,
  Filter,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  X,
  Sparkles,
  SlidersHorizontal,
  Flame,
  Archive,
  BarChart3,
  Calendar,
  Layers,
  ArrowUpDown,
  Tag,
  CheckSquare,
  Square,
  MinusSquare,
  Trash2,
  Check,
  ChevronDown,
  Menu,
  Plus,
  Share2,
  Bell,
  Mail,
  Edit3,
  PenTool,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { AdminSidebar } from '../_components/AdminSidebar';
import { AdminBottomNav } from '../_components/AdminBottomNav';
import { DashboardCharts } from '../_components/DashboardCharts';
import { AdminConfirmModal, type ConfirmDialogState } from '@/components/AdminConfirmModal';
import { SocialPublishModal } from '@/components/SocialPublishModal';
import { PushBroadcastModal } from '@/components/PushBroadcastModal';
import { NewsletterBroadcastModal } from '@/components/NewsletterBroadcastModal';
import { publicSiteOrigin } from '@/lib/site';
import { apiFetch } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Article {
  id: number | string;
  slug: string;
  title: string;
  excerpt?: string | null;
  body?: string | null;
  key_takeaways?: string | null;
  image_url?: string | null;
  category: string;
  status: 'published' | 'draft' | 'pending' | 'archived' | 'rejected';
  published_at?: string | null;
  created_at?: string | null;
  view_count?: number;
  views?: number;
  is_featured?: number | boolean;
  is_breaking?: number | boolean;
  editorial_priority?: 'normal' | 'high' | 'pinned';
  source_id?: number | null;
  source_name?: string | null;
  source_feed?: string | null;
  guid?: string | null;
  content_available?: number | boolean;
  extraction_status?: 'full' | 'rss_only' | 'failed' | null;
  discovered_at?: string | null;
  original_url?: string | null;
  trending_score?: number;
  top_score?: number;
}

interface StatsData {
  total: number;
  published: number;
  pending: number;
  draft: number;
  archived: number;
  editorial?: number;
  rejected?: number;
  featured: number;
  breaking: number;
  visual_stories?: number;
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

type ArticleAction = 'publish' | 'unpublish' | 'feature' | 'unfeature' | 'breaking' | 'unbreaking';

const CATEGORIES = [
  'all',
  'politics',
  'india',
  'world',
  'business',
  'economy',
  'technology',
  'sports',
  'entertainment',
  'science',
  'health',
  'opinion',
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(iso: string | null | undefined) {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

function fmtNum(n: number | undefined | null) {
  if (n === undefined || n === null) return '0';
  return Number(n).toLocaleString();
}

function StatusBadge({ status }: { status: Article['status'] }) {
  const map: Record<string, { bg: string; text: string; dot: string; border: string }> = {
    published: {
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-400',
      dot: 'bg-emerald-400',
      border: 'border-emerald-500/30',
    },
    pending: {
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      dot: 'bg-amber-400',
      border: 'border-amber-500/30',
    },
    draft: {
      bg: 'bg-slate-500/10',
      text: 'text-slate-400',
      dot: 'bg-slate-400',
      border: 'border-slate-500/30',
    },
    archived: {
      bg: 'bg-rose-500/10',
      text: 'text-rose-400',
      dot: 'bg-rose-400',
      border: 'border-rose-500/30',
    },
    rejected: {
      bg: 'bg-red-500/10',
      text: 'text-red-400',
      dot: 'bg-red-400',
      border: 'border-red-500/30',
    },
  };

  const style = map[status] || map.draft;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize tracking-wide ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

function ArticleExtractionBadge({
  status,
  available,
}: {
  status?: string | null;
  available?: number | boolean;
}) {
  if (status === 'full' || available === 1 || available === true) {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30 shrink-0">
        <CheckCircle2 size={10} /> Full Article
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-300 border border-rose-500/30 shrink-0">
        <AlertCircle size={10} /> Extraction Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30 shrink-0">
      <Radio size={10} /> RSS Only
    </span>
  );
}

function MetricCard({
  title,
  value,
  subtext,
  icon,
  accentColor,
  onClick,
  active,
}: {
  title: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  accentColor: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl border p-4 transition-all duration-200 ${active
          ? 'border-teal-500/60 bg-teal-950/20 shadow-lg shadow-teal-950/40 ring-1 ring-teal-500/30'
          : 'border-slate-800/80 bg-[#0c1220]/80 hover:border-slate-700/80 hover:bg-[#0f172a]/80'
        } ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-1 text-2xl font-black tracking-tight text-white tabular-nums">{value}</p>
          {subtext && <p className="mt-0.5 text-xs text-slate-400">{subtext}</p>}
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accentColor} shadow-inner`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams?.get('status');

  // State
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [stats, setStats] = useState<StatsData>({
    total: 0,
    published: 0,
    pending: 0,
    draft: 0,
    archived: 0,
    editorial: 0,
    featured: 0,
    breaking: 0,
    visual_stories: 0,
    totalViews: 0,
    todayPosts: 0,
    totalSources: 0,
    activeSources: 0,
    totalImported: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>(searchParams?.get('status') || 'all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [sortOption, setSortOption] = useState<string>('created_at_desc');

  // Multi-Selection
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkExecuting, setBulkExecuting] = useState(false);
  const [bulkCategory, setBulkCategory] = useState('politics');

  // Floating Toast Notification
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Action loading states
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [workerRunning, setWorkerRunning] = useState<string | null>(null);

  // Article Modal Preview
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null);

  // Publish All Pending Review Articles state
  const [publishingAllPending, setPublishingAllPending] = useState(false);

  // Social Publishing Studio modal state
  const [socialModalArticle, setSocialModalArticle] = useState<Article | null>(null);

  // Push Notification Broadcast modal state
  const [pushModalArticle, setPushModalArticle] = useState<Article | null>(null);

  // Newsletter Broadcast modal state
  const [newsletterModalOpen, setNewsletterModalOpen] = useState(false);

  // Custom Admin Confirmation Modal state
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  // Search debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Sync URL status param with state
  useEffect(() => {
    const urlStatus = searchParams?.get('status') || 'all';
    if (urlStatus !== statusFilter) {
      setStatusFilter(urlStatus);
      setPage(1);
      clearSelection();
    }
  }, [searchParams]);

  const handleStatusChange = (newStatus: string) => {
    setStatusFilter(newStatus);
    setPage(1);
    clearSelection();
    const params = new URLSearchParams(searchParams?.toString() || '');
    if (newStatus && newStatus !== 'all') {
      params.set('status', newStatus);
    } else {
      params.delete('status');
    }
    const query = params.toString();
    router.replace(`/articles${query ? `?${query}` : ''}`, { scroll: false });
  };

  // Floating Toast Helper (never causes layout shift)
  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4050);
  };

  // ─── Fetch Stats ─────────────────────────────────────────────────────────────

  const fetchStats = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      // Background stat sync
    }
  }, []);

  // ─── Fetch Articles ──────────────────────────────────────────────────────────

  const fetchArticles = useCallback(
    async (isBackground = false) => {
      if (isBackground) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          sort: sortOption,
        });

        if (statusFilter && statusFilter !== 'all') {
          params.set('status', statusFilter);
        }
        if (categoryFilter && categoryFilter !== 'all') {
          params.set('category', categoryFilter);
        }
        if (debouncedSearch) {
          params.set('search', debouncedSearch);
        }

        const res = await apiFetch(`/api/admin/articles?${params.toString()}`);
        if (res.status === 401) {
          router.push('/');
          return;
        }

        if (!res.ok) {
          throw new Error(`Failed to load articles (${res.status})`);
        }

        const data = await res.json();
        const list = Array.isArray(data) ? data : data.articles || data.posts || data.data || [];
        const count = typeof data.total === 'number' ? data.total : list.length;
        const pages = typeof data.totalPages === 'number' ? data.totalPages : Math.ceil(count / limit) || 1;

        setArticles(list);
        setTotal(count);
        setTotalPages(pages);
      } catch (err) {
        showFeedback('error', err instanceof Error ? err.message : 'Error fetching articles');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, limit, sortOption, statusFilter, categoryFilter, debouncedSearch, router]
  );

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  // ─── Selection Logic ────────────────────────────────────────────────────────

  const isAllSelected = useMemo(() => {
    if (!articles.length) return false;
    return articles.every((a) => selectedIds.includes(Number(a.id)));
  }, [articles, selectedIds]);

  const isPartiallySelected = useMemo(() => {
    if (!articles.length || isAllSelected) return false;
    return articles.some((a) => selectedIds.includes(Number(a.id)));
  }, [articles, selectedIds, isAllSelected]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      // Unselect visible articles
      const visibleIds = new Set(articles.map((a) => Number(a.id)));
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      // Select all visible articles
      const visibleIds = articles.map((a) => Number(a.id));
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  // ─── Single Article Actions ─────────────────────────────────────────────────

  async function handleSingleAction(id: number | string, action: ArticleAction, params: Record<string, unknown> = {}) {
    const key = `${id}:${action}`;
    setActionLoading(key);

    // Optimistic Update
    setArticles((prev) =>
      prev.map((a) => {
        if (Number(a.id) !== Number(id)) return a;
        if (action === 'publish') return { ...a, status: 'published' };
        if (action === 'unpublish') return { ...a, status: 'draft' };
        if (action === 'feature') return { ...a, is_featured: 1 };
        if (action === 'unfeature') return { ...a, is_featured: 0 };
        if (action === 'breaking') return { ...a, is_breaking: 1 };
        if (action === 'unbreaking') return { ...a, is_breaking: 0 };
        return a;
      })
    );

    try {
      const res = await apiFetch(`/api/admin/articles/${id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await res.json();
      if (res.ok && data.ok !== false) {
        showFeedback('success', data.message || `Action "${action}" succeeded`);
        fetchStats();
        fetchArticles(true);
      } else {
        showFeedback('error', data.error || `Failed to perform action "${action}"`);
        fetchArticles(true);
      }
    } catch {
      showFeedback('error', `Network error performing "${action}"`);
      fetchArticles(true);
    } finally {
      setActionLoading(null);
    }
  }

  async function handlePriorityChange(id: number | string, priority: 'normal' | 'high' | 'pinned') {
    const key = `${id}:priority`;
    setActionLoading(key);

    setArticles((prev) =>
      prev.map((a) => (Number(a.id) === Number(id) ? { ...a, editorial_priority: priority } : a))
    );

    try {
      const res = await apiFetch(`/api/admin/articles/${id}/priority`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority }),
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        showFeedback('success', `Priority set to ${priority}`);
        fetchArticles(true);
      } else {
        showFeedback('error', data.error || 'Failed to update priority');
        fetchArticles(true);
      }
    } catch {
      showFeedback('error', 'Network error setting priority');
      fetchArticles(true);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDeleteArticle(id: number | string, articleStatus?: string) {
    const isArchived = articleStatus === 'archived' || statusFilter === 'archived';

    setConfirmDialog({
      isOpen: true,
      title: isArchived ? 'Permanently Delete Article' : 'Archive Article',
      message: isArchived
        ? 'Are you sure you want to permanently delete this article from the database? This action cannot be undone.'
        : 'Are you sure you want to archive this article? It will be removed from the public live feed.',
      confirmText: isArchived ? 'Delete Permanently' : 'Archive Article',
      cancelText: 'Cancel',
      intent: 'danger',
      onConfirm: async () => {
        setConfirmDialog((prev) => (prev ? { ...prev, isLoading: true } : null));
        const key = `${id}:delete`;
        setActionLoading(key);

        try {
          const url = isArchived
            ? `/api/admin/articles/${id}?permanent=true`
            : `/api/admin/articles/${id}`;
          const res = await apiFetch(url, { method: 'DELETE' });
          const data = await res.json();
          if (res.ok && data.ok !== false) {
            showFeedback('success', data.message || (isArchived ? 'Article permanently deleted' : 'Article archived'));
            setArticles((prev) => prev.filter((a) => Number(a.id) !== Number(id)));
            setTotal((t) => Math.max(0, t - 1));
            fetchStats();
            fetchArticles(true);
            if (previewArticle?.id === id) setPreviewArticle(null);
          } else {
            showFeedback('error', data.error || 'Failed to delete article');
            fetchArticles(true);
          }
        } catch {
          showFeedback('error', 'Network error deleting article');
          fetchArticles(true);
        } finally {
          setActionLoading(null);
          setConfirmDialog(null);
        }
      },
    });
  }

  // ─── Bulk Operations ────────────────────────────────────────────────────────

  async function executeBulkAction(action: string, extraParams: Record<string, unknown> = {}) {
    if (!selectedIds.length) return;
    setBulkExecuting(true);

    try {
      const res = await apiFetch('/api/admin/articles/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          ids: selectedIds,
          ...extraParams,
        }),
      });

      const data = await res.json();
      if (res.ok && data.ok !== false) {
        showFeedback('success', data.message || `Bulk action completed on ${selectedIds.length} items`);
        clearSelection();
        fetchStats();
        fetchArticles(true);
      } else {
        showFeedback('error', data.error || 'Bulk action failed');
      }
    } catch {
      showFeedback('error', 'Network error executing bulk action');
    } finally {
      setBulkExecuting(false);
    }
  }

  // ─── Publish All Pending Review Articles ────────────────────────────────────

  async function handlePublishAllPending() {
    if (stats.pending <= 0) {
      showFeedback('error', 'No pending articles in the review queue to publish');
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: 'Publish All Review Articles',
      message: `Are you sure you want to publish all ${stats.pending.toLocaleString()} review articles to the live site immediately? This will push all pending RSS articles live to the public website.`,
      confirmText: `Publish ${stats.pending.toLocaleString()} Articles Live`,
      cancelText: 'Keep in Queue',
      intent: 'success',
      onConfirm: async () => {
        setConfirmDialog((prev) => (prev ? { ...prev, isLoading: true } : null));
        setPublishingAllPending(true);
        try {
          const res = await apiFetch('/api/admin/articles/publish-all-pending', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          });
          const data = await res.json();
          if (res.ok && data.ok !== false) {
            showFeedback(
              'success',
              data.message || `Published ${data.affected || 0} review articles live`
            );
            fetchStats();
            fetchArticles(true);
          } else {
            showFeedback('error', data.error || 'Failed to publish review articles');
          }
        } catch {
          showFeedback('error', 'Network error publishing review articles');
        } finally {
          setPublishingAllPending(false);
          setConfirmDialog(null);
        }
      },
    });
  }

  // ─── Worker Pipelines ───────────────────────────────────────────────────────

  async function handleTriggerWorker(worker: 'ingest' | 'ranking' | 'metrics' | 'scheduler') {
    setWorkerRunning(worker);
    try {
      const res = await apiFetch(`/api/admin/${worker}`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        showFeedback('success', data.message || `Pipeline trigger "${worker}" executed`);
        fetchStats();
        fetchArticles(true);
      } else {
        showFeedback('error', data.error || `Worker "${worker}" failed`);
      }
    } catch {
      showFeedback('error', `Failed to trigger worker "${worker}"`);
    } finally {
      setWorkerRunning(null);
    }
  }

  return (
    <div className="flex h-full w-full flex-1 min-w-0 overflow-hidden bg-[#070b14] font-sans text-slate-100 antialiased">
      <AdminSidebar
        pendingCount={stats.pending}
        onIngest={() => handleTriggerWorker('ingest')}
        ingestLoading={workerRunning === 'ingest'}
        onPublishAllReview={handlePublishAllPending}
        isPublishingReview={publishingAllPending}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {/* Main Container */}
      <main className="flex flex-1 min-w-0 w-full flex-col overflow-y-auto bg-[#070b14]">
        {/* Header Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#090d16]/95 px-3.5 sm:px-6 py-2.5 sm:py-4 backdrop-blur-md">
          <div className="flex flex-col gap-2.5 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              {/* Mobile Sidebar Hamburger Toggle */}
              <button
                onClick={() => setMobileNavOpen(true)}
                className="flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white active:scale-95 transition"
                title="Open Navigation Menu"
                aria-label="Open Navigation Menu"
              >
                <Menu size={18} />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-base sm:text-xl font-bold tracking-tight text-white truncate">Editorial Dashboard</h1>
                  <span className="rounded-full bg-teal-500/10 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-teal-400 border border-teal-500/20 shrink-0">
                    Live Operations
                  </span>
                  {refreshing && (
                    <span className="flex items-center gap-1 text-[11px] text-slate-400 animate-pulse">
                      <RefreshCw size={11} className="animate-spin text-teal-400" />
                      Syncing...
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Curate published feeds, manage review queues, and execute pipeline workers
                </p>
              </div>
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1 overflow-x-auto max-w-full no-scrollbar shrink-0">
              <button
                onClick={() => router.push('/', { scroll: false })}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${!statusParam
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                <BarChart3 size={14} />
                <span>Executive Charts</span>
              </button>
              <button
                onClick={() => handleStatusChange('all')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${statusParam && statusParam !== 'pending'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                <Newspaper size={14} />
                <span>Articles Table</span>
              </button>
              <button
                onClick={() => handleStatusChange('pending')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${statusParam === 'pending'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                <Clock size={14} />
                <span>Review Queue</span>
                {stats.pending > 0 && (
                  <span className="rounded-full bg-amber-400/30 px-1.5 py-0.2 text-[10px] font-bold text-amber-200">
                    {stats.pending}
                  </span>
                )}
              </button>
            </div>

            {/* Quick Actions & Worker Triggers */}
            <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 no-scrollbar sm:flex-wrap">
              {/* Broadcast Newsletter Button - High Priority */}
              <button
                onClick={() => setNewsletterModalOpen(true)}
                title="Broadcast Email Newsletter Digest to Subscribers"
                className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-teal-950/50 hover:from-teal-400 hover:to-emerald-500 transition active:scale-95 shrink-0"
              >
                <Mail size={13} className="text-white" />
                <span>Broadcast Newsletter</span>
              </button>

              {stats.pending > 0 && (
                <button
                  onClick={handlePublishAllPending}
                  disabled={publishingAllPending}
                  title={`Publish all ${stats.pending} review articles immediately`}
                  className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-emerald-950/40 transition hover:from-emerald-500 hover:to-teal-500 active:scale-95 disabled:opacity-50 shrink-0"
                >
                  {publishingAllPending ? (
                    <Loader2 size={13} className="animate-spin text-white" />
                  ) : (
                    <CheckCircle2 size={13} className="text-emerald-200" />
                  )}
                  <span>Publish All Review ({stats.pending})</span>
                </button>
              )}

              <button
                onClick={() => handleTriggerWorker('ingest')}
                disabled={Boolean(workerRunning)}
                title="Fetch all active RSS feeds immediately"
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-300 shadow-sm transition hover:border-teal-500/40 hover:bg-slate-800 hover:text-white disabled:opacity-50 shrink-0"
              >
                {workerRunning === 'ingest' ? (
                  <Loader2 size={13} className="animate-spin text-teal-400" />
                ) : (
                  <Sparkles size={13} className="text-teal-400" />
                )}
                Ingest RSS
              </button>

              <button
                onClick={() => handleTriggerWorker('ranking')}
                disabled={Boolean(workerRunning)}
                title="Re-calculate velocity and trending scores"
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-300 shadow-sm transition hover:border-amber-500/40 hover:bg-slate-800 hover:text-white disabled:opacity-50 shrink-0"
              >
                {workerRunning === 'ranking' ? (
                  <Loader2 size={13} className="animate-spin text-amber-400" />
                ) : (
                  <Flame size={13} className="text-amber-400" />
                )}
                Run Ranking
              </button>

              <button
                onClick={() => handleTriggerWorker('metrics')}
                disabled={Boolean(workerRunning)}
                title="Roll up engagement metrics"
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-300 shadow-sm transition hover:border-purple-500/40 hover:bg-slate-800 hover:text-white disabled:opacity-50 shrink-0"
              >
                {workerRunning === 'metrics' ? (
                  <Loader2 size={13} className="animate-spin text-purple-400" />
                ) : (
                  <BarChart3 size={13} className="text-purple-400" />
                )}
                Metrics
              </button>

              <button
                onClick={() => {
                  fetchStats();
                  fetchArticles(true);
                }}
                title="Refresh dashboard data"
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-300 shadow-sm transition hover:border-teal-500/40 hover:bg-slate-800 hover:text-white shrink-0"
              >
                <RefreshCw size={13} className={loading || refreshing ? 'animate-spin text-teal-400' : ''} />
                Refresh
              </button>

              <Link
                href="/"
                className="flex items-center gap-1.5 rounded-lg bg-teal-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-md shadow-teal-500/20 transition hover:bg-teal-400 active:scale-95 shrink-0"
              >
                <Plus size={13} strokeWidth={2.5} />
                <span>Write Story</span>
              </Link>

              <Link
                href="/?action=new"
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3.5 py-1.5 text-xs font-semibold text-slate-300 shadow-sm transition hover:border-teal-500 hover:text-white active:scale-95 shrink-0"
              >
                <Plus size={13} />
                <span>Add Source</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 space-y-6 p-4 sm:p-6">
          {false ? (
            /* Main Dashboard: Charts & Operations Hub */
            <DashboardCharts
              stats={stats}
              onNavigateToArticles={(st) => handleStatusChange(st || 'all')}
              onPreviewArticle={(art) => setPreviewArticle(art)}
              onTriggerWorker={handleTriggerWorker}
              workerRunning={workerRunning}
              onPublishAllReview={handlePublishAllPending}
              isPublishingReview={publishingAllPending}
            />
          ) : (
            <>
              {/* Compact Inline Summary Header Bar (replaces 7 KPI cards) */}
              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-slate-800/80 pb-3.5 text-xs">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleStatusChange('all')}
                    className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${statusFilter === 'all' ? 'text-teal-300' : 'text-slate-300 hover:text-white'}`}
                  >
                    <Newspaper size={14} className="text-teal-400" />
                    <span className="tabular-nums text-white">{fmtNum(stats.total)}</span>
                    <span className="text-slate-500 font-medium">Total</span>
                    <span className="ml-1 rounded bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-teal-400 tabular-nums">
                      +{fmtNum(stats.todayPosts)} today
                    </span>
                  </button>
                  <span className="h-3.5 w-px bg-slate-800 hidden sm:inline-block" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => handleStatusChange('published')}
                    className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${statusFilter === 'published' ? 'text-emerald-300' : 'text-slate-300 hover:text-white'}`}
                  >
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    <span className="tabular-nums text-white">{fmtNum(stats.published)}</span>
                    <span className="text-slate-500 font-medium">Published</span>
                  </button>
                  <span className="h-3.5 w-px bg-slate-800 hidden sm:inline-block" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => handleStatusChange('pending')}
                    className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${statusFilter === 'pending' ? 'text-amber-300' : 'text-slate-300 hover:text-white'}`}
                  >
                    <Clock size={14} className="text-amber-400" />
                    <span className="tabular-nums text-white">{fmtNum(stats.pending)}</span>
                    <span className="text-slate-500 font-medium">Queue</span>
                  </button>
                  <span className="h-3.5 w-px bg-slate-800 hidden sm:inline-block" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => handleStatusChange('visual_stories')}
                    className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${statusFilter === 'visual_stories' ? 'text-fuchsia-300' : 'text-slate-300 hover:text-white'}`}
                  >
                    <Layers size={14} className="text-fuchsia-400" />
                    <span className="tabular-nums text-white">{fmtNum(stats.visual_stories ?? stats.featured)}</span>
                    <span className="text-slate-500 font-medium">Visual</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-400">
                  <button
                    type="button"
                    onClick={() => router.push('/')}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-200"
                  >
                    <Radio size={13} className="text-blue-400" />
                    <span className="tabular-nums text-slate-200 font-semibold">{fmtNum(stats.activeSources)}/{fmtNum(stats.totalSources)}</span>
                    <span>Sources</span>
                  </button>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye size={13} className="text-purple-400" />
                    <span className="tabular-nums text-slate-200 font-semibold">{fmtNum(stats.totalViews)}</span>
                    <span>Views</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Star size={13} className="text-rose-400" />
                    <span className="tabular-nums text-slate-200 font-semibold">{stats.featured} / {stats.breaking}</span>
                    <span>Promoted</span>
                  </span>
                </div>
              </div>

              {/* Visual Stories Curation Banner */}
              {statusFilter === 'visual_stories' && (
                <div className="rounded-xl border border-fuchsia-500/25 bg-gradient-to-r from-fuchsia-950/30 via-[#0c1220] to-[#0c1220] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/25">
                      <Sparkles size={14} />
                    </span>
                    <div className="min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      <span className="text-xs font-semibold text-white">Visual Stories Curation</span>
                      <span className="rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                        Fast Takes
                      </span>
                      <span className="text-xs text-slate-400 truncate">
                        Pinned stories appear first as the #1 slide & cover photo in the top tray.
                      </span>
                    </div>
                  </div>
                  <a
                    href={publicSiteOrigin()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition"
                  >
                    <span>View Live</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              )}

              {/* Table Container */}
              <section className="relative flex flex-col rounded-xl border border-slate-800/80 bg-[#0c1220]/90 shadow-xl backdrop-blur-md min-h-[calc(100vh-14rem)]">
                {/* Filter Toolbar */}
                <div className="border-b border-slate-800/80 p-4 space-y-3">
                  {/* Top Row: Search & Filters */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-md">
                      <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Search by title, excerpt, or slug..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-slate-800 bg-slate-900/90 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 outline-none transition focus:border-teal-500 focus:ring-1 focus:ring-teal-500/40"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    {/* Dropdown Filters (Custom Radix/shadcn-style) */}
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                      <DeskCategorySelect
                        value={categoryFilter}
                        onChange={(val) => {
                          setCategoryFilter(val);
                          setPage(1);
                        }}
                        compact
                        className="w-full sm:!w-40"
                        options={CATEGORIES.map((c) => ({
                          value: c,
                          label: c === 'all' ? 'All Categories' : c,
                        }))}
                      />

                      <DeskCategorySelect
                        value={sortOption}
                        onChange={(val) => {
                          setSortOption(val);
                          setPage(1);
                        }}
                        compact
                        className="w-full sm:!w-40"
                        options={[
                          { value: 'created_at_desc', label: 'Newest Ingested' },
                          { value: 'published_at_desc', label: 'Latest Published' },
                          { value: 'views', label: 'Most Views' },
                          { value: 'trending', label: 'Trending Score' },
                          { value: 'top', label: 'Top Ranked' },
                          { value: 'oldest', label: 'Oldest First' },
                        ]}
                      />

                      <DeskCategorySelect
                        value={String(limit)}
                        onChange={(val) => {
                          setLimit(Number(val));
                          setPage(1);
                        }}
                        compact
                        className="col-span-2 sm:col-span-1 w-full sm:!w-28"
                        options={[
                          { value: '10', label: '10 / page' },
                          { value: '20', label: '20 / page' },
                          { value: '50', label: '50 / page' },
                          { value: '100', label: '100 / page' },
                        ]}
                      />
                    </div>
                  </div>

                  {/* Status Filter Tabs (shadcn/Radix segmented tablist) */}
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 pt-1">
                    <div
                      role="tablist"
                      aria-label="Filter articles by status"
                      className="inline-flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-800/80 bg-slate-900/60 p-1 sm:flex-wrap sm:overflow-visible"
                    >
                      {[
                        { key: 'all', label: 'All Articles', count: stats.total, icon: Newspaper, iconClass: 'text-teal-400' },
                        { key: 'published', label: 'Published', count: stats.published, icon: CheckCircle2, iconClass: 'text-emerald-400' },
                        { key: 'visual_stories', label: 'Visual Stories', count: stats.visual_stories ?? stats.featured, icon: Layers, iconClass: 'text-fuchsia-400' },
                        { key: 'editorial', label: 'Authored Stories', count: stats.editorial || 0, icon: Edit3, iconClass: 'text-cyan-400' },
                        { key: 'pending', label: 'Review Queue', count: stats.pending, icon: Clock, iconClass: 'text-amber-400' },
                        { key: 'draft', label: 'Drafts', count: stats.draft, icon: FileText, iconClass: 'text-slate-400' },
                        { key: 'archived', label: 'Archived', count: stats.archived, icon: Archive, iconClass: 'text-slate-500' },
                      ].map((tab) => {
                        const isActive = statusFilter === tab.key;
                        const Icon = tab.icon;
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => handleStatusChange(tab.key)}
                            className={`shrink-0 inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                              isActive
                                ? 'bg-slate-950 text-teal-300 shadow-xs ring-1 ring-inset ring-slate-700/80 font-semibold'
                                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                            }`}
                          >
                            <Icon size={13} className={isActive ? tab.iconClass : 'opacity-70'} aria-hidden="true" />
                            <span>{tab.label}</span>
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums leading-none ${
                                isActive
                                  ? 'bg-teal-500/15 text-teal-300'
                                  : 'bg-slate-800/90 text-slate-400'
                              }`}
                            >
                              {fmtNum(tab.count)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {stats.pending > 0 && statusFilter !== 'pending' && (
                      <button
                        onClick={handlePublishAllPending}
                        disabled={publishingAllPending}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-900/60 hover:text-emerald-200 transition shadow-sm active:scale-95 disabled:opacity-50"
                        title={`Publish all ${stats.pending} review queue articles`}
                      >
                        {publishingAllPending ? (
                          <Loader2 size={13} className="animate-spin text-emerald-400" />
                        ) : (
                          <CheckCircle2 size={13} className="text-emerald-400" />
                        )}
                        <span>Publish All Review ({stats.pending})</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Review Queue Banner when filtering by pending */}
                {statusFilter === 'pending' && stats.pending > 0 && (
                  <div className="m-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-950/40 via-slate-900/90 to-emerald-950/30 p-4 shadow-lg">
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-inner">
                        <Clock size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white">Editorial Review Queue</h3>
                          <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30">
                            {stats.pending} Pending Articles
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Articles from RSS feeds awaiting editorial clearance. Click to publish all {stats.pending} articles to the public site in one click.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={handlePublishAllPending}
                        disabled={publishingAllPending || stats.pending === 0}
                        className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-black text-white shadow-lg shadow-emerald-950/60 transition hover:from-emerald-500 hover:to-teal-500 active:scale-95 disabled:opacity-50"
                      >
                        {publishingAllPending ? (
                          <Loader2 size={15} className="animate-spin text-white" />
                        ) : (
                          <CheckCircle2 size={15} className="text-white" />
                        )}
                        <span>Publish All {stats.pending} Review Articles</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Mobile & Tablet Card View (all tabs) */}
                <div className="lg:hidden divide-y divide-slate-800/60">
                  {!loading && articles.length > 0 && (
                    <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/50 text-xs text-slate-400">
                      <button
                        onClick={toggleSelectAll}
                        className="inline-flex items-center gap-2 font-medium text-slate-300 hover:text-teal-400 transition"
                      >
                        {isAllSelected ? (
                          <CheckSquare size={15} className="text-teal-400" />
                        ) : isPartiallySelected ? (
                          <MinusSquare size={15} className="text-teal-400" />
                        ) : (
                          <Square size={15} />
                        )}
                        <span>{isAllSelected ? 'Deselect all' : 'Select all on page'}</span>
                      </button>
                      <span className="text-[11px] tabular-nums text-slate-500">
                        {articles.length} shown
                      </span>
                    </div>
                  )}

                  {loading ? (
                    Array.from({ length: 6 }).map((_, idx) => (
                      <div key={idx} className="p-4 space-y-3 animate-pulse">
                        <div className="space-y-2">
                          <div className="h-4 w-11/12 rounded-md bg-slate-800/80" />
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-16 rounded bg-slate-800/60" />
                            <div className="h-3 w-36 rounded bg-slate-800/50" />
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-2">
                            <div className="h-5 w-16 rounded-md bg-slate-800/70" />
                            <div className="h-5 w-20 rounded-full bg-slate-800/70" />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="h-7 w-20 rounded-md bg-slate-800/70" />
                            <div className="h-7 w-14 rounded-md bg-slate-800/70" />
                          </div>
                        </div>
                      </div>
                    ))
                  ) : articles.length === 0 ? (
                    <div className="py-16 px-4 text-center text-slate-400">
                      <Newspaper size={32} className="mx-auto mb-2 text-slate-600" />
                      <p className="text-sm font-semibold text-slate-300">No articles found</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Try adjusting your search query, status filters, or category.
                      </p>
                    </div>
                  ) : (
                    articles.map((item) => {
                      const isSelected = selectedIds.includes(Number(item.id));
                      const isRowLoading = actionLoading?.startsWith(`${item.id}:`);

                      return (
                        <div
                          key={item.id}
                          className={`p-3.5 sm:p-4 space-y-3 transition-colors ${isSelected ? 'bg-teal-950/20' : 'hover:bg-slate-800/30'}`}
                        >
                          {/* Top Row: Checkbox, Title & Status */}
                          <div className="flex items-start gap-2.5">
                            <button
                              onClick={() => toggleSelectRow(Number(item.id))}
                              className="mt-0.5 shrink-0 text-slate-400 hover:text-teal-400 transition"
                              aria-label="Select article"
                            >
                              {isSelected ? (
                                <CheckSquare size={16} className="text-teal-400" />
                              ) : (
                                <Square size={16} />
                              )}
                            </button>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  onClick={() => setPreviewArticle(item)}
                                  className="text-left text-xs sm:text-sm font-semibold text-slate-100 hover:text-teal-300 transition-colors line-clamp-2"
                                  title={item.title}
                                >
                                  {item.title}
                                </button>
                                <div className="shrink-0">
                                  <StatusBadge status={item.status} />
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                                <ArticleExtractionBadge
                                  status={item.extraction_status}
                                  available={item.content_available}
                                />
                                {!item.source_id && (
                                  <span className="inline-flex items-center gap-1 rounded bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-bold text-teal-300 border border-teal-500/30">
                                    <PenTool size={9} /> Editorial
                                  </span>
                                )}
                                {item.original_url && (
                                  <a
                                    href={item.original_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-slate-400 hover:text-teal-300 transition-colors"
                                    title="Open original article source URL"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <ExternalLink size={12} />
                                  </a>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
                                <span className="font-medium text-teal-400/90 truncate max-w-[160px]">
                                  {item.source_name || 'PolicyDrift Editorial Desk'}
                                </span>
                                <span>•</span>
                                <span className="tabular-nums">{fmtDate(item.created_at)}</span>
                                <span>•</span>
                                <span className="inline-flex items-center rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium capitalize text-slate-300">
                                  {item.category}
                                </span>
                                <span className="inline-flex items-center gap-1 text-slate-300 tabular-nums">
                                  <Eye size={11} className="text-slate-400" />
                                  {fmtNum(item.view_count || item.views)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Bottom Row: Promotions, Priority & Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pl-6 pt-1 border-t border-slate-800/50">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() =>
                                  handlePriorityChange(
                                    item.id,
                                    item.editorial_priority === 'pinned' ? 'normal' : 'pinned'
                                  )
                                }
                                disabled={isRowLoading}
                                title={
                                  item.editorial_priority === 'pinned'
                                    ? 'Pinned to Visual Stories. Click to unpin.'
                                    : 'Pin to Visual Stories (Top Slide in Category)'
                                }
                                className={`rounded p-1 transition ${item.editorial_priority === 'pinned'
                                  ? 'bg-fuchsia-500/25 text-fuchsia-300 border border-fuchsia-500/40'
                                  : 'text-slate-500 hover:text-slate-300'
                                  }`}
                              >
                                <Sparkles size={13} className={item.editorial_priority === 'pinned' ? 'fill-fuchsia-400 text-fuchsia-300' : ''} />
                              </button>

                              <button
                                onClick={() =>
                                  handleSingleAction(
                                    item.id,
                                    item.is_featured ? 'unfeature' : 'feature',
                                    { hours: 24 }
                                  )
                                }
                                disabled={isRowLoading}
                                title={item.is_featured ? 'Click to unfeature' : 'Feature for 24h'}
                                className={`rounded p-1 transition ${item.is_featured
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'text-slate-500 hover:text-slate-300'
                                  }`}
                              >
                                <Star size={13} className={item.is_featured ? 'fill-amber-400 text-amber-400' : ''} />
                              </button>

                              <button
                                onClick={() =>
                                  handleSingleAction(
                                    item.id,
                                    item.is_breaking ? 'unbreaking' : 'breaking',
                                    { hours: 2 }
                                  )
                                }
                                disabled={isRowLoading}
                                title={item.is_breaking ? 'Click to unmark breaking' : 'Mark breaking for 2h'}
                                className={`rounded p-1 transition ${item.is_breaking
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'text-slate-500 hover:text-slate-300'
                                  }`}
                              >
                                <Zap size={13} className={item.is_breaking ? 'fill-rose-400 text-rose-400' : ''} />
                              </button>

                              <DeskCategorySelect
                                value={item.editorial_priority || 'normal'}
                                onChange={(val) =>
                                  handlePriorityChange(
                                    item.id,
                                    val as 'normal' | 'high' | 'pinned'
                                  )
                                }
                                compact
                                className="!w-24"
                                options={[
                                  { value: 'normal', label: 'Normal' },
                                  { value: 'high', label: 'High' },
                                  { value: 'pinned', label: 'Pinned' },
                                ]}
                              />
                            </div>

                            <div className="flex items-center gap-1">
                              <Link
                                href={`/create?edit=${item.id}`}
                                title="Edit Story Narrative, Markdown & Media"
                                className="rounded p-1.5 text-cyan-400 hover:bg-cyan-950/50 hover:text-cyan-300 transition"
                              >
                                <Edit3 size={13} />
                              </Link>

                              {item.status === 'published' ? (
                                <button
                                  onClick={() => handleSingleAction(item.id, 'unpublish')}
                                  disabled={isRowLoading}
                                  title="Unpublish to Draft"
                                  className="rounded border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] font-semibold text-slate-300 transition hover:bg-slate-700"
                                >
                                  Draft
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleSingleAction(item.id, 'publish')}
                                  disabled={isRowLoading}
                                  title="Publish article live"
                                  className="rounded border border-emerald-500/30 bg-emerald-950/30 px-2 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-900/50"
                                >
                                  Publish
                                </button>
                              )}

                              <button
                                onClick={() => setSocialModalArticle(item)}
                                title="Create Branded Social Media Post"
                                className="rounded p-1.5 text-teal-400 hover:bg-teal-950/50 hover:text-teal-300 transition"
                              >
                                <Share2 size={13} />
                              </button>

                              <button
                                onClick={() => setPushModalArticle(item)}
                                title="Broadcast Web Push Alert to Subscribers"
                                className="rounded p-1.5 text-amber-400 hover:bg-amber-950/50 hover:text-amber-300 transition"
                              >
                                <Bell size={13} />
                              </button>

                              <button
                                onClick={() => setPreviewArticle(item)}
                                title="Preview article"
                                className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
                              >
                                <Eye size={13} />
                              </button>

                              <button
                                onClick={() => handleDeleteArticle(item.id, item.status)}
                                disabled={isRowLoading}
                                title={item.status === 'archived' ? 'Permanently delete article' : 'Archive article'}
                                className={`rounded p-1.5 transition ${item.status === 'archived'
                                  ? 'text-rose-400 hover:bg-rose-950/60 hover:text-rose-300'
                                  : 'text-slate-500 hover:bg-rose-950/40 hover:text-rose-400'
                                  }`}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Stable Desktop Table Container */}
                <div className="hidden lg:block relative overflow-x-auto">
                  <table className="w-full min-w-[1020px] table-fixed border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800/80 bg-slate-900/60 font-bold uppercase tracking-wider text-slate-400">
                        {/* Checkbox Column */}
                        <th className="w-12 px-4 py-3.5 text-center">
                          <button
                            onClick={toggleSelectAll}
                            title={isAllSelected ? 'Deselect all' : 'Select all on this page'}
                            className="inline-flex items-center justify-center text-slate-400 hover:text-teal-400 transition"
                          >
                            {isAllSelected ? (
                              <CheckSquare size={16} className="text-teal-400" />
                            ) : isPartiallySelected ? (
                              <MinusSquare size={16} className="text-teal-400" />
                            ) : (
                              <Square size={16} />
                            )}
                          </button>
                        </th>
                        <th className="w-80 px-4 py-3.5">Article Details</th>
                        <th className="w-28 px-3 py-3.5">Category</th>
                        <th className="w-24 px-3 py-3.5">Status</th>
                        <th className="w-28 px-3 py-3.5">Engagement</th>
                        <th className="w-28 px-3 py-3.5">Promotions</th>
                        <th className="w-24 px-3 py-3.5">Priority</th>
                        <th className="w-36 px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {loading ? (
                        // Content-accurate Skeleton Rows (zero layout shift)
                        Array.from({ length: 10 }).map((_, idx) => (
                          <tr key={idx} className="h-[68px] animate-pulse bg-slate-900/15">
                            <td className="px-4 py-3 text-center">
                              <div className="mx-auto h-4 w-4 rounded-sm bg-slate-800/80" />
                            </td>
                            <td className="px-4 py-3">
                              <div className="space-y-2">
                                <div className={`h-3.5 rounded-md bg-slate-800/85 ${idx % 3 === 0 ? 'w-4/5' : idx % 3 === 1 ? 'w-11/12' : 'w-2/3'}`} />
                                <div className="flex items-center gap-2">
                                  <div className="h-4 w-16 rounded bg-slate-800/60" />
                                  <div className="h-3 w-40 rounded bg-slate-800/45" />
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <div className="h-5 w-16 rounded-md bg-slate-800/75" />
                            </td>
                            <td className="px-3 py-3">
                              <div className="h-5 w-20 rounded-full bg-slate-800/75" />
                            </td>
                            <td className="px-3 py-3">
                              <div className="h-4 w-10 rounded bg-slate-800/65" />
                            </td>
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-1.5">
                                <div className="h-5 w-5 rounded bg-slate-800/60" />
                                <div className="h-5 w-5 rounded bg-slate-800/60" />
                                <div className="h-5 w-5 rounded bg-slate-800/60" />
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <div className="h-8 w-24 rounded-md bg-slate-800/75" />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1">
                                <div className="h-7 w-7 rounded-md bg-slate-800/65" />
                                <div className="h-7 w-12 rounded-md bg-slate-800/75" />
                                <div className="h-7 w-7 rounded-md bg-slate-800/65" />
                                <div className="h-7 w-7 rounded-md bg-slate-800/65" />
                                <div className="h-7 w-7 rounded-md bg-slate-800/65" />
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : articles.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-20 text-center text-slate-400">
                            <Newspaper size={36} className="mx-auto mb-2 text-slate-600" />
                            <p className="text-sm font-semibold text-slate-300">No articles found</p>
                            <p className="mt-1 text-xs text-slate-500">
                              Try adjusting your search query, status filters, or category.
                            </p>
                          </td>
                        </tr>
                      ) : (
                        articles.map((item) => {
                          const isSelected = selectedIds.includes(Number(item.id));
                          const isRowLoading = actionLoading?.startsWith(`${item.id}:`);

                          return (
                            <tr
                              key={item.id}
                              className={`group transition-colors ${isSelected ? 'bg-teal-950/20' : 'hover:bg-slate-800/40'
                                }`}
                            >
                              {/* Checkbox */}
                              <td className="px-4 py-3.5 text-center">
                                <button
                                  onClick={() => toggleSelectRow(Number(item.id))}
                                  className="inline-flex items-center justify-center text-slate-400 hover:text-teal-400 transition"
                                >
                                  {isSelected ? (
                                    <CheckSquare size={16} className="text-teal-400" />
                                  ) : (
                                    <Square size={16} />
                                  )}
                                </button>
                              </td>

                              {/* Article Title & Source */}
                              <td className="px-4 py-3.5">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <button
                                      onClick={() => setPreviewArticle(item)}
                                      className="text-left font-semibold text-slate-100 hover:text-teal-300 transition-colors line-clamp-1"
                                      title={item.title}
                                    >
                                      {item.title}
                                    </button>
                                    <ArticleExtractionBadge
                                      status={item.extraction_status}
                                      available={item.content_available}
                                    />
                                    {item.original_url && (
                                      <a
                                        href={item.original_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-slate-400 hover:text-teal-300 transition-colors shrink-0"
                                        title="Open original article source URL"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <ExternalLink size={12} />
                                      </a>
                                    )}
                                    {!item.source_id && (
                                      <span className="inline-flex items-center gap-1 rounded bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-bold text-teal-300 border border-teal-500/30 shrink-0">
                                        <PenTool size={9} /> Editorial
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-[11px] text-slate-400 flex-wrap">
                                    {item.source_name ? (
                                      <span className="font-medium text-teal-400/90 truncate max-w-[120px]">
                                        {item.source_name}
                                      </span>
                                    ) : (
                                      <span className="font-medium text-teal-300 truncate max-w-[140px]">
                                        PolicyDrift Editorial Desk
                                      </span>
                                    )}
                                    <span>•</span>
                                    <span className="tabular-nums">{fmtDate(item.created_at)}</span>
                                  </div>
                                </div>
                              </td>

                              {/* Category */}
                              <td className="px-3 py-3.5 whitespace-nowrap">
                                <span className="inline-flex items-center rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-300">
                                  {item.category}
                                </span>
                              </td>

                              {/* Status */}
                              <td className="px-3 py-3.5 whitespace-nowrap">
                                <StatusBadge status={item.status} />
                              </td>

                              {/* Engagement */}
                              <td className="px-3 py-3.5 whitespace-nowrap text-slate-300 tabular-nums">
                                <div className="flex items-center gap-1.5">
                                  <Eye size={12} className="text-slate-400" />
                                  <span>{fmtNum(item.view_count || item.views)}</span>
                                </div>
                              </td>

                              {/* Featured, Breaking & Story Pills */}
                              <td className="px-3 py-3.5 whitespace-nowrap">
                                <div className="flex items-center gap-1">
                                  {/* Visual Story Pin Toggle */}
                                  <button
                                    onClick={() =>
                                      handlePriorityChange(
                                        item.id,
                                        item.editorial_priority === 'pinned' ? 'normal' : 'pinned'
                                      )
                                    }
                                    disabled={isRowLoading}
                                    title={
                                      item.editorial_priority === 'pinned'
                                        ? 'Pinned to Visual Stories. Click to unpin.'
                                        : 'Pin to Visual Stories (Top Slide in Category)'
                                    }
                                    className={`rounded p-1 transition ${item.editorial_priority === 'pinned'
                                        ? 'bg-fuchsia-500/25 text-fuchsia-300 border border-fuchsia-500/40 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-300'
                                      }`}
                                  >
                                    <Sparkles size={13} className={item.editorial_priority === 'pinned' ? 'fill-fuchsia-400 text-fuchsia-300 animate-pulse' : ''} />
                                  </button>

                                  {/* Featured Toggle */}
                                  <button
                                    onClick={() =>
                                      handleSingleAction(
                                        item.id,
                                        item.is_featured ? 'unfeature' : 'feature',
                                        { hours: 24 }
                                      )
                                    }
                                    disabled={isRowLoading}
                                    title={item.is_featured ? 'Click to unfeature' : 'Feature for 24h'}
                                    className={`rounded p-1 transition ${item.is_featured
                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                        : 'text-slate-600 hover:text-slate-300'
                                      }`}
                                  >
                                    <Star size={13} className={item.is_featured ? 'fill-amber-400 text-amber-400' : ''} />
                                  </button>

                                  {/* Breaking Toggle */}
                                  <button
                                    onClick={() =>
                                      handleSingleAction(
                                        item.id,
                                        item.is_breaking ? 'unbreaking' : 'breaking',
                                        { hours: 2 }
                                      )
                                    }
                                    disabled={isRowLoading}
                                    title={item.is_breaking ? 'Click to unmark breaking' : 'Mark breaking for 2h'}
                                    className={`rounded p-1 transition ${item.is_breaking
                                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                        : 'text-slate-600 hover:text-slate-300'
                                      }`}
                                  >
                                    <Zap size={13} className={item.is_breaking ? 'fill-rose-400 text-rose-400' : ''} />
                                  </button>
                                </div>
                              </td>

                              {/* Priority */}
                              <td className="px-3 py-3.5 whitespace-nowrap">
                                <DeskCategorySelect
                                  value={item.editorial_priority || 'normal'}
                                  onChange={(val) =>
                                    handlePriorityChange(
                                      item.id,
                                      val as 'normal' | 'high' | 'pinned'
                                    )
                                  }
                                  compact
                                  className="!w-24"
                                  options={[
                                    { value: 'normal', label: 'Normal' },
                                    { value: 'high', label: 'High' },
                                    { value: 'pinned', label: 'Pinned' },
                                  ]}
                                />
                              </td>

                              {/* Action Buttons (shadcn/Radix uniform icon ghost buttons) */}
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-1">
                                  {/* Edit Article in Studio */}
                                  <Link
                                    href={`/create?edit=${item.id}`}
                                    title="Edit Story Narrative, Markdown & Media"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-cyan-400 transition-colors hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                                  >
                                    <Edit3 size={13} />
                                  </Link>

                                  {/* Publish / Unpublish Toggle */}
                                  {item.status === 'published' ? (
                                    <button
                                      onClick={() => handleSingleAction(item.id, 'unpublish')}
                                      disabled={isRowLoading}
                                      title="Unpublish to Draft"
                                      className="inline-flex h-7 items-center justify-center rounded-md border border-slate-700/80 bg-slate-900/70 px-2.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50"
                                    >
                                      Draft
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => handleSingleAction(item.id, 'publish')}
                                      disabled={isRowLoading}
                                      title="Publish article live"
                                      className="inline-flex h-7 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-50"
                                    >
                                      Publish
                                    </button>
                                  )}

                                  {/* Create Social Post */}
                                  <button
                                    onClick={() => setSocialModalArticle(item)}
                                    title="Create Branded Social Media Post"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-teal-400 transition-colors hover:border-teal-500/30 hover:bg-teal-500/10 hover:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                  >
                                    <Share2 size={13} />
                                  </button>

                                  {/* Send Web Push Notification */}
                                  <button
                                    onClick={() => setPushModalArticle(item)}
                                    title="Broadcast Web Push Alert to Subscribers"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-amber-400 transition-colors hover:border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                  >
                                    <Bell size={13} />
                                  </button>

                                  {/* View Details Modal */}
                                  <button
                                    onClick={() => setPreviewArticle(item)}
                                    title="Preview article"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-slate-400 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                                  >
                                    <Eye size={13} />
                                  </button>

                                  {/* Archive / Delete */}
                                  <button
                                    onClick={() => handleDeleteArticle(item.id, item.status)}
                                    disabled={isRowLoading}
                                    title={item.status === 'archived' ? 'Permanently delete article' : 'Archive article'}
                                    className={`rounded p-1 transition ${
                                      item.status === 'archived'
                                        ? 'text-rose-400 hover:bg-rose-950/60 hover:text-rose-300'
                                        : 'text-slate-500 hover:bg-rose-950/40 hover:text-rose-400'
                                    }`}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Toolbar */}
                <div className="mt-auto flex flex-col gap-3 border-t border-slate-800/80 p-4 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span>
                      Showing <strong className="text-white">{articles.length ? (page - 1) * limit + 1 : 0}</strong> to{' '}
                      <strong className="text-white">{Math.min(page * limit, total)}</strong> of{' '}
                      <strong className="text-white">{fmtNum(total)}</strong> articles
                    </span>
                    {selectedIds.length > 0 && (
                      <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[11px] font-bold text-teal-300 border border-teal-500/30">
                        {selectedIds.length} Selected
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1 || loading}
                      className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
                    >
                      <ChevronLeft size={14} />
                      Previous
                    </button>
                    <span className="px-2 font-medium text-slate-300">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages || loading}
                      className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {/* ─── Floating Bulk Actions Command Bar (Full-Size Enterprise Dock with Scrolling) ─── */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 inset-x-0 md:left-64 z-40 flex justify-center px-4 pointer-events-none animate-in fade-in slide-in-from-bottom-3">
          <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 overflow-visible rounded-2xl border border-slate-700/90 bg-[#090d16]/95 px-4 py-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.9)] backdrop-blur-2xl ring-1 ring-slate-600/40">
            {/* Selected Count Pill */}
            <div className="flex items-center gap-2 pr-3 border-r border-slate-800 shrink-0">
              <span className="flex h-6 min-w-[24px] px-1.5 items-center justify-center rounded-full bg-teal-500 text-xs font-black text-slate-950 shadow-sm">
                {selectedIds.length}
              </span>
              <span className="text-xs font-bold text-white tracking-wide whitespace-nowrap">Selected</span>
            </div>

            {/* Action Buttons Group */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Bulk Publish */}
              <button
                onClick={() => executeBulkAction('publish')}
                disabled={bulkExecuting}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-md shadow-emerald-950/40 transition hover:bg-emerald-500 active:scale-95 disabled:opacity-50 whitespace-nowrap"
              >
                {bulkExecuting ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
                <span>Publish All</span>
              </button>

              {/* Bulk Move to Drafts */}
              <button
                onClick={() => executeBulkAction('unpublish')}
                disabled={bulkExecuting}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/90 px-3 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white active:scale-95 disabled:opacity-50 whitespace-nowrap"
              >
                <span>Drafts</span>
              </button>

              <div className="h-4 w-px bg-slate-800 mx-0.5" />

              {/* Feature 24h */}
              <button
                onClick={() => executeBulkAction('feature', { hours: 24 })}
                disabled={bulkExecuting}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20 active:scale-95 disabled:opacity-50 whitespace-nowrap"
              >
                <Star size={13} className="fill-amber-400/30 text-amber-400" />
                <span>Feature (24h)</span>
              </button>

              {/* Breaking 2h */}
              <button
                onClick={() => executeBulkAction('breaking', { hours: 2 })}
                disabled={bulkExecuting}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 active:scale-95 disabled:opacity-50 whitespace-nowrap"
              >
                <Zap size={13} className="fill-rose-400/30 text-rose-400" />
                <span>Breaking (2h)</span>
              </button>

              {/* Pin to Visual Stories */}
              <button
                onClick={() => executeBulkAction('priority', { priority: 'pinned' })}
                disabled={bulkExecuting}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 text-xs font-semibold text-fuchsia-300 transition hover:bg-fuchsia-500/20 active:scale-95 disabled:opacity-50 whitespace-nowrap"
              >
                <Layers size={13} className="text-fuchsia-400" />
                <span>Pin to Stories</span>
              </button>

              <div className="h-4 w-px bg-slate-800 mx-0.5" />

              {/* Priority Select (Custom Radix/shadcn-style, opens upward) */}
              <DeskCategorySelect
                value=""
                placeholder="Set Priority..."
                placement="top"
                compact
                className="!w-36"
                onChange={(val) => {
                  if (val) executeBulkAction('priority', { priority: val });
                }}
                options={[
                  { value: 'normal', label: 'Priority: Normal' },
                  { value: 'high', label: 'Priority: High' },
                  { value: 'pinned', label: 'Priority: Pinned' },
                ]}
              />

              {/* Category Select (Custom Radix/shadcn-style, opens upward) */}
              <DeskCategorySelect
                value=""
                placeholder="Move Category..."
                placement="top"
                compact
                className="!w-40"
                onChange={(val) => {
                  if (val) executeBulkAction('category', { category: val });
                }}
                options={CATEGORIES.filter((c) => c !== 'all').map((c) => ({
                  value: c,
                  label: c.charAt(0).toUpperCase() + c.slice(1),
                }))}
              />

              <div className="h-4 w-px bg-slate-800 mx-0.5" />

              {statusFilter === 'archived' ? (
                <>
                  {/* Restore to Drafts Button */}
                  <button
                    onClick={() => {
                      setConfirmDialog({
                        isOpen: true,
                        title: 'Restore Selected Articles',
                        message: `Restore ${selectedIds.length} selected articles back to Draft status?`,
                        confirmText: `Restore ${selectedIds.length} Articles`,
                        cancelText: 'Cancel',
                        intent: 'primary',
                        onConfirm: async () => {
                          setConfirmDialog(null);
                          executeBulkAction('unpublish');
                        },
                      });
                    }}
                    disabled={bulkExecuting}
                    title="Restore selected articles to drafts"
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-teal-500/30 bg-teal-500/10 px-3 text-xs font-semibold text-teal-300 transition hover:bg-teal-500/20 active:scale-95 disabled:opacity-50 whitespace-nowrap"
                  >
                    <RotateCcw size={13} />
                    <span className="hidden sm:inline">Restore to Drafts</span>
                  </button>

                  {/* Permanently Delete Button */}
                  <button
                    onClick={() => {
                      setConfirmDialog({
                        isOpen: true,
                        title: 'Permanently Delete Selected Articles',
                        message: `Are you sure you want to permanently delete ${selectedIds.length} selected articles from the database? This action CANNOT be undone.`,
                        confirmText: `Delete ${selectedIds.length} Permanently`,
                        cancelText: 'Cancel',
                        intent: 'danger',
                        onConfirm: async () => {
                          setConfirmDialog(null);
                          executeBulkAction('delete');
                        },
                      });
                    }}
                    disabled={bulkExecuting}
                    title="Permanently delete selected articles"
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-600/20 px-3 text-xs font-bold text-rose-300 transition hover:bg-rose-600/30 active:scale-95 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Trash2 size={13} />
                    <span>Delete Permanently</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Archive Button */}
                  <button
                    onClick={() => {
                      setConfirmDialog({
                        isOpen: true,
                        title: 'Archive Selected Articles',
                        message: `Are you sure you want to archive ${selectedIds.length} selected articles? They will be removed from the active live feed.`,
                        confirmText: `Archive ${selectedIds.length} Articles`,
                        cancelText: 'Cancel',
                        intent: 'danger',
                        onConfirm: async () => {
                          setConfirmDialog(null);
                          executeBulkAction('archive');
                        },
                      });
                    }}
                    disabled={bulkExecuting}
                    title="Archive selected articles"
                    className="flex h-9 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-rose-300 transition hover:bg-rose-500/20 active:scale-95 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Archive size={14} />
                  </button>

                  {/* Direct Permanent Delete Button */}
                  <button
                    onClick={() => {
                      setConfirmDialog({
                        isOpen: true,
                        title: 'Permanently Delete Selected Articles',
                        message: `Are you sure you want to permanently delete ${selectedIds.length} selected articles from the database? This action CANNOT be undone.`,
                        confirmText: `Delete ${selectedIds.length} Permanently`,
                        cancelText: 'Cancel',
                        intent: 'danger',
                        onConfirm: async () => {
                          setConfirmDialog(null);
                          executeBulkAction('delete');
                        },
                      });
                    }}
                    disabled={bulkExecuting}
                    title="Permanently delete selected articles"
                    className="flex h-9 items-center justify-center rounded-lg border border-rose-600/50 bg-rose-950/40 px-3 text-rose-400 transition hover:bg-rose-900/60 active:scale-95 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              )}

              {/* Clear Selection */}
              <button
                onClick={clearSelection}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition shrink-0"
                title="Clear selection"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Zero-Layout-Shift Floating Toaster ──────────────────────────────── */}
      {feedback && (
        <div className="fixed bottom-6 right-6 z-50 pointer-events-none">
          <div
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border p-4 text-xs font-semibold shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-3 ${feedback.type === 'success'
                ? 'border-emerald-500/40 bg-slate-900/95 text-emerald-300'
                : 'border-rose-500/40 bg-slate-900/95 text-rose-300'
              }`}
          >
            <div className="flex items-center gap-2.5">
              {feedback.type === 'success' ? (
                <CheckCircle2 size={17} className="text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle size={17} className="text-rose-400 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ─── Article Preview Modal ──────────────────────────────────────────── */}
      {previewArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-800 bg-[#0c1220] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 p-5">
              <div className="flex items-center gap-2">
                <StatusBadge status={previewArticle.status} />
                <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-semibold capitalize text-slate-300">
                  {previewArticle.category}
                </span>
                {previewArticle.is_featured ? (
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-300 border border-amber-500/30">
                    Featured
                  </span>
                ) : null}
                {previewArticle.is_breaking ? (
                  <span className="rounded bg-rose-500/20 px-2 py-0.5 text-xs font-bold text-rose-300 border border-rose-500/30">
                    Breaking
                  </span>
                ) : null}
              </div>
              <button onClick={() => setPreviewArticle(null)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              <h2 className="text-lg font-bold text-white leading-snug">{previewArticle.title}</h2>

              {previewArticle.image_url && (
                <div className="relative h-48 w-full overflow-hidden rounded-xl bg-slate-900 border border-slate-800">
                  <img
                    src={previewArticle.image_url}
                    alt={previewArticle.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {previewArticle.excerpt && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Summary Excerpt
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">{previewArticle.excerpt}</p>
                </div>
              )}

              {previewArticle.key_takeaways && (
                <div className="rounded-xl border border-teal-900/30 bg-teal-950/20 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-400 mb-2">
                    Key Takeaways
                  </p>
                  <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed whitespace-pre-line">
                    {previewArticle.key_takeaways}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
                <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-2.5">
                  <p className="text-[11px] text-slate-400">Total Views</p>
                  <p className="text-sm font-bold text-white mt-0.5">
                    {fmtNum(previewArticle.view_count || previewArticle.views)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-2.5">
                  <p className="text-[11px] text-slate-400">Editorial Priority</p>
                  <p className="text-sm font-bold text-teal-300 mt-0.5 capitalize">
                    {previewArticle.editorial_priority || 'normal'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-2.5">
                  <p className="text-[11px] text-slate-400">Published At</p>
                  <p className="text-xs font-semibold text-slate-200 mt-0.5">
                    {fmtDate(previewArticle.published_at)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-2.5">
                  <p className="text-[11px] text-slate-400">Ingested At</p>
                  <p className="text-xs font-semibold text-slate-200 mt-0.5">
                    {fmtDate(previewArticle.created_at)}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="border-t border-slate-800 bg-[#080c16] p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {previewArticle.status === 'published' ? (
                  <button
                    onClick={() => {
                      handleSingleAction(previewArticle.id, 'unpublish');
                      setPreviewArticle({ ...previewArticle, status: 'draft' });
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Move to Draft
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleSingleAction(previewArticle.id, 'publish');
                      setPreviewArticle({ ...previewArticle, status: 'published' });
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 size={14} />
                    Publish Live
                  </button>
                )}

                <button
                  onClick={() =>
                    handleSingleAction(
                      previewArticle.id,
                      previewArticle.is_featured ? 'unfeature' : 'feature',
                      { hours: 24 }
                    )
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-950/60"
                >
                  <Star size={14} />
                  {previewArticle.is_featured ? 'Unmark Featured' : 'Feature (24h)'}
                </button>

                <button
                  onClick={() =>
                    handleSingleAction(
                      previewArticle.id,
                      previewArticle.is_breaking ? 'unbreaking' : 'breaking',
                      { hours: 2 }
                    )
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-950/60"
                >
                  <Zap size={14} />
                  {previewArticle.is_breaking ? 'Unmark Breaking' : 'Mark Breaking'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/create?edit=${previewArticle.id}`}
                  className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/60 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-900/60 hover:text-white transition"
                >
                  <Edit3 size={14} className="text-cyan-400" />
                  <span>Edit Story</span>
                </Link>

                <button
                  onClick={() => {
                    const art = previewArticle;
                    setPreviewArticle(null);
                    setSocialModalArticle(art);
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-gradient-to-r from-teal-950/60 to-emerald-950/60 px-3 py-2 text-xs font-bold text-teal-200 hover:bg-teal-900/60 hover:text-white transition"
                >
                  <Share2 size={14} className="text-teal-400" />
                  <span>Social Studio</span>
                </button>

                <button
                  onClick={() => handleDeleteArticle(previewArticle.id, previewArticle.status)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    previewArticle.status === 'archived'
                      ? 'border-rose-500/60 bg-rose-950/40 text-rose-300 hover:bg-rose-900/60'
                      : 'border-rose-500/30 text-rose-400 hover:bg-rose-950/30'
                  }`}
                >
                  {previewArticle.status === 'archived' ? 'Delete Permanently' : 'Archive'}
                </button>
                <button
                  onClick={() => setPreviewArticle(null)}
                  className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Social Media Studio Publishing Modal */}
      <SocialPublishModal
        isOpen={Boolean(socialModalArticle)}
        article={socialModalArticle ? {
          id: socialModalArticle.id,
          title: socialModalArticle.title,
          slug: socialModalArticle.slug,
          excerpt: socialModalArticle.excerpt,
          body: socialModalArticle.body,
          key_takeaways: socialModalArticle.key_takeaways,
          category: socialModalArticle.category,
          image_url: socialModalArticle.image_url,
        } : null}
        onClose={() => setSocialModalArticle(null)}
        onPostSuccess={(msg) => showFeedback('success', msg)}
      />

      {/* Push Notification Broadcast Modal */}
      <PushBroadcastModal
        isOpen={Boolean(pushModalArticle)}
        article={pushModalArticle ? {
          id: pushModalArticle.id,
          title: pushModalArticle.title,
          slug: pushModalArticle.slug,
          excerpt: pushModalArticle.excerpt,
          image_url: pushModalArticle.image_url,
          category: pushModalArticle.category,
        } : null}
        onClose={() => setPushModalArticle(null)}
        onSuccess={(res) => showFeedback('success', `Push notification broadcasted to ${res.recipients} subscriber(s)!`)}
      />

      {/* Newsletter Email Broadcast Modal */}
      <NewsletterBroadcastModal
        isOpen={newsletterModalOpen}
        onClose={() => setNewsletterModalOpen(false)}
        onSuccess={(msg) => showFeedback('success', msg)}
      />

      {/* Custom Theme Admin Confirmation Modal */}
      <AdminConfirmModal
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />

      <AdminBottomNav onOpenMenu={() => setMobileNavOpen(true)} />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="flex h-full w-full flex-1 min-w-0 overflow-hidden">
      <Suspense
        fallback={
          <div className="flex h-screen w-full items-center justify-center bg-[#070b14]">
            <Loader2 size={32} className="animate-spin text-teal-500" />
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
