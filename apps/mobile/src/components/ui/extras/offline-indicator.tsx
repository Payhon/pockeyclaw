import React from 'react';
import { View } from 'react-native';

import { Button } from '../core/button';
import { Text } from '../core/text';
import { WifiOff } from '../icons';

type OfflineIndicatorProps = {
  onRetry: () => void;
};

/**
 * OfflineIndicator component that displays when the device is offline
 * Shows a clear message and retry button for network connectivity issues
 */
export function OfflineIndicator({ onRetry }: OfflineIndicatorProps) {
  return (
    <View
      className="flex-1 items-center justify-center px-6"
      accessibilityRole="text"
      accessibilityLabel="No internet connection. Please check your network connection and try again."
    >
      <View className="items-center gap-4">
        <WifiOff
          width={64}
          height={64}
          color="#9CA3AF"
          accessibilityRole="image"
          accessibilityLabel="No connection icon"
        />

        <View className="items-center gap-2">
          <Text className="text-center text-xl font-semibold text-neutral-900 dark:text-neutral-100">
            No Internet Connection
          </Text>

          <Text className="max-w-sm text-center text-base text-neutral-600 dark:text-neutral-400">
            An internet connection is required to use this feature. Please check
            your connection and try again.
          </Text>
        </View>

        <Button
          label="Retry"
          onPress={onRetry}
          variant="outline"
          size="default"
          testID="offline-retry-button"
          accessibilityLabel="Retry connecting to the internet"
          accessibilityHint="Tap to check network connection again"
        />
      </View>
    </View>
  );
}
