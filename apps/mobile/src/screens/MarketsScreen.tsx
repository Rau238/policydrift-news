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
import { fetchPosts } from '../services/api';
import { DynamicHeader } from '../components/DynamicHeader';
import { NewsCard } from '../components/NewsCard';
import { SkeletonLoader } from '../components/SkeletonLoader';

interface MarketsScreenProps {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks?: (string | number)[];
  onToggleTheme: () => void;
  onToggleBookmark?: (post: PostItem) => void;
  onOpenArticle?: (post: PostItem) => void;
}

const CATEGORY_LIST = ['All', 'Business', 'World', 'India', 'Tech', 'Policy', 'Science', 'Sports', 'Auto'];

export function MarketsScreen({
  theme,
  baseUrl,
  bookmarks = [],
  onToggleTheme,
  onToggleBookmark,
  onOpenArticle,
}: MarketsScreenProps) {
  const [selectedCat, setSelectedCat] = useState('All');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const items = await fetchPosts(baseUrl, {
          category: selectedCat === 'All' ? undefined : selectedCat,
          limit: 25,
        });
        setPosts(items);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [baseUrl, selectedCat]
  );

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={styles.container}>
      <DynamicHeader
        theme={theme}
        title="Categories"
        subtitle="Browse All News Sections"
        icon="apps-outline"
        rightBadge="EXPLORE"
        onToggleTheme={onToggleTheme}
      />

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORY_LIST.map((cat) => {
            const active = cat === selectedCat;
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.8}
                onPress={() => setSelectedCat(cat)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? '#FF9100' : theme.surface,
                    borderColor: active ? '#FF9100' : theme.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : theme.textMuted }]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <SkeletonLoader theme={theme} variant="list" />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={theme.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No Market Stories</Text>
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                Pull down to refresh from {baseUrl}
              </Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <NewsCard
              post={item}
              theme={theme}
              baseUrl={baseUrl}
              featured={index === 0}
              bookmarked={bookmarks.includes(item.id)}
              onPress={() => onOpenArticle?.(item)}
              onToggleBookmark={() => onToggleBookmark?.(item)}
            />
          )}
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
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
