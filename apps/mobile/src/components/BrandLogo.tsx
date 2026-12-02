import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface BrandLogoProps {
  size?: number;
}

/**
 * Official NewsFree365 circular mark — bold italic hash (#) on deep teal gradient,
 * matching frontend/components/BrandMark.tsx and public/images/brand-logo.svg.
 */
export function BrandLogo({ size = 84 }: BrandLogoProps) {
  const ringInset = Math.max(3, Math.round(size * 0.055));
  const barThickness = Math.max(4, Math.round(size * 0.095));
  const verticalLen = Math.round(size * 0.56);
  const horizontalLen = Math.round(size * 0.54);
  const offset = Math.round(size * 0.125);
  const barRadius = Math.max(2, Math.round(barThickness * 0.3));

  return (
    <View
      style={[
        styles.outerShadow,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <LinearGradient
        colors={['#0F9F8F', '#0F766E', '#031F1D']}
        start={{ x: 0.1, y: 0.05 }}
        end={{ x: 0.92, y: 0.96 }}
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      >
        <View
          style={[
            styles.innerRing,
            {
              top: ringInset,
              right: ringInset,
              bottom: ringInset,
              left: ringInset,
              borderRadius: size / 2,
            },
          ]}
        />
        <View style={[styles.hashWrap, { transform: [{ rotate: '-8deg' }] }]}>
          <View
            style={[
              styles.bar,
              {
                width: barThickness,
                height: verticalLen,
                borderRadius: barRadius,
                transform: [{ translateX: -offset }],
              },
            ]}
          />
          <View
            style={[
              styles.bar,
              {
                width: barThickness,
                height: verticalLen,
                borderRadius: barRadius,
                transform: [{ translateX: offset }],
              },
            ]}
          />
          <View
            style={[
              styles.bar,
              {
                width: horizontalLen,
                height: barThickness,
                borderRadius: barRadius,
                transform: [{ translateY: -offset }],
              },
            ]}
          />
          <View
            style={[
              styles.bar,
              {
                width: horizontalLen,
                height: barThickness,
                borderRadius: barRadius,
                transform: [{ translateY: offset }],
              },
            ]}
          />
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outerShadow: {
    shadowColor: '#042F2E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 12,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    overflow: 'hidden',
  },
  innerRing: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(204, 251, 241, 0.22)',
  },
  hashWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
});
