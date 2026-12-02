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
import { CalendarEvent, fetchCalendarEvents } from '../services/api';
import { SkeletonLoader } from '../components/SkeletonLoader';

interface CalendarModalProps {
  visible: boolean;
  theme: AppThemeColors;
  baseUrl: string;
  onClose: () => void;
}

const FILTERS = ['All', 'economy', 'holiday', 'commodity'] as const;

export function CalendarModal({ visible, theme, baseUrl, onClose }: CalendarModalProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    fetchCalendarEvents(baseUrl)
      .then(setEvents)
      .finally(() => setLoading(false));
  }, [visible, baseUrl]);

  const filtered = filter === 'All' ? events : events.filter((e) => e.type === filter);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <View style={styles.headerLeft}>
            <Ionicons name="calendar-outline" size={20} color="#FF9100" />
            <Text style={[styles.headerTitle, { color: theme.text }]}>Economic Calendar</Text>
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
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primarySoft : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? theme.primary : theme.textMuted },
                  ]}
                >
                  {f === 'All' ? 'All Events' : f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView contentContainerStyle={styles.content}>
          {loading ? (
            <SkeletonLoader theme={theme} variant="calendar" />
          ) : filtered.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Ionicons name="calendar-clear-outline" size={32} color={theme.textMuted} />
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                No calendar events available right now.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {filtered.map((ev) => (
                <View
                  key={ev.id}
                  style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <View style={styles.metaRow}>
                    <Text style={[styles.dateText, { color: theme.primary }]}>
                      {ev.flag ? `${ev.flag} ` : ''}
                      {ev.date} {ev.time ? `• ${ev.time}` : ''}
                    </Text>
                    {ev.impact ? (
                      <Text
                        style={[
                          styles.impactBadge,
                          {
                            color:
                              ev.impact === 'high'
                                ? '#EF4444'
                                : ev.impact === 'medium'
                                  ? '#F59E0B'
                                  : '#10B981',
                          },
                        ]}
                      >
                        {ev.impact.toUpperCase()}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={[styles.title, { color: theme.text }]}>{ev.title}</Text>
                  {(ev.forecast || ev.previous || ev.actual) && (
                    <Text style={[styles.stats, { color: theme.textMuted }]}>
                      {ev.actual ? `Actual: ${ev.actual}  ` : ''}
                      {ev.forecast ? `Forecast: ${ev.forecast}  ` : ''}
                      {ev.previous ? `Prev: ${ev.previous}` : ''}
                    </Text>
                  )}
                </View>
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
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  content: { padding: 16, paddingBottom: 40 },
  card: { borderRadius: 14, borderWidth: 1, padding: 14 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  dateText: { fontSize: 12, fontWeight: '700' },
  impactBadge: { fontSize: 11, fontWeight: '800' },
  title: { fontSize: 15, fontWeight: '700', lineHeight: 20 },
  stats: { fontSize: 12.5, marginTop: 6 },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: { fontSize: 14, textAlign: 'center' },
});
