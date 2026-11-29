import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { NewsCard } from '../components/NewsCard';
import { DynamicHeader } from '../components/DynamicHeader';
import { SkeletonLoader } from '../components/SkeletonLoader';

interface SportsScreenProps {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks: (string | number)[];
  onToggleTheme: () => void;
  onToggleBookmark: (post: PostItem) => void;
  onOpenArticle: (post: PostItem) => void;
}

const TRENDING_TOPICS = ['All', 'World', 'India', 'Sports', 'Tech', 'Business'];

export function SportsScreen({
  theme,
  baseUrl,
  bookmarks,
  onToggleTheme,
  onToggleBookmark,
  onOpenArticle,
}: SportsScreenProps) {
  const [topic, setTopic] = useState('All');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const items = await fetchPosts(baseUrl, {
          category: topic === 'All' ? undefined : topic,
          limit: 20,
        });
        setPosts(items);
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
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                No {topic === 'All' ? 'trending' : topic} stories available right now.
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
              onPress={() => onOpenArticle(item)}
              onToggleBookmark={() => onToggleBookmark(item)}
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
