import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { PostItem } from '../types/models';
import { formatRelativeTime, resolveMediaUrl } from '../services/api';
import { FadeImage } from '../components/FadeImage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface VisualStoryGroup {
  id: string;
  title: string;
  coverImage: string | null;
  slides: PostItem[];
}

interface StoryViewerModalProps {
  visible: boolean;
  group: VisualStoryGroup | null;
  baseUrl: string;
  onClose: () => void;
  onOpenArticle: (post: PostItem) => void;
}

export function StoryViewerModal({
  visible,
  group,
  baseUrl,
  onClose,
  onOpenArticle,
}: StoryViewerModalProps) {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setSlideIdx(0);
  }, [group]);

  if (!group || group.slides.length === 0) return null;
  const slide = group.slides[slideIdx] || group.slides[0];
  const imgUri = resolveMediaUrl(slide.imageUrl, baseUrl);

  const goNext = () => {
    if (slideIdx < group.slides.length - 1) setSlideIdx((i) => i + 1);
    else onClose();
  };

  const goPrev = () => {
    if (slideIdx > 0) setSlideIdx((i) => i - 1);
  };

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.container}>
        {imgUri ? (
          <FadeImage uri={imgUri} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
        ) : null}
        <LinearGradient
          colors={['rgba(4,9,20,0.72)', 'rgba(4,9,20,0.2)', 'rgba(4,9,20,0.92)']}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Progress Bars */}
        <View style={styles.topArea}>
          <View style={styles.progressRow}>
            {group.slides.map((s, idx) => (
              <View key={String(s.id)} style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: idx <= slideIdx ? '100%' : '0%' },
                  ]}
                />
              </View>
            ))}
          </View>

          <View style={styles.headerRow}>
            <View style={styles.groupBadge}>
              <Text style={styles.groupTitle}>{group.title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tap Left/Right Navigation */}
        <View style={styles.tapZones}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={goPrev} />
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={goNext} />
        </View>

        {/* Bottom Story Content */}
        <View style={styles.bottomArea}>
          <Text style={styles.metaText}>
            {slide.category.toUpperCase()} • {formatRelativeTime(slide.publishedAt)}
          </Text>
          <Text style={styles.headline}>{slide.title}</Text>
          {slide.excerpt ? (
            <Text style={styles.excerpt} numberOfLines={3}>
              {slide.excerpt}
            </Text>
          ) : null}

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => {
              onClose();
              onOpenArticle(slide);
            }}
            style={styles.readBtn}
          >
            <Text style={styles.readBtnText}>Read Full Story</Text>
            <Ionicons name="arrow-forward" size={16} color="#042F2E" />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#040914' },
  topArea: { paddingTop: 48, paddingHorizontal: 14, zIndex: 10 },
  progressRow: { flexDirection: 'row', gap: 5, marginBottom: 12 },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.28)',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#FFFFFF' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  groupBadge: {
    backgroundColor: 'rgba(20, 184, 166, 0.25)',
    borderColor: 'rgba(204, 251, 241, 0.35)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  groupTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  closeBtn: { padding: 4 },
  tapZones: {
    position: 'absolute',
    top: 110,
    bottom: 220,
    left: 0,
    width: SCREEN_WIDTH,
    flexDirection: 'row',
    zIndex: 5,
  },
  bottomArea: {
    position: 'absolute',
    bottom: 36,
    left: 16,
    right: 16,
    zIndex: 10,
    gap: 8,
  },
  metaText: { color: '#D9F99D', fontSize: 11.5, fontWeight: '800', letterSpacing: 0.8 },
  headline: { color: '#FFFFFF', fontSize: 21, fontWeight: '900', lineHeight: 27 },
  excerpt: { color: 'rgba(255,255,255,0.82)', fontSize: 13.5, lineHeight: 19 },
  readBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#D9F99D',
    paddingVertical: 12,
    borderRadius: 14,
  },
  readBtnText: { color: '#042F2E', fontSize: 14, fontWeight: '800' },
});
