/**
 * Push Notifications Hook (Stub)
 *
 * This is a placeholder hook for push notifications functionality.
 * The full implementation is added by CLI when features requiring
 * push notifications are installed.
 *
 * Usage:
 * ```typescript
 * const { registerForPushNotificationsAsync, isRegistering } = usePushNotifications();
 * ```
 */

import { useCallback, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { info } from '@/core/logging';

/**
 * Custom hook for managing push notifications
 *
 * Note: This is a stub implementation. Full push notification functionality
 * is added by CLI when features are installed.
 */
export const usePushNotifications = () => {
  const [isRegistering, setIsRegistering] = useState(false);

  /**
   * Registers the device for push notifications
   * Stub - shows alert explaining feature isn't installed
   */
  const registerForPushNotificationsAsync = useCallback(async (): Promise<
    string | null
  > => {
    setIsRegistering(true);

    try {
      info('Push notifications stub - feature not installed', {
        feature: 'notifications.register',
        platform: Platform.OS,
      });

      // This is a stub - the full implementation is added via CLI
      Alert.alert(
        'Push Notifications',
        'Push notification functionality is not installed. Run `vf add push-notifications` to enable this feature.',
      );

      return null;
    } finally {
      setIsRegistering(false);
    }
  }, []);

  /**
   * Toggles push notification settings
   * Stub - no-op
   */
  const handleToggleNotifications = useCallback(async (_enabled: boolean) => {
    info('Push notifications toggle stub - feature not installed', {
      feature: 'notifications.toggle',
    });
  }, []);

  return {
    registerForPushNotificationsAsync,
    handleToggleNotifications,
    isRegistering,
    notificationStatus: null,
    isStatusLoading: false,
  };
};
