import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import {
  fetchGoogleTrendsIndia,
  fetchPopularPosts,
  fetchPosts,
  fetchTrendingIndia,
  fetchTrendingPosts,
  GoogleTrendsIndiaBundle,
} from '../services/api';
import { DynamicHeader } from '../components/DynamicHeader';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { MasonryNewsGrid } from '../components/MasonryNewsGrid';

interface SportsScreenProps {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks: (string | number)[];
  onToggleTheme: () => void;
  onToggleBookmark: (post: PostItem) => void;
  onOpenArticle: (post: PostItem) => void;
}

const TRENDING_TOPICS = [
  'Trending India',
  'Top Trending',
  'Most Popular',
];

export function SportsScreen({
  theme,
  baseUrl,
  bookmarks,
  onToggleTheme,
  onToggleBookmark,
  onOpenArticle,
}: SportsScreenProps) {
  const [topic, setTopic] = useState('Trending India');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [trends, setTrends] = useState<GoogleTrendsIndiaBundle>({ last24h: [], last7d: [], last30d: [] });
  const [trendWindow, setTrendWindow] = useState<'last24h' | 'last7d' | 'last30d'>('last24h');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setPage(1);
      setHasMore(true);
      try {
        let items: PostItem[] = [];
        if (topic === 'Trending India') {
          items = await fetchTrendingIndia(baseUrl, 20);
        } else if (topic === 'Top Trending') {
          items = await fetchTrendingPosts(baseUrl, 20);
        } else if (topic === 'Most Popular') {
          items = await fetchPopularPosts(baseUrl, 20);
        } else {
          items = await fetchPosts(baseUrl, {
            category: topic === 'All' || topic === 'Latest across desks' ? undefined : topic,
            limit: 20,
            page: 1,
          });
        }
        setPosts(items);
        setHasMore(items.length >= 20);
        if (topic === 'Trending India') {
          fetchGoogleTrendsIndia(baseUrl).then(setTrends).catch(() => {});
        }
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [baseUrl, topic]
  );

  useEffect(() => {
    load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const categoryFilter =
        topic === 'Trending India'
          ? 'India'
          : topic === 'All' || topic === 'Latest across desks' || topic === 'Top Trending' || topic === 'Most Popular'
            ? undefined
            : topic;
      const more = await fetchPosts(baseUrl, {
        category: categoryFilter,
        limit: 20,
        page: nextPage,
      });
      if (more.length === 0) {
        setHasMore(false);
      } else {
        setPosts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const unique = more.filter((p) => !seen.has(p.id));
          return [...prev, ...unique];
        });
        setPage(nextPage);
        if (more.length < 20) setHasMore(false);
      }
    } catch {
      // ignore pagination errors
    } finally {
      setLoadingMore(false);
    }
  }, [baseUrl, hasMore, loading, loadingMore, page, topic]);

  return (
    <View style={styles.container}>
      <DynamicHeader
        theme={theme}
        title="Trending Now"
        subtitle="Most Read & Breaking Stories"
        icon="flame-outline"
        rightBadge="HOT"
        onToggleTheme={onToggleTheme}
      />

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {TRENDING_TOPICS.map((item) => {
            const active = item === topic;
            return (
              <TouchableOpacity
                key={item}
                activeOpacity={0.8}
                onPress={() => setTopic(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? '#FF9100' : theme.surface,
                    borderColor: active ? '#FF9100' : theme.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : theme.textMuted }]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {topic === 'Trending India' &&
        (trends.last24h.length > 0 || trends.last7d.length > 0 || trends.last30d.length > 0) && (
          <View style={{ paddingHorizontal: 14, paddingBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: theme.text, fontSize: 13.5, fontWeight: '800' }}>
                What India is searching
              </Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {(
                  [
                    { key: 'last24h', label: `24h (${trends.last24h.length})` },
                    { key: 'last7d', label: `7d (${trends.last7d.length})` },
                    { key: 'last30d', label: `30d (${trends.last30d.length})` },
                  ] as const
                ).map((w) => {
                  const active = trendWindow === w.key;
                  return (
                    <TouchableOpacity
                      key={w.key}
                      onPress={() => setTrendWindow(w.key)}
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 10,
                        backgroundColor: active ? '#FF9100' : theme.surface,
                        borderWidth: 1,
                        borderColor: active ? '#FF9100' : theme.border,
                      }}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '700', color: active ? '#FFFFFF' : theme.textMuted }}>
                        {w.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {trends[trendWindow].map((t, i) => (
                <View
                  key={`${t.title}-${i}`}
                  style={{
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    borderWidth: 1,
                    borderRadius: 12,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Text style={{ color: '#FF9100', fontSize: 11, fontWeight: '900' }}>#{i + 1}</Text>
                  <Text style={{ color: theme.text, fontSize: 12, fontWeight: '700' }}>{t.title}</Text>
                  {t.traffic ? (
                    <Text style={{ color: theme.textSubtle, fontSize: 10.5, fontWeight: '600' }}>{t.traffic}</Text>
                  ) : null}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

      {loading ? (
        <SkeletonLoader theme={theme} variant="trending" />
      ) : (
        <MasonryNewsGrid
          posts={posts}
          theme={theme}
          baseUrl={baseUrl}
          bookmarks={bookmarks}
          refreshing={refreshing}
          emptyText={`No ${topic === 'All' ? 'trending' : topic} stories available right now.`}
          onRefresh={() => load(true)}
          onEndReached={loadMore}
          loadingMore={loadingMore}
          onOpenArticle={onOpenArticle}
          onToggleBookmark={onToggleBookmark}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chipsRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  gridRow: {
    gap: 12,
  },
  gridCell: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
