import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { NewsCard } from './NewsCard';
import { SkeletonLoader } from './SkeletonLoader';

interface MasonryNewsGridProps {
  posts: PostItem[];
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks: (string | number)[];
  refreshing: boolean;
  emptyText: string;
  onRefresh: () => void;
  onEndReached?: () => void;
  loadingMore?: boolean;
  onOpenArticle: (post: PostItem) => void;
  onToggleBookmark: (post: PostItem) => void;
}

export function MasonryNewsGrid({
  posts,
  theme,
  baseUrl,
  bookmarks,
  refreshing,
  emptyText,
  onRefresh,
  onEndReached,
  loadingMore,
  onOpenArticle,
  onToggleBookmark,
}: MasonryNewsGridProps) {
  if (!posts.length) {
    return (
      <ScrollView
        contentContainerStyle={styles.emptyWrap}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
      >
        <Text style={[styles.emptyText, { color: theme.textMuted }]}>{emptyText}</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      onScroll={({ nativeEvent }) => {
        if (!onEndReached) return;
        const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
        if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 350) {
          onEndReached();
        }
      }}
      scrollEventThrottle={250}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
      }
    >
      <View style={styles.masonryWrap}>
        {[0, 1].map((colIdx) => {
          const colPosts = posts.filter((_, i) => i % 2 === colIdx);
          return (
            <View key={`col-${colIdx}`} style={styles.masonryCol}>
              {colPosts.map((item, idx) => (
                <NewsCard
                  key={`m-${item.id}`}
                  post={item}
                  theme={theme}
                  baseUrl={baseUrl}
                  featured={(idx + colIdx) % 2 === 0}
                  bookmarked={bookmarks.includes(item.id)}
                  onPress={() => onOpenArticle(item)}
                  onToggleBookmark={() => onToggleBookmark(item)}
                />
              ))}
            </View>
          );
        })}
      </View>
      {loadingMore ? <SkeletonLoader theme={theme} variant="list" /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 110,
  },
  masonryWrap: {
    flexDirection: 'row',
    gap: 12,
  },
  masonryCol: {
    flex: 1,
  },
  emptyWrap: {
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
