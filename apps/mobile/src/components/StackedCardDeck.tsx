import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { FadeImage } from './FadeImage';
import { AppThemeColors } from '../theme/theme';
import { PostItem } from '../types/models';
import { formatRelativeTime, resolveMediaUrl } from '../services/api';

interface StackedCardDeckProps {
  posts: PostItem[];
  theme: AppThemeColors;
  baseUrl: string;
  bookmarks: (string | number)[];
  onOpenArticle: (post: PostItem) => void;
  onToggleBookmark: (post: PostItem) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DECK_CARD_W = SCREEN_WIDTH - 88;
const SWIPE_THRESHOLD = 75;

export function StackedCardDeck({
  posts,
  theme,
  baseUrl,
  bookmarks,
  onOpenArticle,
  onToggleBookmark,
}: StackedCardDeckProps) {
  const [index, setIndex] = useState(0);
  const pan = useRef(new Animated.ValueXY()).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderMove: Animated.event([null, { dx: pan.x }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gesture) => {
        if (Math.abs(gesture.dx) > SWIPE_THRESHOLD) {
          const dir = gesture.dx > 0 ? 1 : -1;
          Animated.timing(pan, {
            toValue: { x: dir * SCREEN_WIDTH, y: 0 },
            duration: 180,
            useNativeDriver: false,
          }).start(() => {
            pan.setValue({ x: 0, y: 0 });
            setIndex((i) =>
              dir < 0 ? (i + 1) % posts.length : (i - 1 + posts.length) % posts.length
            );
          });
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            speed: 16,
            bounciness: 6,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  if (!posts.length) return null;

  const visible = [0, 1, 2, 3, 4]
    .map((offset) => posts[(index + offset) % posts.length])
    .filter(Boolean);

  const FAN_PRESETS = [
    { tx: 0, rot: '0deg', scale: 1, bg: theme.surface },
    { tx: -18, rot: '-4deg', scale: 0.95, bg: '#D97706' },
    { tx: 18, rot: '4deg', scale: 0.95, bg: '#0D9488' },
    { tx: -32, rot: '-8deg', scale: 0.9, bg: '#DC2626' },
    { tx: 32, rot: '8deg', scale: 0.9, bg: '#6366F1' },
  ];

  const rotate = pan.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-8deg', '0deg', '8deg'],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <View style={styles.deckWrap}>
        {visible
          .slice()
          .reverse()
          .map((item, revIdx) => {
            const depth = visible.length - 1 - revIdx;
            const isFront = depth === 0;
            const preset = FAN_PRESETS[depth] || FAN_PRESETS[0];
            const imageUri = resolveMediaUrl(item.imageUrl, baseUrl);
            const saved = bookmarks.includes(item.id);

            const cardTransform = isFront
              ? [{ translateX: pan.x }, { rotate }]
              : [
                  { translateX: preset.tx },
                  { rotate: preset.rot },
                  { scale: preset.scale },
                ];

            return (
              <Animated.View
                key={`deck-${item.id}-${depth}`}
                {...(isFront ? panResponder.panHandlers : {})}
                style={[
                  styles.card,
                  {
                    width: DECK_CARD_W,
                    backgroundColor: preset.bg,
                    borderColor: theme.border,
                    zIndex: 10 - depth,
                    transform: cardTransform,
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.94}
                  onPress={() => isFront && onOpenArticle(item)}
                  style={StyleSheet.absoluteFillObject}
                >
                  {imageUri ? (
                    <FadeImage
                      uri={imageUri}
                      style={styles.image}
                      resizeMode="cover"
                    />
                  ) : (
                    <LinearGradient
                      colors={['#FF9100', '#0D9488']}
                      style={styles.image}
                    />
                  )}

                  <LinearGradient
                    colors={['transparent', 'rgba(5, 8, 17, 0.9)']}
                    style={styles.scrim}
                  />

                  <View style={styles.topRow}>
                    <View style={styles.catPill}>
                      <Text style={styles.catText}>
                        {(item.category || 'Top Story').toUpperCase()}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => onToggleBookmark(item)}
                      style={styles.heartBtn}
                    >
                      <Ionicons
                        name={saved ? 'heart' : 'heart-outline'}
                        size={18}
                        color={saved ? '#F43F5E' : '#FFFFFF'}
                      />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.bottomContent}>
                    <Text style={styles.timeText}>
                      {formatRelativeTime(item.publishedAt)}
                    </Text>
                    <Text style={styles.title}>
                      {item.title}
                    </Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginTop: 4,
  },
  deckWrap: {
    height: 306,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    height: 292,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  scrim: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 170,
  },
  topRow: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catPill: {
    backgroundColor: '#FF9100',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  catText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  heartBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  timeText: {
    color: '#FDE68A',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
});
