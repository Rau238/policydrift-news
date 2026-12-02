import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';
import { AppThemeColors } from '../theme/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export type SkeletonVariant =
  | 'home'
  | 'categories'
  | 'trending'
  | 'ranked'
  | 'article'
  | 'calendar'
  | 'list';

interface SkeletonLoaderProps {
  theme: AppThemeColors;
  variant?: SkeletonVariant;
}

export function SkeletonLoader({ theme, variant = 'home' }: SkeletonLoaderProps) {
  const pulse = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const blockColor = theme.isDark ? '#1E293B' : '#E2E8F0';

  // 1. Categories & Trending Tabs — 2-column staggered Masonry grid matching MasonryNewsGrid
  if (variant === 'categories' || variant === 'trending') {
    return (
      <View style={styles.container}>
        <View style={styles.masonryGrid}>
          <View style={styles.masonryCol}>
            {[205, 160, 190].map((h, i) => (
              <Animated.View
                key={`ml-${i}`}
                style={[styles.masonryBlock, { height: h, backgroundColor: blockColor, opacity: pulse }]}
              />
            ))}
          </View>
          <View style={styles.masonryCol}>
            {[165, 220, 155].map((h, i) => (
              <Animated.View
                key={`mr-${i}`}
                style={[styles.masonryBlock, { height: h, backgroundColor: blockColor, opacity: pulse }]}
              />
            ))}
          </View>
        </View>
      </View>
    );
  }

  // 2. Article Modal Body — clean paragraph lines matching article text
  if (variant === 'article') {
    return (
      <View style={styles.articleWrap}>
        {['100%', '95%', '88%', '96%', '90%', '72%'].map((w, i) => (
          <Animated.View
            key={`art-${i}`}
            style={[
              styles.articleLine,
              { width: w as `${number}%`, backgroundColor: blockColor, opacity: pulse },
            ]}
          />
        ))}
      </View>
    );
  }

  // 3. Ranked / Calendar / List — clean uniform card list
  if (variant === 'ranked' || variant === 'calendar' || variant === 'list') {
    return (
      <View style={styles.container}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Animated.View
            key={i}
            style={[
              styles.listCard,
              { backgroundColor: blockColor, opacity: pulse },
            ]}
          />
        ))}
      </View>
    );
  }

  // 4. Home Screen — Stacked Deck + 2-Column Masonry Grid (matching actual Home layout)
  return (
    <View style={styles.container}>
      {/* Stacked Card Deck Skeleton */}
      <View style={styles.deckSkeletonWrap}>
        <Animated.View
          style={[styles.deckBack2, { backgroundColor: blockColor, opacity: pulse }]}
        />
        <Animated.View
          style={[styles.deckBack1, { backgroundColor: blockColor, opacity: pulse }]}
        />
        <Animated.View
          style={[styles.deckFront, { backgroundColor: blockColor, opacity: pulse }]}
        />
      </View>

      {/* Latest Briefing 2-Column Masonry Grid */}
      <View style={styles.masonryGrid}>
        <View style={styles.masonryCol}>
          <Animated.View
            style={[styles.masonryBlock, { height: 210, backgroundColor: blockColor, opacity: pulse }]}
          />
          <Animated.View
            style={[styles.masonryBlock, { height: 165, backgroundColor: blockColor, opacity: pulse }]}
          />
        </View>
        <View style={styles.masonryCol}>
          <Animated.View
            style={[styles.masonryBlock, { height: 175, backgroundColor: blockColor, opacity: pulse }]}
          />
          <Animated.View
            style={[styles.masonryBlock, { height: 205, backgroundColor: blockColor, opacity: pulse }]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 16,
  },
  masonryGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  masonryCol: {
    flex: 1,
    gap: 12,
  },
  masonryBlock: {
    borderRadius: 18,
    width: '100%',
  },
  articleWrap: {
    paddingVertical: 10,
    gap: 12,
  },
  articleLine: {
    height: 14,
    borderRadius: 7,
  },
  carouselRow: {
    flexDirection: 'row',
    gap: 12,
    overflow: 'hidden',
  },
  carouselCard: {
    height: 220,
    borderRadius: 22,
  },
  deckSkeletonWrap: {
    height: 276,
    justifyContent: 'center',
  },
  deckFront: {
    width: '78%',
    height: 270,
    borderRadius: 24,
  },
  deckBack1: {
    position: 'absolute',
    left: 24,
    width: '78%',
    height: 254,
    borderRadius: 24,
  },
  deckBack2: {
    position: 'absolute',
    left: 48,
    width: '78%',
    height: 238,
    borderRadius: 24,
  },
  briefCard: {
    height: 92,
    borderRadius: 22,
  },
  listCard: {
    height: 104,
    borderRadius: 18,
  },
});
