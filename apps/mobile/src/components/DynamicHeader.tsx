import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppThemeColors } from '../theme/theme';

interface DynamicHeaderProps {
  theme: AppThemeColors;
  title: string;
  subtitle?: string;
  icon?: string;
  onToggleTheme: () => void;
  rightBadge?: string;
}

export function DynamicHeader({
  theme,
  title,
  subtitle,
  icon = 'newspaper-outline',
  onToggleTheme,
  rightBadge,
}: DynamicHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <View style={[styles.iconBadge, { backgroundColor: '#FF9100' }]}>
          <Ionicons name={icon} size={18} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.brandRow}>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
              {title}
            </Text>
            {!!rightBadge && (
              <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
                <Text style={[styles.badgeText, { color: theme.primary }]}>{rightBadge}</Text>
              </View>
            )}
          </View>
          {!!subtitle && (
            <Text style={[styles.subtitle, { color: theme.textMuted }]} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onToggleTheme}
        style={[styles.themeBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
      >
        <Ionicons
          name={theme.isDark ? 'sunny-outline' : 'moon-outline'}
          size={20}
          color={theme.text}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 12,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
