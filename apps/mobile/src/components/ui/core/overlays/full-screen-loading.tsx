import type React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

/**
 * A simple full-screen loading indicator.
 */
export function FullScreenLoading(): React.ReactElement {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator size="large" color="#888888" />{' '}
      {/* Use a theme color if available */}
      <Text className="mt-2 text-muted-foreground">Loading...</Text>
    </View>
  );
}
