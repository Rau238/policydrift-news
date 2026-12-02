import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { BrandLogo } from '../components/BrandLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const logoScale = useRef(new Animated.Value(0.84)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.92)).current;
  const containerOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 56,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 950,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.92,
          duration: 950,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    const timer = setTimeout(() => {
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }).start(() => onFinish());
    }, 1250);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, [containerOpacity, logoOpacity, logoScale, onFinish, pulseAnim]);

  return (
    <Animated.View style={[styles.root, { opacity: containerOpacity }]}>
      <LinearGradient
        colors={['#021716', '#042F2E', '#031A19']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.container}
      >
        <Animated.View style={[styles.glowRing, { transform: [{ scale: pulseAnim }] }]} />

        <Animated.View
          style={[
            styles.brandBox,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <BrandLogo size={96} />
          <Text style={styles.title}>
            NewsFree<Text style={styles.titleAccent}>365</Text>
          </Text>
          <Text style={styles.tagline}>GLOBAL NEWS • MARKETS • SPORTS</Text>
        </Animated.View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  glowRing: {
    position: 'absolute',
    width: 224,
    height: 224,
    borderRadius: 112,
    backgroundColor: 'rgba(20, 184, 166, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(217, 249, 157, 0.16)',
  },
  brandBox: {
    alignItems: 'center',
  },
  title: {
    marginTop: 22,
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  titleAccent: {
    color: '#D9F99D',
  },
  tagline: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
    color: 'rgba(204, 251, 241, 0.78)',
  },
});
