import { useNetInfoInstance } from '@react-native-community/netinfo';
import type React from 'react';
import { StyleSheet, View } from 'react-native';

import { OfflineIndicator } from './offline-indicator';

type Props = { children: React.ReactNode };

export function NetworkConnectivityWrapper({ children }: Props) {
  const { netInfo, refresh } = useNetInfoInstance();
  const isOffline = netInfo.isInternetReachable === false;

  return (
    <View style={styles.container}>
      <View style={isOffline ? styles.dimmed : styles.normal}>{children}</View>

      {isOffline && (
        <View style={styles.overlay} pointerEvents="box-none">
          <OfflineIndicator onRetry={refresh} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 }, // guarantees full-screen
  normal: { flex: 1, opacity: 1 },
  dimmed: { flex: 1, opacity: 0.3 },
  overlay: {
    ...StyleSheet.absoluteFillObject, // covers the whole screen
    justifyContent: 'flex-start', // banner sits at the top
    alignItems: 'stretch',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
});
