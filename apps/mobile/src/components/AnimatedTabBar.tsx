import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { AppThemeColors } from '../theme/theme';

export interface TabNavItem<T extends string> {
  key: T;
  label: string;
  icon: string;
}

interface AnimatedTabBarProps<T extends string> {
  items: TabNavItem<T>[];
  activeKey: T;
  theme: AppThemeColors;
  onSelect: (key: T) => void;
}

export function AnimatedTabBar<T extends string>({
  items,
  activeKey,
  theme,
  onSelect,
}: AnimatedTabBarProps<T>) {
  const animValues = useRef(
    items.reduce((acc, item) => {
      acc[item.key] = new Animated.Value(item.key === activeKey ? 1 : 0);
      return acc;
    }, {} as Record<string, Animated.Value>)
  ).current;

  useEffect(() => {
    const animations = items.map((item) =>
      Animated.spring(animValues[item.key], {
        toValue: item.key === activeKey ? 1 : 0,
        tension: 65,
        friction: 9,
        useNativeDriver: false,
      })
    );
    Animated.parallel(animations).start();
  }, [activeKey, animValues, items]);

  return (
    <View style={styles.outer}>
      <LinearGradient
        colors={
          theme.isDark
            ? ['rgba(15, 23, 42, 0.96)', 'rgba(11, 17, 32, 0.99)']
            : ['rgba(255, 255, 255, 0.96)', 'rgba(248, 250, 252, 0.99)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[
          styles.bar,
          {
            borderColor: theme.isDark
              ? 'rgba(255, 255, 255, 0.18)'
              : 'rgba(255, 255, 255, 0.65)',
          },
        ]}
      >
        {items.map((item) => {
          const active = item.key === activeKey;
          const anim = animValues[item.key];

          const translateY = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -14],
          });

          const circleScale = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0.88, 1.06],
          });

          const labelScale = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0.95, 1.05],
          });

          const indicatorWidth = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 26],
          });

          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.85}
              onPress={() => onSelect(item.key)}
              style={styles.tabBtn}
            >
              <Animated.View
                style={[
                  active ? styles.iconWrap : styles.iconWrapInactive,
                  {
                    transform: [{ translateY }, { scale: circleScale }],
                    shadowOpacity: active ? 0.55 : 0,
                    elevation: active ? 8 : 0,
                  },
                ]}
              >
                {active ? (
                  <LinearGradient
                    colors={['#FF9100', '#F97316', '#EA580C']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradCircle}
                  >
                    <Ionicons name={item.icon} size={18} color="#FFFFFF" />
                  </LinearGradient>
                ) : (
                  <Ionicons
                    name={`${item.icon}-outline`}
                    size={18}
                    color={theme.isDark ? '#CBD5E1' : '#334155'}
                  />
                )}
              </Animated.View>

              <Animated.Text
                style={[
                  styles.label,
                  {
                    color: active
                      ? theme.isDark
                        ? '#FF9100'
                        : '#EA580C'
                      : theme.isDark
                      ? '#CBD5E1'
                      : '#334155',
                    fontWeight: active ? '800' : '600',
                    transform: [{ scale: labelScale }],
                  },
                ]}
                numberOfLines={1}
              >
                {item.label}
              </Animated.Text>

              <Animated.View
                style={[
                  styles.indicator,
                  {
                    width: indicatorWidth,
                    opacity: anim,
                  },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    bottom: 12,
    left: 28,
    right: 28,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  tabBtn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 9,
  },
  iconWrapInactive: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
    shadowColor: '#FF9100',
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  gradCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.1,
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FF9100',
  },
});
