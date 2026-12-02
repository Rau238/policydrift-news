import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { fetchPostDetail, formatRelativeTime, resolveMediaUrl, trackArticleEvent } from '../services/api';
import { SkeletonLoader } from '../components/SkeletonLoader';

interface ArticleModalProps {
  post: PostItem | null;
  theme: AppThemeColors;
  baseUrl: string;
  bookmarked: boolean;
  onClose: () => void;
  onToggleBookmark: (post: PostItem) => void;
}

export function ArticleModal({
  post,
  theme,
  baseUrl,
  bookmarked,
  onClose,
  onToggleBookmark,
}: ArticleModalProps) {
  const [detail, setDetail] = useState<PostItem | null>(post);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setDetail(post);
    if (!post) return;
    setLoading(true);
    trackArticleEvent(baseUrl, post.id, 'view').catch(() => {});
    fetchPostDetail(baseUrl, post.slug || post.id)
      .then((res) => {
        if (res) setDetail(res);
      })
      .finally(() => setLoading(false));
  }, [baseUrl, post]);

  if (!post) return null;
  const active = detail || post;
  const imageUri = resolveMediaUrl(active.imageUrl, baseUrl);
  const bodyText = (active.content || active.excerpt || 'Full story content is loading from the newsroom.')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return (
    <Modal visible={!!post} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.topBar, { borderBottomColor: theme.border }]}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.topBtn, { backgroundColor: theme.surfaceAlt }]}
          >
            <Text style={[styles.topBtnText, { color: theme.text }]}>← Back</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onToggleBookmark(active)}
            style={[
              styles.topBtn,
              { backgroundColor: bookmarked ? theme.primarySoft : theme.surfaceAlt },
            ]}
          >
            <Text
              style={[
                styles.topBtnText,
                { color: bookmarked ? theme.primary : theme.text },
              ]}
            >
              {bookmarked ? '★ Saved' : '☆ Save'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.metaTop}>
            <View style={[styles.catBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.catText}>{active.category || 'News'}</Text>
            </View>
            <Text style={[styles.timeText, { color: theme.textSubtle }]}>
              {formatRelativeTime(active.publishedAt)}
            </Text>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{active.title}</Text>

          {!!imageUri && (
            <Image source={{ uri: imageUri }} style={styles.heroImage} resizeMode="cover" />
          )}

          {loading && !active.content ? (
            <SkeletonLoader theme={theme} variant="article" />
          ) : (
            <Text style={[styles.body, { color: theme.textMuted }]}>{bodyText}</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  topBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  topBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  metaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  catText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 31,
    letterSpacing: -0.4,
    marginBottom: 16,
  },
  heroImage: {
    width: '100%',
    height: 290,
    borderRadius: 0,
    marginBottom: 18,
  },
  body: {
    fontSize: 16,
    lineHeight: 26,
    fontWeight: '400',
  },
});
