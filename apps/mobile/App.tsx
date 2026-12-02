import React, { useEffect, useRef, useState } from 'react';
import { Animated, StatusBar, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { darkTheme, lightTheme } from './src/theme/theme';
import { DEFAULT_API_BASE_URL } from './src/services/api';
import { PostItem } from './src/types/models';
import { NewsScreen } from './src/screens/NewsScreen';
import { SportsScreen } from './src/screens/SportsScreen';
import { MarketsScreen } from './src/screens/MarketsScreen';
import { HubScreen } from './src/screens/HubScreen';
import { ArticleModal } from './src/screens/ArticleModal';
import { SplashScreen } from './src/screens/SplashScreen';
import { AnimatedTabBar } from './src/components/AnimatedTabBar';
import { SidebarDrawer } from './src/components/SidebarDrawer';
import { LegalModal, LegalPageKey } from './src/screens/LegalModal';
import { TrendingIndiaModal, TrendingSectionTab } from './src/screens/TrendingIndiaModal';
import { CalendarModal } from './src/screens/CalendarModal';
import LinearGradient from 'react-native-linear-gradient';

type TabKey = 'news' | 'sports' | 'markets' | 'hub';

export default function App() {
  const systemScheme = useColorScheme();
  const [themeOverride, setThemeOverride] = useState<'light' | 'dark' | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [tab, setTab] = useState<TabKey>('news');
  const [baseUrl, setBaseUrl] = useState(DEFAULT_API_BASE_URL);
  const [bookmarks, setBookmarks] = useState<(string | number)[]>([]);
  const [activePost, setActivePost] = useState<PostItem | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedDesk, setSelectedDesk] = useState<string>('All');
  const [trendingModal, setTrendingModal] = useState<{ visible: boolean; tab: TrendingSectionTab }>({
    visible: false,
    tab: 'trending-india',
  });
  const [legalPage, setLegalPage] = useState<LegalPageKey | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('nf365_api_url')
      .then((saved) => {
        if (saved) setBaseUrl(saved);
        else setBaseUrl(DEFAULT_API_BASE_URL);
      })
      .catch(() => setBaseUrl(DEFAULT_API_BASE_URL));

    AsyncStorage.getItem('nf365_theme')
      .then((v) => {
        if (v === 'dark' || v === 'light') setThemeOverride(v);
      })
      .catch(() => { });
  }, []);

  const isDark = themeOverride ? themeOverride === 'dark' : systemScheme === 'dark';
  const theme = isDark ? darkTheme : lightTheme;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  if (showSplash) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor="#041C1B" />
        <SplashScreen onFinish={() => setShowSplash(false)} />
      </SafeAreaProvider>
    );
  }

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    setThemeOverride(next);
    AsyncStorage.setItem('nf365_theme', next).catch(() => { });
  };

  const saveBaseUrl = (url: string) => {
    setBaseUrl(url);
    AsyncStorage.setItem('nf365_api_url', url);
  };

  const toggleBookmark = (post: PostItem) => {
    setBookmarks((prev) =>
      prev.includes(post.id) ? prev.filter((id) => id !== post.id) : [...prev, post.id]
    );
  };

  const navItems: { key: TabKey; label: string; icon: string }[] = [
    { key: 'news', label: 'Home', icon: 'home' },
    { key: 'sports', label: 'Trending', icon: 'flame' },
    { key: 'markets', label: 'Categories', icon: 'apps' },
    { key: 'hub', label: 'Settings', icon: 'settings' },
  ];

  const switchTab = (next: TabKey) => {
    if (next === tab) return;
    fadeAnim.setValue(0.35);
    slideAnim.setValue(10);
    setTab(next);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 70,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <SafeAreaProvider>
      <LinearGradient
        colors={
          isDark
            ? ['#050811', '#0F172A', '#1E1B4B', '#2A1806']
            : ['#FFFFFF', '#FFF3E0', '#FF9100']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.45 }}
        style={styles.root}
      >
        <SafeAreaView style={styles.root} edges={['top']}>
          <StatusBar
            barStyle={isDark ? 'light-content' : 'dark-content'}
            backgroundColor="transparent"
            translucent
          />

          <Animated.View
            style={[
              styles.content,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {tab === 'news' && (
              <NewsScreen
                theme={theme}
                baseUrl={baseUrl}
                bookmarks={bookmarks}
                selectedDesk={selectedDesk}
                onToggleTheme={toggleTheme}
                onToggleBookmark={toggleBookmark}
                onOpenArticle={setActivePost}
                onOpenMenu={() => setSidebarOpen(true)}
              />
            )}
            {tab === 'sports' && (
              <SportsScreen
                theme={theme}
                baseUrl={baseUrl}
                bookmarks={bookmarks}
                onToggleTheme={toggleTheme}
                onToggleBookmark={toggleBookmark}
                onOpenArticle={setActivePost}
              />
            )}
            {tab === 'markets' && (
              <MarketsScreen
                theme={theme}
                baseUrl={baseUrl}
                bookmarks={bookmarks}
                onToggleTheme={toggleTheme}
                onToggleBookmark={toggleBookmark}
                onOpenArticle={setActivePost}
              />
            )}
            {tab === 'hub' && (
              <HubScreen
                theme={theme}
                baseUrl={baseUrl}
                bookmarkCount={bookmarks.length}
                onToggleTheme={toggleTheme}
                onSaveBaseUrl={saveBaseUrl}
                onOpenLegal={(page) => setLegalPage(page)}
                onOpenCalendar={() => setCalendarOpen(true)}
                onOpenTrendingSection={(section) =>
                  setTrendingModal({ visible: true, tab: section })
                }
                onClearBookmarks={() => {
                  setBookmarks([]);
                }}
              />
            )}
          </Animated.View>

          <AnimatedTabBar
            items={navItems}
            activeKey={tab}
            theme={theme}
            onSelect={switchTab}
          />

          <ArticleModal
            post={activePost}
            baseUrl={baseUrl}
            theme={theme}
            bookmarked={activePost ? bookmarks.includes(activePost.id) : false}
            onToggleBookmark={toggleBookmark}
            onClose={() => setActivePost(null)}
          />
          <SidebarDrawer
            visible={sidebarOpen}
            theme={theme}
            activeTab={tab}
            onClose={() => setSidebarOpen(false)}
            onSelectTab={switchTab}
            onSelectDesk={(deskKey) => {
              setSelectedDesk(deskKey);
              switchTab('news');
            }}
            onOpenTrendingSection={(section) =>
              setTrendingModal({ visible: true, tab: section })
            }
            onOpenCalendar={() => setCalendarOpen(true)}
            onOpenLegal={(page) => setLegalPage(page)}
            onToggleTheme={toggleTheme}
          />
          <TrendingIndiaModal
            visible={trendingModal.visible}
            initialTab={trendingModal.tab}
            theme={theme}
            baseUrl={baseUrl}
            onClose={() => setTrendingModal((prev) => ({ ...prev, visible: false }))}
            onOpenArticle={(post) => {
              setTrendingModal((prev) => ({ ...prev, visible: false }));
              setActivePost(post);
            }}
          />
          <LegalModal
            visible={legalPage !== null}
            page={legalPage}
            theme={theme}
            onClose={() => setLegalPage(null)}
          />
          <CalendarModal
            visible={calendarOpen}
            theme={theme}
            baseUrl={baseUrl}
            onClose={() => setCalendarOpen(false)}
          />
        </SafeAreaView>
      </LinearGradient>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
  floatingNav: {
    position: 'absolute',
    bottom: 18,
    left: 16,
    right: 16,
    height: 62,
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
  },
  navLabel: {
    fontSize: 13,
    fontWeight: '800',
  },
});
