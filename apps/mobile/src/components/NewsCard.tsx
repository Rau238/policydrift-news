import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { formatRelativeTime, resolveMediaUrl } from '../services/api';
import { FadeImage } from './FadeImage';

interface NewsCardProps {
  post: PostItem;
  theme: AppThemeColors;
  baseUrl: string;
  bookmarked: boolean;
  featured?: boolean;
  onPress: () => void;
  onToggleBookmark: () => void;
}

const SHADE_PALETTES = [
  ['transparent', 'rgba(63, 98, 18, 0.92)', '#365314'],
  ['transparent', 'rgba(154, 99, 36, 0.92)', '#78350F'],
  ['transparent', 'rgba(131, 24, 67, 0.92)', '#831843'],
  ['transparent', 'rgba(30, 58, 138, 0.92)', '#1E3A8A'],
];

export function NewsCard({
  post,
  baseUrl,
  bookmarked,
  featured = false,
  onPress,
  onToggleBookmark,
}: NewsCardProps) {
  const imageUri = resolveMediaUrl(post.imageUrl, baseUrl);
  const timeLabel = formatRelativeTime(post.publishedAt).toUpperCase();
  const paletteIdx = Math.abs(Number(post.id) || 0) % SHADE_PALETTES.length;
  const shades = SHADE_PALETTES[paletteIdx];

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[styles.card, { height: featured ? 265 : 220 }]}
    >
      {imageUri ? (
        <FadeImage uri={imageUri} style={styles.image} resizeMode="cover" />
      ) : (
        <LinearGradient colors={['#1E293B', shades[2]]} style={styles.image} />
      )}

      <LinearGradient
        colors={shades}
        locations={[0, 0.42, 1]}
        style={styles.grad}
      />

      <TouchableOpacity
        onPress={onToggleBookmark}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={styles.heartBtn}
      >
        <Ionicons
          name={bookmarked ? 'heart' : 'heart-outline'}
          size={18}
          color={bookmarked ? '#F43F5E' : '#FFFFFF'}
        />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={styles.catText}>
            {post.isBreaking ? 'BREAKING' : (post.category || 'NEWS').toUpperCase()}
          </Text>
          <Text style={styles.timeText}>{timeLabel}</Text>
        </View>
        <Text style={styles.title}>{post.title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  grad: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 175,
  },
  heartBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  catText: {
    color: '#FDE68A',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  timeText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
  },
});
