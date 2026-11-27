import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { darkTheme, lightTheme } from './src/theme/theme';
import { DEFAULT_API_BASE_URL } from './src/services/api';
import { PostItem } from './src/types/models';
import { NewsScreen } from './src/screens/NewsScreen';
import { SportsScreen } from './src/screens/SportsScreen';
import { MarketsScreen } from './src/screens/MarketsScreen';
import { HubScreen } from './src/screens/HubScreen';
import { ArticleModal } from './src/screens/ArticleModal';

type TabKey = 'news' | 'sports' | 'markets' | 'hub';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [tab, setTab] = useState<TabKey>('news');
  const [baseUrl, setBaseUrl] = useState(DEFAULT_API_BASE_URL);
  const [bookmarks, setBookmarks] = useState<(string | number)[]>([]);
  const [activePost, setActivePost] = useState<PostItem | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('nf365_theme').then((v) => {
      if (v === 'dark') setIsDark(true);
    });
    AsyncStorage.getItem('nf365_api_url').then((v) => {
      if (v) setBaseUrl(v);
    });
  }, []);

  const theme = isDark ? darkTheme : lightTheme;

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    AsyncStorage.setItem('nf365_theme', next ? 'dark' : 'light');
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

  const navItems: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'news', label: 'News', icon: 'newspaper-outline' },
    { key: 'sports', label: 'Sports', icon: 'football-outline' },
    { key: 'markets', label: 'Markets', icon: 'stats-chart-outline' },
    { key: 'hub', label: 'Hub', icon: 'grid-outline' },
  ];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]} edges={['top']}>
        <StatusBar style={isDark ? 'light' : 'dark'} />

        <View style={styles.content}>
          {tab === 'news' && (
            <NewsScreen
              theme={theme}
              baseUrl={baseUrl}
              bookmarks={bookmarks}
              onToggleTheme={toggleTheme}
              onToggleBookmark={toggleBookmark}
              onOpenArticle={setActivePost}
            />
          )}
          {tab === 'sports' && (
            <SportsScreen
              theme={theme}
              baseUrl={baseUrl}
              bookmarks={bookmarks}
              onToggleBookmark={toggleBookmark}
              onOpenArticle={setActivePost}
            />
          )}
          {tab === 'markets' && <MarketsScreen theme={theme} baseUrl={baseUrl} />}
          {tab === 'hub' && (
            <HubScreen
              theme={theme}
              baseUrl={baseUrl}
              bookmarkCount={bookmarks.length}
              onToggleTheme={toggleTheme}
              onSaveBaseUrl={saveBaseUrl}
            />
          )}
        </View>

        <View style={[styles.floatingNav, { backgroundColor: theme.navBg }]}>
          {navItems.map((item) => {
            const active = tab === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => setTab(item.key)}
                style={[
                  styles.navItem,
                  active && { backgroundColor: theme.navActiveBg },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={19}
                  color={active ? theme.navActiveText : '#9CA3AF'}
                />
                {active && (
                  <Text style={[styles.navLabel, { color: theme.navActiveText }]}>{item.label}</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <ArticleModal
          post={activePost}
          baseUrl={baseUrl}
          theme={theme}
          onClose={() => setActivePost(null)}
        />
      </SafeAreaView>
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
