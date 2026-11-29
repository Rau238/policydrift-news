import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { AppThemeColors } from '../theme/theme';

interface SkeletonLoaderProps {
  theme: AppThemeColors;
  variant?: 'home' | 'list';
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

  if (variant === 'list') {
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

      {/* 4x2 Category Grid Skeleton */}
      <View style={styles.gridRow}>
        {[0, 1, 2, 3].map((i) => (
          <View key={`r1-${i}`} style={styles.gridItem}>
            <Animated.View
              style={[styles.circle, { backgroundColor: blockColor, opacity: pulse }]}
            />
            <Animated.View
              style={[styles.labelBar, { backgroundColor: blockColor, opacity: pulse }]}
            />
          </View>
        ))}
      </View>
      <View style={styles.gridRow}>
        {[0, 1, 2, 3].map((i) => (
          <View key={`r2-${i}`} style={styles.gridItem}>
            <Animated.View
              style={[styles.circle, { backgroundColor: blockColor, opacity: pulse }]}
            />
            <Animated.View
              style={[styles.labelBar, { backgroundColor: blockColor, opacity: pulse }]}
            />
          </View>
        ))}
      </View>

      {/* Stacked Briefing Skeleton */}
      <Animated.View
        style={[styles.briefCard, { backgroundColor: blockColor, opacity: pulse }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 16,
  },
  deckSkeletonWrap: {
    height: 296,
    justifyContent: 'center',
  },
  deckFront: {
    width: '78%',
    height: 290,
    borderRadius: 24,
  },
  deckBack1: {
    position: 'absolute',
    left: 24,
    width: '78%',
    height: 274,
    borderRadius: 24,
  },
  deckBack2: {
    position: 'absolute',
    left: 48,
    width: '78%',
    height: 258,
    borderRadius: 24,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  gridItem: {
    alignItems: 'center',
    gap: 8,
  },
  circle: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  labelBar: {
    width: 42,
    height: 10,
    borderRadius: 5,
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
