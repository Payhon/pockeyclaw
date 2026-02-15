/**
 * Basic local notification manager with storage wrapper
 */

import * as Notifications from 'expo-notifications';

import { error as logError, info } from '@/core/logging';
import { deepLinkHandler } from '@/core/navigation/deep-link-handler';
import {
  notificationStorage,
  type StoredNotification,
} from '@/core/storage/notification-storage';

export interface LocalNotification {
  id?: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  trigger?: Notifications.NotificationTriggerInput;
  sound?: string | 'default';
  category?: string;
  priority?: 'default' | 'high' | 'low';
}

export interface ScheduledNotificationInfo {
  id: string;
  title: string;
  body: string;
  scheduledAt: Date;
  triggerAt: Date;
  data?: Record<string, any>;
  category?: string;
}

export class LocalNotificationManager {
  private static instance: LocalNotificationManager;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): LocalNotificationManager {
    if (!LocalNotificationManager.instance) {
      LocalNotificationManager.instance = new LocalNotificationManager();
    }
    return LocalNotificationManager.instance;
  }

  /**
   * Initialize the local notification manager
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      info('Initializing local notification manager', {
        feature: 'local-notifications.init',
      });

      // Set up notification handler
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });

      // Clean up old notifications
      await notificationStorage.cleanupOldNotifications();

      this.isInitialized = true;

      info('Local notification manager initialized successfully', {
        feature: 'local-notifications.init',
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.init',
      });
      throw new Error('Failed to initialize local notification manager');
    }
  }

  /**
   * Schedule a local notification
   */
  async scheduleNotification(
    notification: LocalNotification,
  ): Promise<string | null> {
    try {
      await this.ensureInitialized();

      // Validate notification content
      if (!notification.title?.trim()) {
        throw new Error('Notification title is required');
      }

      if (!notification.body?.trim()) {
        throw new Error('Notification body is required');
      }

      // Check notification limit (iOS hard limit is 64)
      const scheduledNotifications = await this.getScheduledNotifications();
      if (scheduledNotifications.length >= 64) {
        logError(new Error('Maximum scheduled notifications reached'), {
          feature: 'local-notifications.schedule',
          currentCount: scheduledNotifications.length,
          limit: 64,
        });
        throw new Error('Cannot schedule more than 64 notifications');
      }

      // Prepare notification content
      const notificationContent: Notifications.NotificationContentInput = {
        title: notification.title,
        body: notification.body,
        data: notification.data || {},
        sound: notification.sound || 'default',
      };

      // Schedule the notification
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: notification.trigger || null,
      });

      // Store notification locally for tracking
      await notificationStorage.storeNotification({
        title: notification.title,
        body: notification.body,
        data: notification.data,
        type: 'local',
        category: notification.category,
      });

      info('Local notification scheduled successfully', {
        feature: 'local-notifications.schedule',
        notificationId,
        title: notification.title,
        trigger: notification.trigger,
      });

      return notificationId;
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.schedule',
        notification,
      });
      return null;
    }
  }

  /**
   * Schedule a notification with relative time (e.g., "in 1 hour")
   */
  async scheduleNotificationWithDelay(
    notification: Omit<LocalNotification, 'trigger'>,
    delaySeconds: number,
  ): Promise<string | null> {
    return this.scheduleNotification({
      ...notification,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: delaySeconds,
      },
    });
  }

  /**
   * Schedule a notification for a specific date
   */
  async scheduleNotificationForDate(
    notification: Omit<LocalNotification, 'trigger'>,
    date: Date,
  ): Promise<string | null> {
    // Don't schedule notifications in the past
    if (date <= new Date()) {
      throw new Error('Cannot schedule notifications for past dates');
    }

    return this.scheduleNotification({
      ...notification,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
      },
    });
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelNotification(notificationId: string): Promise<boolean> {
    try {
      await this.ensureInitialized();

      // Cancel with Expo
      await Notifications.cancelScheduledNotificationAsync(notificationId);

      // Remove from local storage
      await notificationStorage.deleteNotification(notificationId);

      info('Local notification cancelled successfully', {
        feature: 'local-notifications.cancel',
        notificationId,
      });

      return true;
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.cancel',
        notificationId,
      });
      return false;
    }
  }

  /**
   * Get all scheduled notifications
   */
  async getScheduledNotifications(): Promise<
    Notifications.NotificationRequest[]
  > {
    try {
      await this.ensureInitialized();
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.get-scheduled',
      });
      return [];
    }
  }

  /**
   * Get all stored notifications (history)
   */
  async getNotificationHistory(): Promise<StoredNotification[]> {
    try {
      return await notificationStorage.getAllNotifications();
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.get-history',
      });
      return [];
    }
  }

  /**
   * Get unread notifications count
   */
  async getUnreadCount(): Promise<number> {
    try {
      return await notificationStorage.getUnreadCount();
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.get-unread-count',
      });
      return 0;
    }
  }

  /**
   * Show an immediate notification (no scheduling)
   */
  async showImmediateNotification(
    notification: Omit<LocalNotification, 'trigger'>,
  ): Promise<void> {
    try {
      await this.ensureInitialized();

      const notificationContent: Notifications.NotificationContentInput = {
        title: notification.title,
        body: notification.body,
        data: notification.data || {},
        sound: notification.sound || 'default',
      };

      await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: null,
      });

      // Store in history
      await notificationStorage.storeNotification({
        title: notification.title,
        body: notification.body,
        data: notification.data,
        type: 'local',
        category: notification.category,
      });

      info('Immediate notification shown successfully', {
        feature: 'local-notifications.immediate',
        title: notification.title,
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.immediate',
        notification,
      });
      throw new Error('Failed to show immediate notification');
    }
  }

  /**
   * Clear all notifications
   */
  async clearAllNotifications(): Promise<void> {
    try {
      await this.ensureInitialized();

      // Dismiss all presented notifications
      await Notifications.dismissAllNotificationsAsync();

      // Clear local storage
      await notificationStorage.clearAllNotifications();

      info('All notifications cleared successfully', {
        feature: 'local-notifications.clear-all',
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.clear-all',
      });
      throw new Error('Failed to clear all notifications');
    }
  }

  /**
   * Get notification permissions
   */
  async getPermissions(): Promise<Notifications.PermissionStatus> {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status;
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.get-permissions',
      });
      return Notifications.PermissionStatus.UNDETERMINED;
    }
  }

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.request-permissions',
      });
      return false;
    }
  }

  /**
   * Handle notification response (called from notification provider)
   */
  async handleNotificationResponse(
    response: Notifications.NotificationResponse,
  ): Promise<void> {
    try {
      const { notification } = response;
      const notificationData = notification.request.content.data;

      // Mark notification as read if it's stored
      const notificationId = notification.request.identifier;
      if (notificationId) {
        await notificationStorage.markAsRead(notificationId);
      }

      // Handle deep link navigation
      if (notificationData) {
        await deepLinkHandler.handleNotificationPress(notificationData);
      }

      info('Notification response handled successfully', {
        feature: 'local-notifications.handle-response',
        notificationId: notification.request.identifier,
        hasData: !!notificationData,
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'local-notifications.handle-response',
        response,
      });
    }
  }

  /**
   * Ensure manager is initialized
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }
}

// Export singleton instance
export const localNotificationManager = LocalNotificationManager.getInstance();
