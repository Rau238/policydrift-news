import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { fetchPosts } from '../services/api';
import { CompactNewsCard } from '../components/NewsCard';

interface Props {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks: (string | number)[];
  onToggleBookmark: (post: PostItem) => void;
  onOpenArticle: (post: PostItem) => void;
}

export function SportsScreen({ theme, baseUrl, bookmarks, onToggleBookmark, onOpenArticle }: Props) {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts(baseUrl, { category: 'Sports', limit: 20 })
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Sports Desk</Text>
      {loading ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {posts.map((post) => (
            <CompactNewsCard
              key={post.id}
              post={post}
              baseUrl={baseUrl}
              theme={theme}
              bookmarked={bookmarks.includes(post.id)}
              onPress={() => onOpenArticle(post)}
              onToggleBookmark={() => onToggleBookmark(post)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 24, fontWeight: '800', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  list: { padding: 16, paddingBottom: 110 },
});
