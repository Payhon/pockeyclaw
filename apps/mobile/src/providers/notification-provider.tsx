/**
 * Global notification provider for handling push notifications and deep linking
 */

import * as Notifications from 'expo-notifications';
import React, { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { error as logError, info } from '@/core/logging';
import { deepLinkHandler } from '@/core/navigation/deep-link-handler';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false, // We're skipping badges for now
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const notificationListenerRef = useRef<
    Notifications.Subscription | undefined
  >(undefined);
  const responseListenerRef = useRef<Notifications.Subscription | undefined>(
    undefined,
  );

  const handleNotificationInteraction = useCallback(
    async (response: Notifications.NotificationResponse) => {
      const { notification } = response;
      const notificationData = notification.request.content.data;

      const trigger = notification.request.trigger;
      const triggerType =
        trigger && 'type' in trigger ? trigger.type : 'unknown';

      info('Processing notification interaction', {
        feature: 'notifications.interaction',
        notificationType: triggerType,
        hasData: !!notificationData,
      });

      if (triggerType === 'push' && notificationData) {
        await deepLinkHandler.handleNotificationPress(notificationData);
      } else if (triggerType !== 'push' && notificationData) {
        await deepLinkHandler.handleNotificationPress(notificationData);
      } else {
        info('No deep link data in notification', {
          feature: 'notifications.interaction',
        });
      }
    },
    [],
  );

  const setupNotificationListeners = useCallback(() => {
    try {
      info('Setting up notification listeners', {
        feature: 'notifications.setup',
      });

      notificationListenerRef.current =
        Notifications.addNotificationReceivedListener((notification) => {
          info('Notification received in foreground', {
            feature: 'notifications.received',
            title: notification.request.content.title,
            body: notification.request.content.body,
            data: notification.request.content.data,
          });
        });

      responseListenerRef.current =
        Notifications.addNotificationResponseReceivedListener(
          async (response) => {
            try {
              info('Notification response received', {
                feature: 'notifications.response',
                actionIdentifier: response.actionIdentifier,
                notification: response.notification.request.content,
              });

              await handleNotificationInteraction(response);
            } catch (err) {
              logError(err as Error, {
                feature: 'notifications.response',
                response,
              });
            }
          },
        );

      info('Notification listeners set up successfully', {
        feature: 'notifications.setup',
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'notifications.setup',
      });
    }
  }, [handleNotificationInteraction]);

  const cleanupNotificationListeners = useCallback(() => {
    try {
      if (notificationListenerRef.current) {
        notificationListenerRef.current.remove();
      }
      if (responseListenerRef.current) {
        responseListenerRef.current.remove();
      }

      info('Notification listeners cleaned up', {
        feature: 'notifications.cleanup',
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'notifications.cleanup',
      });
    }
  }, []);

  useEffect(() => {
    setupNotificationListeners();
    return cleanupNotificationListeners;
  }, [cleanupNotificationListeners, setupNotificationListeners]);

  return <>{children}</>;
};

// Export notification permission helper
export const requestNotificationPermissions = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'ios') {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } else {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    }
  } catch (err) {
    logError(err as Error, {
      feature: 'notifications.permissions',
    });
    return false;
  }
};

// Export notification status helper
export const getNotificationPermissions =
  async (): Promise<Notifications.PermissionStatus> => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status;
    } catch (err) {
      logError(err as Error, {
        feature: 'notifications.permissions',
      });
      return Notifications.PermissionStatus.UNDETERMINED;
    }
  };
