import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { fetchPopularPosts, fetchTrendingIndia, fetchTrendingPosts, formatRelativeTime } from '../services/api';
import { SkeletonLoader } from '../components/SkeletonLoader';

export type TrendingSectionTab = 'trending-india' | 'quiz' | 'top-trending' | 'most-popular';

interface TrendingIndiaModalProps {
  visible: boolean;
  initialTab?: TrendingSectionTab;
  theme: AppThemeColors;
  baseUrl: string;
  onClose: () => void;
  onOpenArticle: (post: PostItem) => void;
}

const QUIZ_QUESTIONS = [
  {
    q: 'Which desk covers RBI policy, repo rates, and banking sector updates on NewsFree365?',
    options: ['Banking & Economics', 'Auto', 'Entertainment', 'Sports'],
    answer: 0,
  },
  {
    q: 'How many Global Coverage Desks are operational live on NewsFree365?',
    options: ['8 Desks', '12 Desks', '16 Desks', '24 Desks'],
    answer: 2,
  },
  {
    q: 'Every report on NewsFree365 links directly to:',
    options: ['Anonymous blogs', 'Primary sources', 'Social rumors', 'Paywalled forums'],
    answer: 1,
  },
];

export function TrendingIndiaModal({
  visible,
  initialTab = 'trending-india',
  theme,
  baseUrl,
  onClose,
  onOpenArticle,
}: TrendingIndiaModalProps) {
  const [activeTab, setActiveTab] = useState<TrendingSectionTab>(initialTab);
  const [indiaPosts, setIndiaPosts] = useState<PostItem[]>([]);
  const [trendingPosts, setTrendingPosts] = useState<PostItem[]>([]);
  const [popularPosts, setPopularPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    Promise.all([
      fetchTrendingIndia(baseUrl, 20),
      fetchTrendingPosts(baseUrl, 15),
      fetchPopularPosts(baseUrl, 15),
    ])
      .then(([india, trending, popular]) => {
        setIndiaPosts(india);
        setTrendingPosts(trending);
        setPopularPosts(popular);
      })
      .finally(() => setLoading(false));
  }, [visible, baseUrl]);

  const tabs: { key: TrendingSectionTab; label: string; icon: string }[] = [
    { key: 'trending-india', label: 'Trending India', icon: 'flag-outline' },
    { key: 'quiz', label: 'Trending Quiz', icon: 'help-circle-outline' },
    { key: 'top-trending', label: 'Top Trending', icon: 'flame-outline' },
    { key: 'most-popular', label: 'Most Popular', icon: 'star-outline' },
  ];

  const activePosts =
    activeTab === 'trending-india'
      ? indiaPosts
      : activeTab === 'top-trending'
      ? trendingPosts
      : popularPosts;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <View style={styles.headerLeft}>
            <Ionicons name="flame" size={20} color="#FF9100" />
            <Text style={[styles.headerTitle, { color: theme.text }]}>Trending & Quiz</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.tabBar, { borderBottomColor: theme.border }]}
          contentContainerStyle={styles.tabBarContent}
        >
          {tabs.map((t) => {
            const active = t.key === activeTab;
            return (
              <TouchableOpacity
                key={t.key}
                onPress={() => setActiveTab(t.key)}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: active ? theme.primarySoft : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name={t.icon}
                  size={15}
                  color={active ? theme.primary : theme.textMuted}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? theme.primary : theme.textMuted },
                  ]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView contentContainerStyle={styles.content}>
          {activeTab === 'quiz' ? (
            <View style={{ gap: 14 }}>
              <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
                Test your awareness of today's top stories and NewsFree365 desks.
              </Text>
              {QUIZ_QUESTIONS.map((item, qIdx) => {
                const picked = selectedAnswers[qIdx];
                return (
                  <View
                    key={qIdx}
                    style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <Text style={[styles.quizQ, { color: theme.text }]}>
                      {qIdx + 1}. {item.q}
                    </Text>
                    <View style={{ gap: 8, marginTop: 10 }}>
                      {item.options.map((opt, oIdx) => {
                        const isSelected = picked === oIdx;
                        const isCorrect = item.answer === oIdx;
                        let bg = theme.background;
                        let border = theme.border;
                        if (picked !== undefined) {
                          if (isCorrect) {
                            bg = 'rgba(16, 185, 129, 0.14)';
                            border = '#10B981';
                          } else if (isSelected) {
                            bg = 'rgba(239, 68, 68, 0.14)';
                            border = '#EF4444';
                          }
                        }
                        return (
                          <TouchableOpacity
                            key={oIdx}
                            onPress={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                            }
                            style={[styles.optionBtn, { backgroundColor: bg, borderColor: border }]}
                          >
                            <Text style={[styles.optionText, { color: theme.text }]}>{opt}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </View>
          ) : loading ? (
            <SkeletonLoader theme={theme} variant="ranked" />
          ) : (
            <View style={{ gap: 12 }}>
              {activePosts.map((post, idx) => (
                <TouchableOpacity
                  key={String(post.id)}
                  onPress={() => onOpenArticle(post)}
                  style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <View style={styles.postMeta}>
                    <Text style={[styles.rankBadge, { color: '#FF9100' }]}>#{idx + 1}</Text>
                    <Text style={[styles.catBadge, { color: theme.primary }]}>
                      {post.category}
                    </Text>
                    <Text style={[styles.timeText, { color: theme.textSubtle }]}>
                      {formatRelativeTime(post.publishedAt)}
                    </Text>
                  </View>
                  <Text style={[styles.postTitle, { color: theme.text }]} numberOfLines={2}>
                    {post.title}
                  </Text>
                  {post.excerpt ? (
                    <Text style={[styles.postExcerpt, { color: theme.textMuted }]} numberOfLines={2}>
                      {post.excerpt}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  closeBtn: { padding: 4 },
  tabBar: { maxHeight: 54, borderBottomWidth: 1 },
  tabBarContent: { paddingHorizontal: 14, alignItems: 'center', gap: 8 },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabLabel: { fontSize: 13, fontWeight: '600' },
  content: { padding: 16, paddingBottom: 40 },
  sectionSub: { fontSize: 13.5, lineHeight: 19 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  quizQ: { fontSize: 15, fontWeight: '700', lineHeight: 21 },
  optionBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionText: { fontSize: 14, fontWeight: '500' },
  postMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  rankBadge: { fontSize: 13, fontWeight: '800' },
  catBadge: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  timeText: { fontSize: 12, marginLeft: 'auto' },
  postTitle: { fontSize: 15.5, fontWeight: '700', lineHeight: 21 },
  postExcerpt: { fontSize: 13, lineHeight: 18, marginTop: 4 },
});
