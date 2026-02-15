import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import { Switch } from '@/components/ui/switch';
import { translate } from '@/lib';
import { usePushNotifications } from '@/lib/hooks';

export const NotificationItem = () => {
  const {
    handleToggleNotifications,
    isRegistering,
    notificationStatus,
    isStatusLoading,
  } = usePushNotifications();

  const [isEnabled, setIsEnabled] = useState(false);

  // Sync local state with backend status
  useEffect(() => {
    if (notificationStatus) {
      // Enable if user has token and notifications are not paused
      const shouldBeEnabled =
        notificationStatus.hasToken && !notificationStatus.paused;
      setIsEnabled(shouldBeEnabled);
    }
  }, [notificationStatus]);

  const handleToggle = async (checked: boolean) => {
    const previousState = isEnabled;
    setIsEnabled(checked);

    try {
      await handleToggleNotifications(checked);
    } catch (error) {
      // Revert state on error
      setIsEnabled(previousState);
      console.error('Failed to toggle notifications:', error);
    }
  };

  return (
    <View className="flex-1 flex-row items-center justify-between p-3.5">
      <View className="flex-row items-center">
        <Text>{translate('settings.notifications')}</Text>
      </View>
      <View className="flex-row items-center">
        <Switch
          value={isEnabled}
          onValueChange={handleToggle}
          accessibilityLabel={translate(
            'settings.accessibility.notifications_toggle',
          )}
          disabled={isRegistering || isStatusLoading}
        />
      </View>
    </View>
  );
};
