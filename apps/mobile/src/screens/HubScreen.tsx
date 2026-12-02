import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppThemeColors } from '../theme/theme';
import { checkApiHealth } from '../services/api';
import { DynamicHeader } from '../components/DynamicHeader';
import { LegalPageKey } from './LegalModal';
import { TrendingSectionTab } from './TrendingIndiaModal';

interface HubScreenProps {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarkCount: number;
  onSaveBaseUrl: (url: string) => void;
  onToggleTheme: () => void;
  onOpenLegal?: (page: LegalPageKey) => void;
  onOpenCalendar?: () => void;
  onOpenTrendingSection?: (sec: TrendingSectionTab) => void;
  onClearBookmarks?: () => void;
}

export function HubScreen({
  theme,
  baseUrl,
  bookmarkCount,
  onSaveBaseUrl,
  onToggleTheme,
  onOpenLegal,
  onOpenCalendar,
  onOpenTrendingSection,
  onClearBookmarks,
}: HubScreenProps) {
  const [urlInput, setUrlInput] = useState(baseUrl);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  // Preference switches
  const [breakingPush, setBreakingPush] = useState(true);
  const [marketAlerts, setMarketAlerts] = useState(true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [dataSaver, setDataSaver] = useState(false);

  useEffect(() => {
    setUrlInput(baseUrl);
    checkApiHealth(baseUrl).then(setApiOnline);

    AsyncStorage.getItem('nf365_push_breaking').then((v) => {
      if (v !== null) setBreakingPush(v === 'true');
    });
    AsyncStorage.getItem('nf365_market_alerts').then((v) => {
      if (v !== null) setMarketAlerts(v === 'true');
    });
    AsyncStorage.getItem('nf365_cookie_analytics').then((v) => {
      if (v !== null) setAnalyticsEnabled(v === 'true');
    });
    AsyncStorage.getItem('nf365_data_saver').then((v) => {
      if (v !== null) setDataSaver(v === 'true');
    });
  }, [baseUrl]);

  const handleSave = async () => {
    const cleaned = urlInput.trim() || 'http://192.168.1.7:4001';
    onSaveBaseUrl(cleaned);
    const ok = await checkApiHealth(cleaned);
    setApiOnline(ok);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleResetDefaultUrl = () => {
    const def = 'http://192.168.1.7:4001';
    setUrlInput(def);
    onSaveBaseUrl(def);
    checkApiHealth(def).then(setApiOnline);
  };

  const toggleBreakingPush = (val: boolean) => {
    setBreakingPush(val);
    AsyncStorage.setItem('nf365_push_breaking', String(val)).catch(() => {});
  };

  const toggleMarketAlerts = (val: boolean) => {
    setMarketAlerts(val);
    AsyncStorage.setItem('nf365_market_alerts', String(val)).catch(() => {});
  };

  const toggleAnalytics = (val: boolean) => {
    setAnalyticsEnabled(val);
    AsyncStorage.setItem('nf365_cookie_analytics', String(val)).catch(() => {});
  };

  const toggleDataSaver = (val: boolean) => {
    setDataSaver(val);
    AsyncStorage.setItem('nf365_data_saver', String(val)).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <DynamicHeader
        theme={theme}
        title="Settings & Standards"
        subtitle="Full Preferences & Trust Registry"
        icon="settings-outline"
        onToggleTheme={onToggleTheme}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Top Quick Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.statValue, { color: theme.primary }]}>{bookmarkCount}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Saved Stories</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text
              style={[
                styles.statValue,
                {
                  color:
                    apiOnline === null
                      ? theme.textMuted
                      : apiOnline
                      ? theme.success
                      : theme.danger,
                },
              ]}
            >
              {apiOnline === null ? '...' : apiOnline ? 'Online' : 'Offline'}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>16 Desks API</Text>
          </View>
        </View>

        {/* Content & Reading Preferences */}
        <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="notifications-outline" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Newsroom & Alerts</Text>
          </View>

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.switchTitle, { color: theme.text }]}>Breaking News Priority</Text>
              <Text style={[styles.switchSub, { color: theme.textMuted }]}>
                Real-time flash alerts from verified global RSS wires.
              </Text>
            </View>
            <Switch value={breakingPush} onValueChange={toggleBreakingPush} />
          </View>

          <View style={[styles.switchRow, { borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 12 }]}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.switchTitle, { color: theme.text }]}>Market Quotes Live Ticker</Text>
              <Text style={[styles.switchSub, { color: theme.textMuted }]}>
                Live rates for S&P 500, Nifty 50, Sensex, Gold & Crude.
              </Text>
            </View>
            <Switch value={marketAlerts} onValueChange={toggleMarketAlerts} />
          </View>

          <View style={[styles.switchRow, { borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 12 }]}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.switchTitle, { color: theme.text }]}>Data Saver Mode</Text>
              <Text style={[styles.switchSub, { color: theme.textMuted }]}>
                Optimize news images for lower bandwidth usage.
              </Text>
            </View>
            <Switch value={dataSaver} onValueChange={toggleDataSaver} />
          </View>
        </View>

        {/* Quick Tools & Shortcuts */}
        <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.isDark ? 'rgba(20, 184, 166, 0.28)' : 'rgba(13, 148, 136, 0.2)' }]}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="apps-outline" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Explore & Tools</Text>
          </View>

          <View style={{ gap: 8, marginTop: 6 }}>
            <TouchableOpacity
              onPress={() => onOpenCalendar?.()}
              style={[styles.menuRow, { backgroundColor: theme.background }]}
            >
              <Ionicons name="calendar-outline" size={19} color="#FF9100" />
              <Text style={[styles.menuRowText, { color: theme.text }]}>Economic Calendar</Text>
              <Ionicons name="chevron-forward" size={17} color={theme.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onOpenTrendingSection?.('quiz')}
              style={[styles.menuRow, { backgroundColor: theme.background }]}
            >
              <Ionicons name="help-circle-outline" size={19} color="#FF9100" />
              <Text style={[styles.menuRowText, { color: theme.text }]}>Trending News Quiz</Text>
              <Ionicons name="chevron-forward" size={17} color={theme.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onOpenTrendingSection?.('trending-india')}
              style={[styles.menuRow, { backgroundColor: theme.background }]}
            >
              <Ionicons name="flag-outline" size={19} color="#FF9100" />
              <Text style={[styles.menuRowText, { color: theme.text }]}>Trending India Desk</Text>
              <Ionicons name="chevron-forward" size={17} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Editorial Standards & Legal Registry */}
        <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.isDark ? 'rgba(20, 184, 166, 0.28)' : 'rgba(13, 148, 136, 0.2)' }]}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="shield-checkmark-outline" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Editorial Standards & Legal</Text>
          </View>
          <Text style={[styles.sectionDesc, { color: theme.textMuted }]}>
            Transparent, primary-source journalism adhering to global press standards.
          </Text>

          <View style={{ gap: 8 }}>
            {[
              { key: 'editorial' as LegalPageKey, label: 'Editorial Standards & Primary Sources', icon: 'newspaper-outline' },
              { key: 'privacy' as LegalPageKey, label: 'Privacy Standards & Data Protection', icon: 'lock-closed-outline' },
              { key: 'terms' as LegalPageKey, label: 'Terms of Use & Attribution', icon: 'document-text-outline' },
              { key: 'cookies' as LegalPageKey, label: 'Cookie & Storage Settings', icon: 'options-outline' },
            ].map((item) => (
              <TouchableOpacity
                key={item.key}
                onPress={() => onOpenLegal?.(item.key)}
                style={[styles.menuRow, { backgroundColor: theme.background }]}
              >
                <Ionicons name={item.icon} size={18} color={theme.primary} />
                <Text style={[styles.menuRowText, { color: theme.text }]}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Server & Network Configuration */}
        <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="server-outline" size={20} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Newsroom API Server</Text>
          </View>
          <Text style={[styles.sectionDesc, { color: theme.textMuted }]}>
            Target backend for feed aggregation and 16 operational desks.
          </Text>
          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="http://192.168.1.7:4001"
            placeholderTextColor={theme.textSubtle}
            style={[
              styles.input,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleSave}
              style={[styles.primaryBtn, { flex: 1, backgroundColor: theme.primary }]}
            >
              <Text style={styles.primaryBtnText}>
                {savedNotice ? 'Verified ✓' : 'Save & Test'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleResetDefaultUrl}
              style={[
                styles.primaryBtn,
                { backgroundColor: theme.surfaceAlt, borderWidth: 1, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.primaryBtnText, { color: theme.text }]}>Reset</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Saved Bookmarks Clearing */}
        {bookmarkCount > 0 && onClearBookmarks && (
          <TouchableOpacity
            onPress={() => {
              Alert.alert('Clear Bookmarks', 'Are you sure you want to remove all saved stories?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear All', style: 'destructive', onPress: onClearBookmarks },
              ]);
            }}
            style={[styles.clearBtn, { borderColor: theme.danger }]}
          >
            <Ionicons name="trash-outline" size={17} color={theme.danger} />
            <Text style={[styles.clearBtnText, { color: theme.danger }]}>Clear Saved Stories ({bookmarkCount})</Text>
          </TouchableOpacity>
        )}

        {/* App Footer Branding */}
        <View style={styles.footerWrap}>
          <Text style={styles.footerTitle}>NewsFree365 Global Edition</Text>
          <Text style={styles.footerSubtitle}>
            Clear, verified reporting. Every report links directly to primary sources.
          </Text>
          <Text style={styles.footerSub}>
            16 Desks Operational • DLF Cyber City, Gurugram, India
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 16,
    paddingBottom: 120,
    gap: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sectionDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  actionBtn: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  switchSub: {
    fontSize: 12,
    lineHeight: 16,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 10,
  },
  menuRowText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
  },
  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  primaryBtn: {
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  footerWrap: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    gap: 4,
  },
  footerTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  footerSubtitle: {
    color: '#CCFBF1',
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 8,
    lineHeight: 16,
  },
  footerSub: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 11,
    marginTop: 4,
  },
});
