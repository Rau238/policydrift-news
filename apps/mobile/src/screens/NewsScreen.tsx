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
import { fetchPosts, formatRelativeTime, resolveMediaUrl } from '../services/api';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { StackedCardDeck } from '../components/StackedCardDeck';
import { FadeImage } from '../components/FadeImage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

interface NewsScreenProps {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks: (string | number)[];
  onToggleTheme: () => void;
  onToggleBookmark: (post: PostItem) => void;
  onOpenArticle: (post: PostItem) => void;
  onOpenMenu?: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_CARD_W = SCREEN_WIDTH * 0.68;
const CAROUSEL_SPACING = 12;

const CATEGORY_GRID = [
  { key: 'All', label: 'All', icon: 'apps-outline' },
  { key: 'World', label: 'World', icon: 'globe-outline' },
  { key: 'India', label: 'India', icon: 'flag-outline' },
  { key: 'Business', label: 'Business', icon: 'trending-up-outline' },
  { key: 'Tech', label: 'Tech', icon: 'hardware-chip-outline' },
  { key: 'Policy', label: 'Policy', icon: 'document-text-outline' },
  { key: 'Science', label: 'Science', icon: 'flask-outline' },
  { key: 'Sports', label: 'Sports', icon: 'football-outline' },
];

export function NewsScreen({
  theme,
  baseUrl,
  bookmarks,
  onToggleTheme,
  onToggleBookmark,
  onOpenArticle,
  onOpenMenu,
}: NewsScreenProps) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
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
  }, []);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const items = await fetchPosts(baseUrl, { category, q: query, limit: 25 });
        setPosts(items);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to reach newsroom API');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [baseUrl, category, query]
  );

  useEffect(() => {
    load();
  }, [load]);

  const heroPost = posts[0];
  const carouselPosts = posts.slice(1, 7);
  const stackedPosts = posts.slice(7, 15);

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

          {/* 4x2 Category Grid */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Categories</Text>
            <TouchableOpacity onPress={() => setCategory('All')} style={styles.sectionAction}>
              <Text style={[styles.seeAll, { color: theme.primary }]}>All</Text>
              <Ionicons name="chevron-forward" size={15} color={theme.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.gridWrap}>
            {CATEGORY_GRID.map((cat) => {
              const active = cat.key === category;
              return (
                <TouchableOpacity
                  key={cat.key}
                  activeOpacity={0.8}
                  onPress={() => setCategory(cat.key)}
                  style={styles.gridItem}
                >
                  <View
                    style={[
                      styles.gridCircle,
                      {
                        backgroundColor: active ? theme.primary : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon}
                      size={22}
                      color={active ? '#FFFFFF' : theme.primary}
                    />
                  </View>
                  <Text
                    style={[
                      styles.gridLabel,
                      {
                        color: active ? theme.text : theme.textMuted,
                        fontWeight: active ? '800' : '600',
                      },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Categories */}

          {/* Stacked Overlapping Cards */}
          {stackedPosts.length > 0 && (
            <>
              <View style={styles.sectionHeader}>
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
                        const cardH = isTall ? 235 : 175;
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
        </ScrollView>
      )}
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
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 21,
    marginBottom: 4,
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
