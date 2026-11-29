import React, { useRef } from 'react';
import { Animated, ImageStyle, StyleProp, StyleSheet, View } from 'react-native';

interface FadeImageProps {
  uri: string;
  style?: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
}

export function FadeImage({ uri, style, resizeMode = 'cover' }: FadeImageProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  const onLoad = () => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={[styles.wrap, style]}>
      <Animated.Image
        source={{ uri }}
        blurRadius={14}
        resizeMode={resizeMode}
        style={[StyleSheet.absoluteFillObject, styles.blurLayer]}
      />
      <Animated.Image
        source={{ uri }}
        onLoad={onLoad}
        resizeMode={resizeMode}
        style={[StyleSheet.absoluteFillObject, { opacity }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#1E293B',
  },
  blurLayer: {
    opacity: 0.75,
  },
});
