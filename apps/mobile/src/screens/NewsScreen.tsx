import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import {
  fetchPopularPosts,
  fetchPosts,
  fetchTrendingIndia,
  fetchTrendingPosts,
  formatRelativeTime,
  resolveMediaUrl,
} from '../services/api';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { StackedCardDeck } from '../components/StackedCardDeck';
import { FadeImage } from '../components/FadeImage';
import { NewsCard } from '../components/NewsCard';
import { StoryViewerModal, VisualStoryGroup } from './StoryViewerModal';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

interface NewsScreenProps {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks: (string | number)[];
  selectedDesk?: string;
  onToggleTheme: () => void;
  onToggleBookmark: (post: PostItem) => void;
  onOpenArticle: (post: PostItem) => void;
  onOpenMenu?: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_CARD_W = SCREEN_WIDTH * 0.68;
const CAROUSEL_SPACING = 12;

export function NewsScreen({
  theme,
  baseUrl,
  bookmarks,
  selectedDesk,
  onToggleTheme,
  onToggleBookmark,
  onOpenArticle,
  onOpenMenu,
}: NewsScreenProps) {
  const [category, setCategory] = useState(selectedDesk || 'All');

  useEffect(() => {
    if (selectedDesk) {
      setCategory(selectedDesk);
    }
  }, [selectedDesk]);
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [topTrending, setTopTrending] = useState<PostItem[]>([]);
  const [trendingIndia, setTrendingIndia] = useState<PostItem[]>([]);
  const [mostPopular, setMostPopular] = useState<PostItem[]>([]);
  const [activeStory, setActiveStory] = useState<VisualStoryGroup | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<{ city: string; temp: string; desc: string } | null>(null);

  const scrollX = useRef(new Animated.Value(0)).current;
  const placeholderFade = useRef(new Animated.Value(1)).current;
  const placeholderSlide = useRef(new Animated.Value(0)).current;
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  const SEARCH_PLACEHOLDERS = [
    'Search breaking news...',
    'Search markets & stocks...',
    'Search cricket & football...',
    'Search policy & world...',
  ];

  useEffect(() => {
    const id = setInterval(() => {
      Animated.parallel([
        Animated.timing(placeholderFade, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(placeholderSlide, {
          toValue: -6,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setPlaceholderIdx((i) => (i + 1) % SEARCH_PLACEHOLDERS.length);
        placeholderSlide.setValue(6);
        Animated.parallel([
          Animated.timing(placeholderFade, {
            toValue: 1,
            duration: 240,
            useNativeDriver: true,
          }),
          Animated.timing(placeholderSlide, {
            toValue: 0,
            duration: 240,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 2600);
    return () => clearInterval(id);
  }, [placeholderFade, placeholderSlide]);

  useEffect(() => {
    // Non-blocking fetch for weather to avoid slowing down initial news render
    const t = setTimeout(() => {
      fetch('https://wttr.in/?format=j1')
        .then((r) => r.json())
        .then((d) => {
          const cur = d?.current_condition?.[0];
          const area = d?.nearest_area?.[0]?.areaName?.[0]?.value;
          if (cur) {
            setWeather({
              city: area || 'Local',
              temp: `${cur.temp_C}°C`,
              desc: cur.weatherDesc?.[0]?.value || 'Clear',
            });
          }
        })
        .catch(() => { });
    }, 100);
    return () => clearTimeout(t);
  }, []);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      setPage(1);
      setHasMore(true);
      try {
        const items = await fetchPosts(baseUrl, { category, q: query, limit: 15, page: 1 });
        setPosts(items);
        setHasMore(items.length >= 15);
        setLoading(false);
        setRefreshing(false);

        // Fetch secondary sections in parallel without blocking initial Home render
        Promise.allSettled([
          fetchTrendingPosts(baseUrl, 5),
          fetchTrendingIndia(baseUrl, 5),
          fetchPopularPosts(baseUrl, 5),
        ]).then(([trendRes, indiaRes, popRes]) => {
          if (trendRes.status === 'fulfilled') setTopTrending(trendRes.value);
          if (indiaRes.status === 'fulfilled') setTrendingIndia(indiaRes.value);
          if (popRes.status === 'fulfilled') setMostPopular(popRes.value);
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to reach newsroom API');
        setLoading(false);
        setRefreshing(false);
      }
    },
    [baseUrl, category, query]
  );

  useEffect(() => {
    load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const more = await fetchPosts(baseUrl, { category, q: query, limit: 15, page: nextPage });
      if (more.length === 0) {
        setHasMore(false);
      } else {
        setPosts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const unique = more.filter((p) => !seen.has(p.id));
          return [...prev, ...unique];
        });
        setPage(nextPage);
        if (more.length < 15) setHasMore(false);
      }
    } catch {
      // ignore pagination errors
    } finally {
      setLoadingMore(false);
    }
  }, [baseUrl, category, hasMore, loading, loadingMore, page, query]);

  const heroPost = posts[0];
  const carouselPosts = posts.slice(1, 7);
  const stackedPosts = posts.slice(7);

  const storyGroups: VisualStoryGroup[] = React.useMemo(() => {
    const byCat = new Map<string, PostItem[]>();
    for (const p of posts) {
      if (!p.imageUrl) continue;
      const cat = p.category || 'News';
      const arr = byCat.get(cat) ?? [];
      if (arr.length < 5) arr.push(p);
      byCat.set(cat, arr);
    }
    return Array.from(byCat.entries()).slice(0, 8).map(([cat, slides]) => ({
      id: cat,
      title: cat,
      coverImage: resolveMediaUrl(slides[0]?.imageUrl, baseUrl),
      slides,
    }));
  }, [posts, baseUrl]);

  return (
    <View style={styles.container}>
      {/* Top Greeting & Location Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onOpenMenu}
            style={[
              styles.circleBtn,
              {
                backgroundColor: theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
              },
            ]}
          >
            <Ionicons name="menu-outline" size={22} color={theme.text} />
          </TouchableOpacity>
          <View style={styles.weatherHeaderPill}>
            <Ionicons
              name={theme.isDark ? 'cloudy-night-outline' : 'partly-sunny-outline'}
              size={22}
              color="#FF9100"
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.weatherTemp, { color: theme.text }]} numberOfLines={1}>
                {weather ? `${weather.temp} • ${weather.desc}` : '24°C • Clear Sky'}
              </Text>
              <Text style={[styles.weatherCity, { color: theme.textMuted }]} numberOfLines={1}>
                {weather ? weather.city : 'Local Weather'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onToggleTheme}
            style={[
              styles.circleBtn,
              {
                backgroundColor: theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
              },
            ]}
          >
            <Ionicons
              name={theme.isDark ? 'sunny-outline' : 'moon-outline'}
              size={20}
              color={theme.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={theme.textSubtle} />
          <View style={styles.searchInputWrap}>
            {query.length === 0 && (
              <Animated.Text
                style={[
                  styles.animatedPlaceholder,
                  {
                    color: theme.textSubtle,
                    opacity: placeholderFade,
                    transform: [{ translateY: placeholderSlide }],
                  },
                ]}
                numberOfLines={1}
              >
                {SEARCH_PLACEHOLDERS[placeholderIdx]}
              </Animated.Text>
            )}
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => load()}
              returnKeyType="search"
              style={[styles.searchInput, { color: theme.text }]}
            />
          </View>
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setQuery('');
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={18} color={theme.textSubtle} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <SkeletonLoader theme={theme} variant="home" />
      ) : error ? (
        <View style={styles.center}>
          <Text style={[styles.errorTitle, { color: theme.danger }]}>Connection Issue</Text>
          <Text style={[styles.statusText, { color: theme.textMuted }]}>{error}</Text>
          <TouchableOpacity
            onPress={() => load()}
            style={[styles.retryBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          scrollEventThrottle={16}
          onScroll={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
            if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 320) {
              loadMore();
            }
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={theme.primary}
            />
          }
        >
          {/* Top Swipeable Stacked Card Deck */}
          {posts.length > 0 && (
            <StackedCardDeck
              posts={posts.slice(0, 7)}
              theme={theme}
              baseUrl={baseUrl}
              bookmarks={bookmarks}
              onOpenArticle={onOpenArticle}
              onToggleBookmark={onToggleBookmark}
            />
          )}



          {/* Categories */}

          {/* Stacked Overlapping Cards */}
          {stackedPosts.length > 0 && (
            <>
              {/* 1. Top Trending — Horizontal NewsCard Swiper */}
              {topTrending.length > 0 && (
                <View style={{ marginTop: 22 }}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Top Trending</Text>
                    <View style={styles.sectionAction}>
                      <Text style={[styles.seeAll, { color: theme.primary }]}>Swipe</Text>
                      <Ionicons name="arrow-forward-circle-outline" size={16} color={theme.primary} />
                    </View>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    snapToInterval={252}
                    decelerationRate="fast"
                    contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
                  >
                    {topTrending.map((item) => (
                      <View key={`top-trend-${item.id}`} style={{ width: 240 }}>
                        <NewsCard
                          post={item}
                          baseUrl={baseUrl}
                          theme={theme}
                          bookmarked={bookmarks.includes(item.id)}
                          onToggleBookmark={() => onToggleBookmark(item)}
                          onPress={() => onOpenArticle(item)}
                        />
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* 2. Trending in India — 2-Column Editorial Grid */}
              {trendingIndia.length > 0 && (
                <View style={{ marginTop: 24 }}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Trending in India</Text>
                    <View style={styles.sectionAction}>
                      <Ionicons name="flag-outline" size={14} color="#FF9100" />
                      <Text style={[styles.seeAll, { color: '#FF9100' }]}>INDIA</Text>
                    </View>
                  </View>
                  <View style={{ paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                    {trendingIndia.slice(0, 4).map((item) => (
                      <View key={`india-${item.id}`} style={{ width: (SCREEN_WIDTH - 44) / 2 }}>
                        <NewsCard
                          post={item}
                          baseUrl={baseUrl}
                          theme={theme}
                          bookmarked={bookmarks.includes(item.id)}
                          onToggleBookmark={() => onToggleBookmark(item)}
                          onPress={() => onOpenArticle(item)}
                        />
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* 3. Most Popular — Featured #1 Spotlight + Ranked Editorial Cards */}
              {mostPopular.length > 0 && (
                <View style={{ marginTop: 24 }}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Most Popular</Text>
                    <View style={styles.sectionAction}>
                      <Ionicons name="flame" size={14} color="#FF9100" />
                      <Text style={[styles.seeAll, { color: '#FF9100' }]}>TOP READS</Text>
                    </View>
                  </View>
                  <View style={{ paddingHorizontal: 16, gap: 12 }}>
                    {mostPopular.map((item, idx) => {
                      const thumb = resolveMediaUrl(item.imageUrl, baseUrl);
                      const isSaved = bookmarks.includes(item.id);
                      if (idx === 0) {
                        return (
                          <TouchableOpacity
                            key={`pop-${item.id}`}
                            activeOpacity={0.92}
                            onPress={() => onOpenArticle(item)}
                            style={{
                              height: 210,
                              borderRadius: 22,
                              overflow: 'hidden',
                              backgroundColor: '#0B1220',
                              borderColor: 'rgba(255, 145, 0, 0.45)',
                              borderWidth: 1.5,
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 8 },
                              shadowOpacity: 0.22,
                              shadowRadius: 14,
                              elevation: 6,
                            }}
                          >
                            {thumb ? (
                              <FadeImage
                                uri={thumb}
                                style={StyleSheet.absoluteFillObject}
                                resizeMode="cover"
                              />
                            ) : null}
                            <LinearGradient
                              colors={['rgba(4,9,20,0.12)', 'rgba(4,9,20,0.55)', 'rgba(4,9,20,0.92)']}
                              style={[StyleSheet.absoluteFillObject, { justifyContent: 'space-between', padding: 14 }]}
                            >
                              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                  <View style={{ backgroundColor: '#FF9100', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10 }}>
                                    <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 }}>
                                      #1 MOST POPULAR
                                    </Text>
                                  </View>
                                  <View style={{ backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 }}>
                                    <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' }}>
                                      {item.category}
                                    </Text>
                                  </View>
                                </View>
                                <TouchableOpacity
                                  onPress={() => onToggleBookmark(item)}
                                  style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 16,
                                    backgroundColor: 'rgba(0,0,0,0.4)',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <Ionicons
                                    name={isSaved ? 'bookmark' : 'bookmark-outline'}
                                    size={16}
                                    color={isSaved ? '#FF9100' : '#FFFFFF'}
                                  />
                                </TouchableOpacity>
                              </View>
                              <View style={{ gap: 4 }}>
                                <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800', lineHeight: 23 }} numberOfLines={2}>
                                  {item.title}
                                </Text>
                                <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11.5, fontWeight: '600' }}>
                                  {formatRelativeTime(item.publishedAt)}
                                </Text>
                              </View>
                            </LinearGradient>
                          </TouchableOpacity>
                        );
                      }

                      const rankGradients: [string, string][] = [
                        ['#0F172A', '#042F2E'],
                        ['#1E1B4B', '#0F172A'],
                        ['#042F2E', '#0F2E2C'],
                        ['#2A1806', '#0F172A'],
                      ];
                      const grad = rankGradients[(idx - 1) % rankGradients.length];

                      return (
                        <TouchableOpacity
                          key={`pop-${item.id}`}
                          activeOpacity={0.88}
                          onPress={() => onOpenArticle(item)}
                          style={{
                            borderRadius: 16,
                            overflow: 'hidden',
                            borderColor: 'rgba(20, 184, 166, 0.25)',
                            borderWidth: 1,
                          }}
                        >
                          <LinearGradient
                            colors={grad}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              padding: 10,
                              gap: 12,
                            }}
                          >
                            {thumb ? (
                              <FadeImage
                                uri={thumb}
                                style={{ width: 72, height: 72, borderRadius: 12 }}
                                resizeMode="cover"
                              />
                            ) : null}
                            <View style={{ flex: 1, gap: 4 }}>
                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <View
                                  style={{
                                    backgroundColor: '#FF9100',
                                    paddingHorizontal: 7,
                                    paddingVertical: 2,
                                    borderRadius: 6,
                                  }}
                                >
                                  <Text style={{ color: '#FFFFFF', fontSize: 10.5, fontWeight: '900' }}>
                                    #{idx + 1}
                                  </Text>
                                </View>
                                <Text style={{ color: '#CCFBF1', fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase' }}>
                                  {item.category} • {formatRelativeTime(item.publishedAt)}
                                </Text>
                              </View>
                              <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700', lineHeight: 19 }} numberOfLines={2}>
                                {item.title}
                              </Text>
                            </View>
                          </LinearGradient>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* 4. Latest across desks — Horizontal NewsCard Swiper */}
              {posts.length > 0 && (
                <View style={{ marginTop: 24 }}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Latest across desks</Text>
                    <View style={styles.sectionAction}>
                      <Text style={[styles.seeAll, { color: theme.primary }]}>Swipe</Text>
                      <Ionicons name="arrow-forward-circle-outline" size={16} color={theme.primary} />
                    </View>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    snapToInterval={252}
                    decelerationRate="fast"
                    contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
                  >
                    {posts.slice(0, 6).map((item) => (
                      <View key={`latest-${item.id}`} style={{ width: 240 }}>
                        <NewsCard
                          post={item}
                          baseUrl={baseUrl}
                          theme={theme}
                          bookmarked={bookmarks.includes(item.id)}
                          onToggleBookmark={() => onToggleBookmark(item)}
                          onPress={() => onOpenArticle(item)}
                        />
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Latest Briefing — Infinite Scrolling Masonry Feed at the end */}
              <View style={[styles.sectionHeader, { marginTop: 22 }]}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Latest Briefing</Text>
                <Text style={[styles.seeAll, { color: theme.primary }]}>Live</Text>
              </View>

              <View style={styles.masonryWrap}>
                {[0, 1].map((colIdx) => {
                  const colPosts = stackedPosts.filter((_, i) => i % 2 === colIdx);
                  const shadePalettes = [
                    ['transparent', 'rgba(63, 98, 18, 0.92)', '#365314'],
                    ['transparent', 'rgba(154, 99, 36, 0.92)', '#78350F'],
                    ['transparent', 'rgba(131, 24, 67, 0.92)', '#831843'],
                    ['transparent', 'rgba(30, 58, 138, 0.92)', '#1E3A8A'],
                  ];
                  return (
                    <View key={`col-${colIdx}`} style={styles.masonryCol}>
                      {colPosts.map((item, idx) => {
                        const globalIdx = idx * 2 + colIdx;
                        const shades = shadePalettes[globalIdx % shadePalettes.length];
                        const isTall = (idx + colIdx) % 2 === 0;
                        const cardH = isTall ? 265 : 210;
                        const imageUri = resolveMediaUrl(item.imageUrl, baseUrl);
                        return (
                          <TouchableOpacity
                            key={`masonry-${item.id}`}
                            activeOpacity={0.9}
                            onPress={() => onOpenArticle(item)}
                            style={[styles.webCard, { height: cardH }]}
                          >
                            {imageUri ? (
                              <FadeImage
                                uri={imageUri}
                                style={styles.webCardImage}
                                resizeMode="cover"
                              />
                            ) : (
                              <LinearGradient
                                colors={['#1E293B', shades[2]]}
                                style={styles.webCardImage}
                              />
                            )}
                            <LinearGradient
                              colors={shades}
                              locations={[0, 0.4, 1]}
                              style={styles.webCardGrad}
                            />
                            <View style={styles.webCardContent}>
                              <Text style={styles.webCardCat} numberOfLines={1}>
                                {item.isBreaking
                                  ? 'BREAKING'
                                  : (item.category || 'NEWS').toUpperCase()}
                              </Text>
                              <Text style={styles.webCardTitle}>
                                {item.title}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
            </>
          )}
          {loadingMore && (
            <View style={{ paddingVertical: 18, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={theme.primary} />
            </View>
          )}
        </ScrollView>
      )}
      <StoryViewerModal
        visible={activeStory !== null}
        group={activeStory}
        baseUrl={baseUrl}
        onClose={() => setActiveStory(null)}
        onOpenArticle={onOpenArticle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 8,
  },
  avatarBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  weatherHeaderPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  weatherTemp: {
    fontSize: 15,
    fontWeight: '800',
  },
  weatherCity: {
    fontSize: 12,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnIconLight: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  circleBtnIcon: {
    fontSize: 17,
    fontWeight: '700',
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  searchBox: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInputWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  animatedPlaceholder: {
    position: 'absolute',
    left: 0,
    right: 0,
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  heroBanner: {
    marginHorizontal: 16,
    marginTop: 6,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#0D9488',
    minHeight: 168,
    justifyContent: 'center',
  },
  heroGradTop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#10B981',
    opacity: 0.45,
  },
  heroGradBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: '#047857',
    opacity: 0.65,
  },
  heroContent: {
    padding: 20,
  },
  heroTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  heroLivePill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  heroLiveText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroTime: {
    color: '#D1FAE5',
    fontSize: 12,
    fontWeight: '600',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
    marginBottom: 14,
  },
  heroCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroCtaBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  heroCtaText: {
    color: '#065F46',
    fontSize: 13,
    fontWeight: '800',
  },
  heroArrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroArrowText: {
    color: '#065F46',
    fontSize: 15,
    fontWeight: '900',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  gridItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 14,
  },
  gridCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  gridIcon: {
    fontSize: 20,
    fontWeight: '800',
  },
  gridLabel: {
    fontSize: 12,
  },
  carouselContainer: {
    paddingHorizontal: 16,
  },
  carouselCardWrap: {
    width: CAROUSEL_CARD_W,
    marginRight: CAROUSEL_SPACING,
  },
  carouselCard: {
    height: 240,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  carouselImage: {
    width: '100%',
    height: '100%',
  },
  carouselHeart: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderRadius: 16,
    padding: 12,
  },
  carouselCat: {
    color: '#D9F99D',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  carouselTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 19,
  },
  masonryWrap: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  masonryCol: {
    flex: 1,
    gap: 12,
  },
  webCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  webCardImage: {
    width: '100%',
    height: '100%',
  },
  webCardGrad: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 175,
  },
  webCardContent: {
    position: 'absolute',
    bottom: 22,
    left: 16,
    right: 16,
  },
  webCardCat: {
    color: '#FDE68A',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  webCardTime: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
    fontWeight: '700',
  },
  webCardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 19,
  },
  webCardExcerpt: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12,
    lineHeight: 16,
  },
  stackTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  stackCat: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  stackTime: {
    fontSize: 11,
    fontWeight: '600',
  },
  stackTitle: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },
  statusText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  retryBtn: {
    marginTop: 16,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
});
