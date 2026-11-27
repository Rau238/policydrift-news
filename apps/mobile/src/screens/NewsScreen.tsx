import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { fetchPosts } from '../services/api';
import { CompactNewsCard, HeroNewsCard } from '../components/NewsCard';

const CATEGORIES = ['All', 'Policy', 'Markets', 'World', 'Tech', 'Sports'];

interface Props {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks: (string | number)[];
  onToggleTheme: () => void;
  onToggleBookmark: (post: PostItem) => void;
  onOpenArticle: (post: PostItem) => void;
}

export function NewsScreen({
  theme,
  baseUrl,
  bookmarks,
  onToggleTheme,
  onToggleBookmark,
  onOpenArticle,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const items = await fetchPosts(baseUrl, { category: selectedCategory, limit: 25 });
      setPosts(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load news');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [baseUrl, selectedCategory]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.headerRow}>
        <View style={styles.brandRow}>
          <View style={[styles.logoCircle, { backgroundColor: theme.primary }]}>
            <Text style={styles.logoHash}>#</Text>
          </View>
          <View>
            <Text style={[styles.brandName, { color: theme.text }]}>NewsFree365</Text>
            <Text style={[styles.brandSub, { color: theme.textMuted }]}>Live Global Desk</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={onToggleTheme}
          style={[styles.circleBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Ionicons name={theme.isDark ? 'sunny-outline' : 'moon-outline'} size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.headlineWrap}>
        <Text style={[styles.headline, { color: theme.text }]}>
          Read Today&apos;s{' '}
          <Text style={[styles.highlightPill, { backgroundColor: theme.accentLime, color: '#0F172A' }]}>
            {' Top '}
          </Text>
          {'\nBriefings'}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
        style={styles.chipsScroll}
      >
        {CATEGORIES.map((cat) => {
          const active = cat === selectedCategory;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.accentLime : theme.surface,
                  borderColor: active ? theme.accentLime : theme.border,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: active ? '#0F172A' : theme.text }]}>{cat}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: theme.danger }]}>Could not reach API ({error})</Text>
          <TouchableOpacity onPress={() => load()} style={[styles.retryBtn, { backgroundColor: theme.primary }]}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.feedContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={theme.primary} />}
        >
          {posts.map((post, idx) =>
            idx === 0 ? (
              <HeroNewsCard
                key={post.id}
                post={post}
                baseUrl={baseUrl}
                theme={theme}
                bookmarked={bookmarks.includes(post.id)}
                onPress={() => onOpenArticle(post)}
                onToggleBookmark={() => onToggleBookmark(post)}
              />
            ) : (
              <CompactNewsCard
                key={post.id}
                post={post}
                baseUrl={baseUrl}
                theme={theme}
                bookmarked={bookmarks.includes(post.id)}
                onPress={() => onOpenArticle(post)}
                onToggleBookmark={() => onToggleBookmark(post)}
              />
            )
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoHash: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  brandName: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  brandSub: { fontSize: 12 },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headlineWrap: { paddingHorizontal: 16, paddingVertical: 8 },
  headline: { fontSize: 26, fontWeight: '800', lineHeight: 33, letterSpacing: -0.6 },
  highlightPill: { fontWeight: '900' },
  chipsScroll: { maxHeight: 46 },
  chipsRow: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '700' },
  feedContent: { padding: 16, paddingBottom: 110 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorText: { fontSize: 14, fontWeight: '600', marginBottom: 12, textAlign: 'center' },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 999 },
  retryText: { color: '#FFFFFF', fontWeight: '700' },
});
