import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppThemeColors } from '../theme/theme';

export type LegalPageKey = 'editorial' | 'privacy' | 'terms' | 'cookies';

interface LegalModalProps {
  visible: boolean;
  page: LegalPageKey | null;
  theme: AppThemeColors;
  onClose: () => void;
}

const LEGAL_CONTENT: Record<
  Exclude<LegalPageKey, 'cookies'>,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  editorial: {
    title: 'Editorial Standards',
    subtitle: 'Clear, verified reporting. Every report links directly to primary sources.',
    sections: [
      {
        heading: 'Primary Source Verification',
        body: 'Every report published on NewsFree365 is synthesized from verified global RSS feeds, official press releases, regulatory filings, and established press agencies with direct attribution.',
      },
      {
        heading: '16 Operational Desks',
        body: 'Our coverage spans Breaking, World News, India, Sports, Business, Banking & Economics, Politics, Markets, Tech, Crypto, Entertainment, Science, Health, Auto, Startups, and All Desks Wire.',
      },
      {
        heading: 'Corrections & Transparency',
        body: 'Factual errors are corrected promptly with clear timestamps. For editorial inquiries or corrections, contact editorial@newsfree365.live.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Standards',
    subtitle: 'How NewsFree365 handles your data and reading preferences.',
    sections: [
      {
        heading: 'Data Minimization',
        body: 'We collect only the minimum technical telemetry required to deliver fast news updates, live market tickers, and your saved reading preferences.',
      },
      {
        heading: 'Local Storage & Bookmarks',
        body: 'Your theme selection, API endpoint, bookmarks, and cookie preferences are stored locally on your device.',
      },
      {
        heading: 'Privacy Contact',
        body: 'For data protection or compliance requests, reach out to privacy@newsfree365.live.',
      },
    ],
  },
  terms: {
    title: 'Terms of Use',
    subtitle: 'Guidelines for using NewsFree365 mobile and web services.',
    sections: [
      {
        heading: 'Informational Purpose',
        body: 'All news, market data, and economic commentary are provided for informational purposes only and do not constitute financial, legal, or investment advice.',
      },
      {
        heading: 'Attribution & Links',
        body: 'External primary source links remain the property of their respective publishers. Automated scraping or redistribution without permission is prohibited.',
      },
      {
        heading: 'Newsroom Operations',
        body: 'NewsFree365 News Desk & Media Operations, DLF Cyber City, Tower B, 10th Floor, Gurugram, Haryana 122002, India.',
      },
    ],
  },
};

export function LegalModal({ visible, page, theme, onClose }: LegalModalProps) {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [personalizationEnabled, setPersonalizationEnabled] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('nf365_cookie_analytics').then((v) => {
      if (v !== null) setAnalyticsEnabled(v === 'true');
    });
    AsyncStorage.getItem('nf365_cookie_personalization').then((v) => {
      if (v !== null) setPersonalizationEnabled(v === 'true');
    });
  }, []);

  const toggleAnalytics = (val: boolean) => {
    setAnalyticsEnabled(val);
    AsyncStorage.setItem('nf365_cookie_analytics', String(val)).catch(() => {});
  };

  const togglePersonalization = (val: boolean) => {
    setPersonalizationEnabled(val);
    AsyncStorage.setItem('nf365_cookie_personalization', String(val)).catch(() => {});
  };

  if (!page) return null;

  const isCookies = page === 'cookies';
  const doc = !isCookies ? LEGAL_CONTENT[page] : null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {isCookies ? 'Cookie Settings' : doc?.title}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {isCookies ? (
            <>
              <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                Manage your privacy and storage preferences on NewsFree365.
              </Text>
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.row}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>Essential Storage</Text>
                    <Text style={[styles.cardBody, { color: theme.textMuted }]}>
                      Required for theme, bookmarks, and core app navigation.
                    </Text>
                  </View>
                  <Switch value={true} disabled />
                </View>
              </View>

              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.row}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>Analytics & Performance</Text>
                    <Text style={[styles.cardBody, { color: theme.textMuted }]}>
                      Helps us improve desk loading speeds and reliability.
                    </Text>
                  </View>
                  <Switch value={analyticsEnabled} onValueChange={toggleAnalytics} />
                </View>
              </View>

              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.row}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>Desk Personalization</Text>
                    <Text style={[styles.cardBody, { color: theme.textMuted }]}>
                      Remembers your preferred news desks and trending topics.
                    </Text>
                  </View>
                  <Switch value={personalizationEnabled} onValueChange={togglePersonalization} />
                </View>
              </View>
            </>
          ) : (
            <>
              <Text style={[styles.subtitle, { color: theme.textMuted }]}>{doc?.subtitle}</Text>
              {doc?.sections.map((sec) => (
                <View
                  key={sec.heading}
                  style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <Text style={[styles.cardTitle, { color: theme.text }]}>{sec.heading}</Text>
                  <Text style={[styles.cardBody, { color: theme.textMuted }]}>{sec.body}</Text>
                </View>
              ))}
            </>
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
  headerTitle: { fontSize: 18, fontWeight: '700' },
  closeBtn: { padding: 4 },
  content: { padding: 18, gap: 14 },
  subtitle: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 6 },
  cardBody: { fontSize: 13.5, lineHeight: 20 },
});
