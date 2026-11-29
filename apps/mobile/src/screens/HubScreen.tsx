import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { checkApiHealth } from '../services/api';
import { DynamicHeader } from '../components/DynamicHeader';

interface HubScreenProps {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarkCount: number;
  onSaveBaseUrl: (url: string) => void;
  onToggleTheme: () => void;
}

export function HubScreen({
  theme,
  baseUrl,
  bookmarkCount,
  onSaveBaseUrl,
  onToggleTheme,
}: HubScreenProps) {
  const [urlInput, setUrlInput] = useState(baseUrl);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setUrlInput(baseUrl);
    checkApiHealth(baseUrl).then(setApiOnline);
  }, [baseUrl]);

  const handleSave = async () => {
    const cleaned = urlInput.trim() || 'http://127.0.0.1:4001';
    onSaveBaseUrl(cleaned);
    const ok = await checkApiHealth(cleaned);
    setApiOnline(ok);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <View style={styles.container}>
      <DynamicHeader
        theme={theme}
        title="Settings"
        subtitle="Preferences, Saved & Server"
        icon="settings-outline"
        onToggleTheme={onToggleTheme}
      />

      <ScrollView contentContainerStyle={styles.content}>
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
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>API Status</Text>
          </View>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Appearance</Text>
          <Text style={[styles.sectionDesc, { color: theme.textMuted }]}>
            Switch between crisp editorial daylight and deep slate dark mode.
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onToggleTheme}
            style={[styles.actionBtn, { backgroundColor: theme.surfaceAlt }]}
          >
            <Text style={[styles.actionBtnText, { color: theme.text }]}>
              Current: {theme.isDark ? 'Dark Mode' : 'Light Mode'} — Tap to Switch
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Newsroom API Endpoint</Text>
          <Text style={[styles.sectionDesc, { color: theme.textMuted }]}>
            Connected to your local or production NewsFree365 backend.
          </Text>
          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="http://127.0.0.1:4001"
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
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSave}
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.primaryBtnText}>
              {savedNotice ? 'Saved & Verified ✓' : 'Save & Test Connection'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 16,
    paddingBottom: 110,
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
    padding: 18,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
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
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  actionBtn: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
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
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
