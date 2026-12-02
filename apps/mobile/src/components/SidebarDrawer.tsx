import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppThemeColors } from '../theme/theme';
import { GLOBAL_COVERAGE_DESKS } from '../constants/desks';
import { LegalPageKey } from '../screens/LegalModal';
import { TrendingSectionTab } from '../screens/TrendingIndiaModal';
import { BrandLogo } from './BrandLogo';

interface SidebarDrawerProps {
  visible: boolean;
  theme: AppThemeColors;
  activeTab: string;
  onClose: () => void;
  onSelectTab: (tab: 'news' | 'sports' | 'markets' | 'hub') => void;
  onSelectDesk?: (deskKey: string) => void;
  onOpenTrendingSection?: (section: TrendingSectionTab) => void;
  onOpenCalendar?: () => void;
  onOpenLegal?: (page: LegalPageKey) => void;
  onToggleTheme: () => void;
}

const MENU_ITEMS: { key: 'news' | 'sports' | 'markets' | 'hub'; label: string; icon: string }[] = [
  { key: 'news', label: 'Home', icon: 'home-outline' },
  { key: 'sports', label: 'Trending', icon: 'flame-outline' },
  { key: 'markets', label: 'Categories', icon: 'apps-outline' },
  { key: 'hub', label: 'Settings', icon: 'settings-outline' },
];

export function SidebarDrawer({
  visible,
  theme,
  activeTab,
  onClose,
  onSelectTab,
  onSelectDesk,
  onOpenTrendingSection,
  onOpenCalendar,
  onOpenLegal,
  onToggleTheme,
}: SidebarDrawerProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const drawerWidth = Math.min(285, Math.round(screenWidth * 0.74));
  const topOffset = Math.max(40, Math.round(screenHeight * 0.05));
  const bottomOffset = Math.max(92, Math.round(screenHeight * 0.115));
  const drawerHeight = screenHeight - topOffset - bottomOffset;

  const [desksExpanded, setDesksExpanded] = useState(false);
  const slideX = useRef(new Animated.Value(-310)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(borderAnim, {
        toValue: 3,
        duration: 3600,
        useNativeDriver: false,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [borderAnim]);

  const animatedBorderColor = borderAnim.interpolate({
    inputRange: [0, 1, 2, 3],
    outputRange: ['#FF9100', '#0D9488', '#6366F1', '#FF9100'],
  });

  useEffect(() => {
    if (visible) {
      slideX.setValue(-310);
      Animated.spring(slideX, {
        toValue: 0,
        tension: 65,
        friction: 11,
        useNativeDriver: true,
      }).start();
    }
  }, [slideX, visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { paddingTop: topOffset }]}>
        <Animated.View
          style={[
            styles.drawerOuter,
            {
              width: drawerWidth,
              height: drawerHeight,
              transform: [{ translateX: slideX }],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.drawer,
              {
                backgroundColor: theme.surface,
                borderColor: animatedBorderColor,
              },
            ]}
          >
          <View style={styles.brandHeader}>
            <BrandLogo size={38} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.brandTitle, { color: theme.text }]}>NewsFree365</Text>
              <Text style={[styles.brandSub, { color: theme.textMuted }]}>Global Edition</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={theme.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.menuList}
            contentContainerStyle={{ paddingBottom: 32 }}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            bounces
          >
            <Text style={[styles.sectionLabel, { color: theme.textSubtle }]}>NAVIGATION</Text>
            {MENU_ITEMS.map((item) => {
              const active = item.key === activeTab;
              return (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => {
                    onSelectTab(item.key);
                    onClose();
                  }}
                  style={[
                    styles.menuItem,
                    active && { backgroundColor: theme.primarySoft },
                  ]}
                >
                  <Ionicons
                    name={item.icon}
                    size={20}
                    color={active ? '#FF9100' : theme.textMuted}
                  />
                  <Text
                    style={[
                      styles.menuText,
                      { color: active ? '#FF9100' : theme.text },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <Text style={[styles.sectionLabel, { color: theme.textSubtle, marginTop: 14 }]}>
              TRENDING & DISCOVER
            </Text>
            {[
              { key: 'trending-india' as TrendingSectionTab, label: 'Trending India', icon: 'flag-outline' },
              { key: 'quiz' as TrendingSectionTab, label: 'Trending Quiz', icon: 'help-circle-outline' },
              { key: 'top-trending' as TrendingSectionTab, label: 'Top Trending', icon: 'flame-outline' },
              { key: 'most-popular' as TrendingSectionTab, label: 'Most Popular', icon: 'star-outline' },
            ].map((item) => (
              <TouchableOpacity
                key={item.key}
                onPress={() => {
                  onOpenTrendingSection?.(item.key);
                  onClose();
                }}
                style={styles.menuItem}
              >
                <Ionicons name={item.icon} size={18} color={theme.textMuted} />
                <Text style={[styles.menuText, { color: theme.text }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              onPress={() => {
                onSelectDesk?.('All');
                onClose();
              }}
              style={styles.menuItem}
            >
              <Ionicons name="newspaper-outline" size={18} color={theme.textMuted} />
              <Text style={[styles.menuText, { color: theme.text }]}>Latest across desks</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onOpenCalendar?.();
                onClose();
              }}
              style={styles.menuItem}
            >
              <Ionicons name="calendar-outline" size={18} color={theme.textMuted} />
              <Text style={[styles.menuText, { color: theme.text }]}>Economic Calendar</Text>
            </TouchableOpacity>

            <Text style={[styles.sectionLabel, { color: theme.textSubtle, marginTop: 14 }]}>
              STANDARDS & LEGAL
            </Text>
            {(
              [
                { key: 'editorial', label: 'Editorial Standards', icon: 'shield-checkmark-outline' },
                { key: 'privacy', label: 'Privacy Standards', icon: 'lock-closed-outline' },
                { key: 'terms', label: 'Terms of Use', icon: 'document-text-outline' },
                { key: 'cookies', label: 'Cookie Settings', icon: 'options-outline' },
              ] as { key: LegalPageKey; label: string; icon: string }[]
            ).map((item) => (
              <TouchableOpacity
                key={item.key}
                onPress={() => {
                  onOpenLegal?.(item.key);
                  onClose();
                }}
                style={[styles.menuItem, { paddingVertical: 8 }]}
              >
                <Ionicons name={item.icon} size={17} color={theme.textMuted} />
                <Text style={[styles.menuText, { color: theme.text, fontSize: 13 }]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}

            <Text style={[styles.tagline, { color: theme.textSubtle }]}>
              Clear, verified reporting. Every report links directly to primary sources.
            </Text>
          </ScrollView>
          </Animated.View>
        </Animated.View>

        <Pressable style={styles.dismissArea} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingLeft: 12,
  },
  drawerOuter: {
    width: 245,
  },
  drawer: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 24,
    overflow: 'hidden',
    paddingTop: 22,
    paddingHorizontal: 14,
    paddingBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 14,
  },
  dismissArea: {
    flex: 1,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(148, 163, 184, 0.25)',
  },
  brandBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '900',
  },
  brandSub: {
    fontSize: 11,
    fontWeight: '500',
  },
  closeBtn: {
    padding: 4,
  },
  menuList: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 3,
  },
  menuText: {
    fontSize: 14,
    fontWeight: '700',
  },
  themeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  themeFooterText: {
    fontSize: 13,
    fontWeight: '700',
  },
  tagline: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 12,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
});
