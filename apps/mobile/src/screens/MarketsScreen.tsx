import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppThemeColors } from '../theme/theme';
import { MarketItem } from '../types/models';
import { fetchMarkets } from '../services/api';

interface Props {
  theme: AppThemeColors;
  baseUrl: string;
}

export function MarketsScreen({ theme, baseUrl }: Props) {
  const [items, setItems] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarkets(baseUrl)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Markets</Text>
      {loading ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {items.length === 0 ? (
            <Text style={{ color: theme.textMuted }}>No market quotes available.</Text>
          ) : (
            items.map((m, idx) => (
              <View key={`${m.symbol}-${idx}`} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View>
                  <Text style={[styles.symbol, { color: theme.text }]}>{m.symbol}</Text>
                  {!!m.name && <Text style={{ color: theme.textMuted, fontSize: 12 }}>{m.name}</Text>}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.price, { color: theme.text }]}>{m.price ?? '--'}</Text>
                  <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700' }}>
                    {m.changePercent ?? '0.00%'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 24, fontWeight: '800', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  list: { padding: 16, paddingBottom: 110, gap: 10 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  symbol: { fontSize: 15, fontWeight: '800' },
  price: { fontSize: 15, fontWeight: '700' },
});
