import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AppThemeColors } from '../theme/theme';

interface Props {
  theme: AppThemeColors;
  baseUrl: string;
  bookmarkCount: number;
  onToggleTheme: () => void;
  onSaveBaseUrl: (url: string) => void;
}

export function HubScreen({ theme, baseUrl, bookmarkCount, onToggleTheme, onSaveBaseUrl }: Props) {
  const [draftUrl, setDraftUrl] = useState(baseUrl);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: theme.text }]}>Hub & Settings</Text>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Dark Mode</Text>
            <Text style={{ color: theme.textMuted, fontSize: 12 }}>Switch between Light and Dark theme</Text>
          </View>
          <Switch value={theme.isDark} onValueChange={onToggleTheme} trackColor={{ true: theme.primary }} />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Saved Bookmarks</Text>
        <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 4 }}>{bookmarkCount} stories saved</Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>API Base URL</Text>
        <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 4, marginBottom: 10 }}>
          Use http://192.168.1.12:4050 for local Wi-Fi testing
        </Text>
        <TextInput
          value={draftUrl}
          onChangeText={setDraftUrl}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
        />
        <TouchableOpacity
          onPress={() => onSaveBaseUrl(draftUrl.trim() || baseUrl)}
          style={[styles.saveBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={styles.saveText}>Save API URL</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 110, gap: 14 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  saveBtn: {
    marginTop: 12,
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: 'center',
  },
  saveText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
});
