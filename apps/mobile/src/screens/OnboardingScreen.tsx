import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppThemeColors } from '../theme/theme';

interface OnboardingScreenProps {
  theme: AppThemeColors;
  onDone: () => void;
}

const SLIDES = [
  {
    tag: 'REAL-TIME NEWSROOM',
    title: 'Breaking Stories,\nZero Noise',
    desc: 'Stay ahead with curated global headlines, deep policy analysis, and instant breaking alerts.',
    accent: '01',
  },
  {
    tag: 'SPORTS & MARKETS',
    title: 'Live Scores &\nMarket Pulse',
    desc: 'Track cricket, football, and global financial tickers in one unified, distraction-free feed.',
    accent: '02',
  },
  {
    tag: 'YOUR READING HUB',
    title: 'Save, Customize &\nRead Anywhere',
    desc: 'Bookmark stories for later, switch between crisp light and dark modes, and connect to your local server.',
    accent: '03',
  },
];

export function OnboardingScreen({ theme, onDone }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const current = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topRow}>
        <Text style={[styles.brand, { color: theme.primary }]}>NewsFree365</Text>
        <TouchableOpacity onPress={onDone} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={[styles.skip, { color: theme.textMuted }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <View style={[styles.heroCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.stepNum, { color: theme.primary }]}>{current.accent}</Text>
          <Text style={[styles.tag, { color: theme.primary, backgroundColor: theme.primarySoft }]}>
            {current.tag}
          </Text>
          <Text style={[styles.title, { color: theme.text }]}>{current.title}</Text>
          <Text style={[styles.desc, { color: theme.textMuted }]}>{current.desc}</Text>
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.dots}>
          {SLIDES.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                {
                  width: idx === step ? 24 : 8,
                  backgroundColor: idx === step ? theme.primary : theme.border,
                },
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.cta, { backgroundColor: theme.primary }]}
          onPress={() => (isLast ? onDone() : setStep((s) => s + 1))}
        >
          <Text style={styles.ctaText}>{isLast ? 'Get Started' : 'Continue'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
  brand: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  skip: {
    fontSize: 14,
    fontWeight: '600',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: 28,
    padding: 28,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 4,
  },
  stepNum: {
    fontSize: 48,
    fontWeight: '900',
    opacity: 0.22,
    marginBottom: 8,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    overflow: 'hidden',
    marginBottom: 14,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 36,
    letterSpacing: -0.6,
    marginBottom: 14,
  },
  desc: {
    fontSize: 15,
    lineHeight: 23,
  },
  bottom: {
    gap: 20,
    paddingBottom: 12,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  cta: {
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
