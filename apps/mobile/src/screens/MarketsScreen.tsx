import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { MarketItem, PostItem } from '../types/models';
import { fetchMarkets, fetchPosts } from '../services/api';
import { GLOBAL_COVERAGE_DESKS } from '../constants/desks';
import { DynamicHeader } from '../components/DynamicHeader';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { MasonryNewsGrid } from '../components/MasonryNewsGrid';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface MarketsScreenProps {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks?: (string | number)[];
  onToggleTheme: () => void;
  onToggleBookmark?: (post: PostItem) => void;
  onOpenArticle?: (post: PostItem) => void;
}

const CATEGORY_LIST = GLOBAL_COVERAGE_DESKS.map((d) => d.key);

const TREEMAP_ROWS: { height: number; items: { idx: number; flex: number; bg: string }[] }[] = [
  { height: 122, items: [{ idx: 0, flex: 1.45, bg: '#7F1D1D' }, { idx: 1, flex: 1, bg: '#1E3A8A' }] },
  { height: 110, items: [{ idx: 2, flex: 1, bg: '#78350F' }, { idx: 3, flex: 1.45, bg: '#14532D' }] },
  { height: 104, items: [{ idx: 4, flex: 1, bg: '#0F766E' }, { idx: 5, flex: 1.2, bg: '#064E3B' }, { idx: 6, flex: 1, bg: '#4C1D95' }] },
  { height: 118, items: [{ idx: 7, flex: 1.55, bg: '#115E59' }, { idx: 8, flex: 1, bg: '#312E81' }] },
  { height: 100, items: [{ idx: 9, flex: 1, bg: '#713F12' }, { idx: 10, flex: 1, bg: '#831843' }] },
  { height: 106, items: [{ idx: 11, flex: 1.1, bg: '#164E63' }, { idx: 12, flex: 1.1, bg: '#14532D' }, { idx: 13, flex: 1, bg: '#334155' }] },
  { height: 108, items: [{ idx: 14, flex: 1, bg: '#581C87' }, { idx: 15, flex: 1.3, bg: '#9A3412' }] },
];

export function MarketsScreen({
  theme,
  baseUrl,
  bookmarks = [],
  onToggleTheme,
  onToggleBookmark,
  onOpenArticle,
}: MarketsScreenProps) {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [markets, setMarkets] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const tickerX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (markets.length === 0) return;
    tickerX.setValue(0);
    const loop = Animated.loop(
      Animated.timing(tickerX, {
        toValue: -1,
        duration: Math.max(14000, markets.slice(0, 12).length * 2200),
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [markets, tickerX]);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!selectedCat) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setPage(1);
      setHasMore(true);
      try {
        const [items, marketQuotes] = await Promise.all([
          fetchPosts(baseUrl, {
            category: selectedCat === 'All' ? undefined : selectedCat,
            limit: 20,
            page: 1,
          }),
          selectedCat === 'All' || selectedCat === 'Stocks & Markets'
            ? fetchMarkets(baseUrl)
            : Promise.resolve([]),
        ]);
        setPosts(items);
        setHasMore(items.length >= 20);
        if (marketQuotes.length > 0) setMarkets(marketQuotes);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [baseUrl, selectedCat]
  );

  const loadMore = useCallback(async () => {
    if (!selectedCat || loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const more = await fetchPosts(baseUrl, {
        category: selectedCat === 'All' ? undefined : selectedCat,
        limit: 20,
        page: nextPage,
      });
      if (more.length === 0) {
        setHasMore(false);
      } else {
        setPosts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...more.filter((p) => !seen.has(p.id))];
        });
        setPage(nextPage);
        setHasMore(more.length >= 20);
      }
    } catch {
      // ignore
    } finally {
      setLoadingMore(false);
    }
  }, [baseUrl, hasMore, loading, loadingMore, page, selectedCat]);

  useEffect(() => {
    if (selectedCat) {
      load();
    }
  }, [load, selectedCat]);

  if (!selectedCat) {
    return (
      <View style={styles.container}>
        <DynamicHeader
          theme={theme}
          title="Categories"
          subtitle="16 Global Coverage Desks"
          icon="apps-outline"
          rightBadge="DESKS"
          onToggleTheme={onToggleTheme}
        />
        <ScrollView contentContainerStyle={styles.deskGrid}>
          {TREEMAP_ROWS.map((row, rIdx) => (
            <View key={`row-${rIdx}`} style={[styles.deskRow, { height: row.height }]}>
              {row.items.map((tile) => {
                const desk = GLOBAL_COVERAGE_DESKS[tile.idx];
                if (!desk) return null;
                return (
                  <TouchableOpacity
                    key={desk.slug}
                    activeOpacity={0.85}
                    onPress={() => setSelectedCat(desk.key)}
                    style={[
                      styles.deskCard,
                      {
                        flex: tile.flex,
                        backgroundColor: tile.bg,
                        borderColor: 'rgba(255,255,255,0.16)',
                      },
                    ]}
                  >
                    <View style={styles.deskIconWrap}>
                      <Ionicons name={desk.icon} size={22} color="#FFFFFF" />
                    </View>
                    <Text style={styles.deskLabel} numberOfLines={2}>
                      {desk.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  const activeDesk = GLOBAL_COVERAGE_DESKS.find((d) => d.key === selectedCat);

  return (
    <View style={styles.container}>
      <DynamicHeader
        theme={theme}
        title={activeDesk?.label || selectedCat}
        subtitle="Browse Desk Coverage"
        icon={activeDesk?.icon || 'apps-outline'}
        rightBadge="LIVE"
        onToggleTheme={onToggleTheme}
      />

      <View style={styles.subBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setSelectedCat(null)}
          style={[
            styles.backPill,
            { backgroundColor: theme.primarySoft, borderColor: theme.primary, borderWidth: 1 },
          ]}
        >
          <Ionicons name="chevron-back" size={14} color={theme.primary} />
          <Text style={[styles.backPillText, { color: theme.primary }]}>All Desks</Text>
        </TouchableOpacity>
        <Text style={[styles.subBarCount, { color: theme.textMuted }]}>
          {posts.length > 0 ? `${posts.length} stories` : 'Live feed'}
        </Text>
      </View>

      {(selectedCat === 'All' || selectedCat === 'Stocks & Markets') && markets.length > 0 && (
        <View style={[styles.tickerWrap, { borderBottomColor: theme.border }]}>
          <View style={styles.tickerBadge}>
            <View style={styles.tickerLiveDot} />
            <Text style={styles.tickerBadgeText}>MARKETS</Text>
          </View>
          <View style={{ flex: 1, overflow: 'hidden' }}>
            <Animated.View
              style={[
                styles.tickerTrack,
                {
                  transform: [
                    {
                      translateX: tickerX.interpolate({
                        inputRange: [-1, 0],
                        outputRange: [-markets.slice(0, 12).length * 165, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              {[...markets.slice(0, 12), ...markets.slice(0, 12)].map((m, idx) => {
                const chg = Number(m.changePercent ?? 0);
                const isUp = chg >= 0;
                return (
                  <View
                    key={`${m.symbol}-${idx}`}
                    style={[
                      styles.tickerPill,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.tickerName, { color: theme.text }]} numberOfLines={1}>
                      {m.name || m.symbol}
                    </Text>
                    {m.price !== undefined && (
                      <Text style={[styles.tickerPrice, { color: theme.textMuted }]}>
                        {typeof m.price === 'number' ? m.price.toLocaleString() : m.price}
                      </Text>
                    )}
                    {m.changePercent !== undefined && (
                      <Text
                        style={[
                          styles.tickerChg,
                          { color: isUp ? '#10B981' : '#EF4444' },
                        ]}
                      >
                        {isUp ? '▲' : '▼'} {Math.abs(chg).toFixed(2)}%
                      </Text>
                    )}
                  </View>
                );
              })}
            </Animated.View>
          </View>
        </View>
      )}

      {loading ? (
        <SkeletonLoader theme={theme} variant="categories" />
      ) : (
        <MasonryNewsGrid
          posts={posts}
          theme={theme}
          baseUrl={baseUrl}
          bookmarks={bookmarks}
          refreshing={refreshing}
          emptyText={`Pull down to refresh from ${baseUrl}`}
          onRefresh={() => load(true)}
          onEndReached={loadMore}
          loadingMore={loadingMore}
          onOpenArticle={(item) => onOpenArticle?.(item)}
          onToggleBookmark={(item) => onToggleBookmark?.(item)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chipsRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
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
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  tickerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingLeft: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tickerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0F766E',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 10,
  },
  tickerLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34D399',
  },
  tickerBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  tickerTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tickerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tickerName: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  tickerPrice: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  tickerChg: {
    fontSize: 11,
    fontWeight: '800',
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
  deskGrid: {
    padding: 10,
    paddingBottom: 110,
    gap: 6,
  },
  deskRow: {
    flexDirection: 'row',
    gap: 6,
  },
  deskCard: {
    height: '100%',
    borderRadius: 10,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deskIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deskLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  subBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 6,
  },
  subBarCount: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  backPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
