import { useVideoPlayer, VideoView } from 'expo-video';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

export type VideoProps = {
  source: { uri: string } | string | number | null;
  style?: StyleProp<ViewStyle>;
  nativeControls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
};

export function Video({
  source,
  style,
  nativeControls = true,
  autoPlay = false,
  loop = false,
}: VideoProps) {
  const player = useVideoPlayer(source as any, (p) => {
    p.loop = !!loop;
    if (autoPlay) p.play();
  });

  const flattened = StyleSheet.flatten(style as any) || {};
  const borderRadius = (flattened as ViewStyle).borderRadius || 0;

  return (
    <View style={style}>
      <VideoView
        player={player}
        nativeControls={nativeControls}
        style={{ width: '100%', height: '100%', borderRadius }}
      />
    </View>
  );
}

export default Video;
