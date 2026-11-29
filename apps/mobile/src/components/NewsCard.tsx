import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { formatRelativeTime, resolveMediaUrl } from '../services/api';

interface NewsCardProps {
  post: PostItem;
  theme: AppThemeColors;
  baseUrl: string;
  bookmarked: boolean;
  featured?: boolean;
  onPress: () => void;
  onToggleBookmark: () => void;
}

export function NewsCard({
  post,
  theme,
  baseUrl,
  bookmarked,
  featured = false,
  onPress,
  onToggleBookmark,
}: NewsCardProps) {
  const imageUri = resolveMediaUrl(post.imageUrl, baseUrl);
  const timeLabel = formatRelativeTime(post.publishedAt);
  const readTime = post.readingTimeMinutes ? `${post.readingTimeMinutes} min read` : '3 min read';

  if (featured) {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        style={[
          styles.featuredCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.featuredMediaWrap}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.featuredImage} resizeMode="cover" />
          ) : (
            <View style={[styles.featuredPlaceholder, { backgroundColor: theme.surfaceAlt }]}>
              <Text style={[styles.placeholderBrand, { color: theme.primary }]}>NewsFree365</Text>
            </View>
          )}
          <View style={styles.featuredTopRow}>
            <View style={[styles.catBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.catBadgeText}>{post.category || 'Top Story'}</Text>
            </View>
            {post.isBreaking && (
              <View style={[styles.breakingBadge, { backgroundColor: theme.danger }]}>
                <Text style={styles.breakingText}>LIVE</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.featuredBody}>
          <Text style={[styles.featuredTitle, { color: theme.text }]} numberOfLines={3}>
            {post.title}
          </Text>
          {!!post.excerpt && (
            <Text style={[styles.featuredExcerpt, { color: theme.textMuted }]} numberOfLines={2}>
              {post.excerpt}
            </Text>
          )}
          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: theme.textSubtle }]}>
              {timeLabel} • {readTime}
            </Text>
            <TouchableOpacity
              onPress={onToggleBookmark}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={[
                styles.bookmarkPill,
                {
                  backgroundColor: bookmarked ? theme.primarySoft : theme.surfaceAlt,
                },
              ]}
            >
              <Text
                style={[
                  styles.bookmarkText,
                  { color: bookmarked ? theme.primary : theme.textMuted },
                ]}
              >
                {bookmarked ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.cardRow}>
        <View style={styles.cardContent}>
          <View style={styles.cardTags}>
            <Text style={[styles.cardCategory, { color: theme.primary }]}>
              {(post.category || 'News').toUpperCase()}
            </Text>
            {post.isBreaking && (
              <View style={[styles.dotSep, { backgroundColor: theme.danger }]} />
            )}
            {post.isBreaking && (
              <Text style={[styles.breakingInline, { color: theme.danger }]}>BREAKING</Text>
            )}
          </View>

          <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={3}>
            {post.title}
          </Text>

          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: theme.textSubtle }]}>
              {timeLabel} • {readTime}
            </Text>
            <TouchableOpacity
              onPress={onToggleBookmark}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text
                style={[
                  styles.bookmarkText,
                  { color: bookmarked ? theme.primary : theme.textSubtle },
                ]}
              >
                {bookmarked ? '★ Saved' : '☆ Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.thumb} resizeMode="cover" />
        ) : (
          <View style={[styles.thumbPlaceholder, { backgroundColor: theme.surfaceAlt }]}>
            <Text style={[styles.thumbPlaceholderText, { color: theme.primary }]}>365</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  featuredMediaWrap: {
    position: 'relative',
    height: 205,
    width: '100%',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderBrand: {
    fontSize: 22,
    fontWeight: '900',
    opacity: 0.4,
  },
  featuredTopRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  catBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  breakingBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  breakingText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  featuredBody: {
    padding: 16,
  },
  featuredTitle: {
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 25,
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  featuredExcerpt: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 11,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardTags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  cardCategory: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  dotSep: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  breakingInline: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
    marginBottom: 10,
  },
  thumb: {
    width: 92,
    height: 92,
    borderRadius: 14,
  },
  thumbPlaceholder: {
    width: 92,
    height: 92,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbPlaceholderText: {
    fontSize: 16,
    fontWeight: '900',
    opacity: 0.45,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  bookmarkPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bookmarkText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
