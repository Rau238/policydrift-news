import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppThemeColors } from '../theme/theme';

interface SidebarDrawerProps {
  visible: boolean;
  theme: AppThemeColors;
  activeTab: string;
  onClose: () => void;
  onSelectTab: (tab: 'news' | 'sports' | 'markets' | 'hub') => void;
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
  onToggleTheme,
}: SidebarDrawerProps) {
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
      <View style={styles.backdrop}>
        <Animated.View
          style={[
            styles.drawerOuter,
            { transform: [{ translateX: slideX }] },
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
            <View style={[styles.brandBadge, { backgroundColor: '#FF9100' }]}>
              <Text style={styles.brandBadgeText}>365</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.brandTitle, { color: theme.text }]}>NewsFree365</Text>
              <Text style={[styles.brandSub, { color: theme.textMuted }]}>Global Edition</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={theme.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.menuList}>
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
          </ScrollView>

          <TouchableOpacity
            onPress={onToggleTheme}
            style={[styles.themeFooter, { borderTopColor: theme.border }]}
          >
            <Ionicons
              name={theme.isDark ? 'sunny-outline' : 'moon-outline'}
              size={20}
              color="#FF9100"
            />
            <Text style={[styles.themeFooterText, { color: theme.text }]}>
              {theme.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </Text>
          </TouchableOpacity>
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
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingVertical: 24,
    paddingLeft: 12,
  },
  drawerOuter: {
    width: 245,
    height: '100%',
  },
  drawer: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 24,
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
    marginBottom: 20,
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
});
