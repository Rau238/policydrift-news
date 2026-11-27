import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { fetchPostDetail, formatRelativeTime, resolveMediaUrl } from '../services/api';

interface Props {
  post: PostItem | null;
  baseUrl: string;
  theme: AppThemeColors;
  onClose: () => void;
}

export function ArticleModal({ post, baseUrl, theme, onClose }: Props) {
  const [fullPost, setFullPost] = useState<PostItem | null>(post);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFullPost(post);
    if (!post) return;
    let cancelled = false;
    setLoading(true);
    fetchPostDetail(baseUrl, post.slug ?? post.id)
      .then((detail) => {
        if (!cancelled && detail) setFullPost(detail);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [post, baseUrl]);

  if (!fullPost) return null;
  const imageUri = resolveMediaUrl(fullPost.imageUrl, baseUrl);

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.topBar, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={onClose} style={[styles.backBtn, { backgroundColor: theme.surface }]}>
            <Ionicons name="arrow-back" size={20} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.catLabel, { color: theme.primary }]}>{fullPost.category.toUpperCase()}</Text>
          <View style={{ width: 38 }} />
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          {imageUri && <Image source={{ uri: imageUri }} style={styles.hero} resizeMode="cover" />}
          <Text style={[styles.title, { color: theme.text }]}>{fullPost.title}</Text>
          <Text style={[styles.meta, { color: theme.textMuted }]}>
            {fullPost.readingTimeMinutes ?? 3} min read • {formatRelativeTime(fullPost.publishedAt)}
          </Text>
          {loading && !fullPost.content ? (
            <ActivityIndicator size="small" color={theme.primary} style={{ marginVertical: 20 }} />
          ) : (
            <Text style={[styles.content, { color: theme.text }]}>
              {fullPost.content?.replace(/<[^>]+>/g, '') || fullPost.excerpt || 'Full story available on NewsFree365.'}
            </Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
  body: { padding: 16, paddingBottom: 40 },
  hero: { width: '100%', height: 220, borderRadius: 18, marginBottom: 16 },
  title: { fontSize: 23, fontWeight: '800', lineHeight: 30, letterSpacing: -0.4 },
  meta: { fontSize: 12.5, marginTop: 8, marginBottom: 16 },
  content: { fontSize: 16, lineHeight: 25 },
});
