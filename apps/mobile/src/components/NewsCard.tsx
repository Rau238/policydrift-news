import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { formatRelativeTime, resolveMediaUrl } from '../services/api';

interface CardProps {
  post: PostItem;
  baseUrl: string;
  theme: AppThemeColors;
  bookmarked: boolean;
  onPress: () => void;
  onToggleBookmark: () => void;
}

export function HeroNewsCard({ post, baseUrl, theme, bookmarked, onPress, onToggleBookmark }: CardProps) {
  const imageUri = resolveMediaUrl(post.imageUrl, baseUrl);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[
        styles.heroCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.heroImageWrap}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={[styles.heroImage, { backgroundColor: theme.surfaceAlt, alignItems: 'center', justifyContent: 'center' }]}>
            <Ionicons name="newspaper-outline" size={38} color={theme.textMuted} />
          </View>
        )}
        <View style={styles.heroTopRow}>
          <View style={[styles.badgePill, { backgroundColor: post.isBreaking ? theme.danger : theme.primary }]}>
            <Text style={styles.badgeText}>{post.isBreaking ? `LIVE • ${post.category}` : post.category}</Text>
          </View>
          <TouchableOpacity onPress={onToggleBookmark} style={styles.floatingHeart}>
            <Ionicons
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={bookmarked ? theme.accentLime : '#FFFFFF'}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.heroBody}>
        <Text style={[styles.heroTitle, { color: theme.text }]} numberOfLines={3}>
          {post.title}
        </Text>
        {!!post.excerpt && (
          <Text style={[styles.heroExcerpt, { color: theme.textMuted }]} numberOfLines={2}>
            {post.excerpt}
          </Text>
        )}
        <View style={[styles.metaRow, { borderTopColor: theme.border }]}>
          <View style={styles.metaLeft}>
            <Ionicons name="time-outline" size={14} color={theme.textMuted} />
            <Text style={[styles.metaText, { color: theme.textMuted }]}>
              {post.readingTimeMinutes ?? 3} min read • {formatRelativeTime(post.publishedAt)}
            </Text>
          </View>
          <Text style={[styles.metaText, { color: theme.textMuted }]}>{post.viewCount ?? 0} views</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function CompactNewsCard({ post, baseUrl, theme, bookmarked, onPress, onToggleBookmark }: CardProps) {
  const imageUri = resolveMediaUrl(post.imageUrl, baseUrl);

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[
        styles.compactCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.compactLeft}>
        <View style={styles.compactTopMeta}>
          <Text style={[styles.compactCat, { color: post.isBreaking ? theme.danger : theme.primary }]}>
            {post.category.toUpperCase()}
          </Text>
          <Text style={[styles.metaText, { color: theme.textMuted }]}>• {formatRelativeTime(post.publishedAt)}</Text>
        </View>
        <Text style={[styles.compactTitle, { color: theme.text }]} numberOfLines={3}>
          {post.title}
        </Text>
        <View style={styles.compactFooter}>
          <Text style={[styles.metaText, { color: theme.textMuted }]}>
            {post.readingTimeMinutes ?? 2}m read • {post.viewCount ?? 0} views
          </Text>
          <TouchableOpacity onPress={onToggleBookmark} hitSlop={8}>
            <Ionicons
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={bookmarked ? theme.primary : theme.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.compactThumb} resizeMode="cover" />
      ) : (
        <View style={[styles.compactThumb, { backgroundColor: theme.surfaceAlt, alignItems: 'center', justifyContent: 'center' }]}>
          <Ionicons name="image-outline" size={24} color={theme.textMuted} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  heroImageWrap: {
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: 205,
  },
  heroTopRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  floatingHeart: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBody: {
    padding: 16,
  },
  heroTitle: {
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 25,
    letterSpacing: -0.3,
  },
  heroExcerpt: {
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 6,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 10,
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  compactCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  compactLeft: {
    flex: 1,
    justifyContent: 'space-between',
  },
  compactTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  compactCat: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  compactTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    lineHeight: 20,
    letterSpacing: -0.15,
  },
  compactFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  compactThumb: {
    width: 98,
    height: 92,
    borderRadius: 14,
  },
});
