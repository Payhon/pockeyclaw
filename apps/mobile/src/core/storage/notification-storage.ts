/**
 * Custom storage wrapper for notification persistence
 */

import { error as logError, info } from '@/core/logging';
import { createSafeMMKV } from '@/core/storage/mmkv';

export interface StoredNotification {
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  scheduledAt: string; // ISO string
  triggerAt?: string; // ISO string for scheduled notifications
  type: 'push' | 'local';
  isRead: boolean;
  category?: string;
}

export interface NotificationStorageData {
  notifications: StoredNotification[];
  lastSync: string;
}

export class NotificationStorage {
  private static readonly STORAGE_KEY = 'vibefast_notifications';
  private static readonly MAX_NOTIFICATIONS = 50; // Prevent storage bloat
  private storage = createSafeMMKV();

  /**
   * Get all stored notifications
   */
  async getAllNotifications(): Promise<StoredNotification[]> {
    try {
      const data = await this.getStorageData();
      return data.notifications;
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.get-all',
      });
      return [];
    }
  }

  /**
   * Get unread notifications count
   */
  async getUnreadCount(): Promise<number> {
    try {
      const notifications = await this.getAllNotifications();
      return notifications.filter((n) => !n.isRead && n.type === 'push').length;
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.unread-count',
      });
      return 0;
    }
  }

  /**
   * Store a new notification
   */
  async storeNotification(
    notification: Omit<StoredNotification, 'id' | 'scheduledAt' | 'isRead'>,
  ): Promise<string> {
    try {
      const data = await this.getStorageData();
      const id = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const newNotification: StoredNotification = {
        ...notification,
        id,
        scheduledAt: new Date().toISOString(),
        isRead: false,
      };

      // Add new notification to the beginning
      data.notifications.unshift(newNotification);

      // Keep only the most recent notifications
      if (data.notifications.length > NotificationStorage.MAX_NOTIFICATIONS) {
        data.notifications = data.notifications.slice(
          0,
          NotificationStorage.MAX_NOTIFICATIONS,
        );
      }

      await this.saveStorageData(data);

      info('Notification stored successfully', {
        feature: 'notification-storage.store',
        notificationId: id,
        type: notification.type,
      });

      return id;
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.store',
        notification,
      });
      throw new Error('Failed to store notification');
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      const data = await this.getStorageData();
      const notificationIndex = data.notifications.findIndex(
        (n) => n.id === notificationId,
      );

      if (notificationIndex !== -1) {
        data.notifications[notificationIndex].isRead = true;
        await this.saveStorageData(data);

        info('Notification marked as read', {
          feature: 'notification-storage.mark-read',
          notificationId,
        });
      }
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.mark-read',
        notificationId,
      });
      throw new Error('Failed to mark notification as read');
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    try {
      const data = await this.getStorageData();
      data.notifications.forEach((notification) => {
        notification.isRead = true;
      });
      await this.saveStorageData(data);

      info('All notifications marked as read', {
        feature: 'notification-storage.mark-all-read',
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.mark-all-read',
      });
      throw new Error('Failed to mark all notifications as read');
    }
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      const data = await this.getStorageData();
      data.notifications = data.notifications.filter(
        (n) => n.id !== notificationId,
      );
      await this.saveStorageData(data);

      info('Notification deleted', {
        feature: 'notification-storage.delete',
        notificationId,
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.delete',
        notificationId,
      });
      throw new Error('Failed to delete notification');
    }
  }

  /**
   * Clear all notifications
   */
  async clearAllNotifications(): Promise<void> {
    try {
      const data: NotificationStorageData = {
        notifications: [],
        lastSync: new Date().toISOString(),
      };
      await this.saveStorageData(data);

      info('All notifications cleared', {
        feature: 'notification-storage.clear-all',
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.clear-all',
      });
      throw new Error('Failed to clear all notifications');
    }
  }

  /**
   * Get notifications by category
   */
  async getNotificationsByCategory(
    category: string,
  ): Promise<StoredNotification[]> {
    try {
      const notifications = await this.getAllNotifications();
      return notifications.filter((n) => n.category === category);
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.by-category',
        category,
      });
      return [];
    }
  }

  /**
   * Clean up old notifications (older than 30 days)
   */
  async cleanupOldNotifications(): Promise<void> {
    try {
      const data = await this.getStorageData();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const originalCount = data.notifications.length;
      data.notifications = data.notifications.filter(
        (notification) => new Date(notification.scheduledAt) > thirtyDaysAgo,
      );

      if (data.notifications.length !== originalCount) {
        await this.saveStorageData(data);
        info(
          `Cleaned up ${originalCount - data.notifications.length} old notifications`,
          {
            feature: 'notification-storage.cleanup',
          },
        );
      }
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.cleanup',
      });
    }
  }

  /**
   * Get storage data with default values
   */
  private async getStorageData(): Promise<NotificationStorageData> {
    try {
      const stored = this.storage.getString(NotificationStorage.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);

        // Ensure data structure is valid
        return {
          notifications: parsed.notifications || [],
          lastSync: parsed.lastSync || new Date().toISOString(),
        };
      }
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.get-data',
      });
    }

    // Return default data if nothing stored or invalid
    return {
      notifications: [],
      lastSync: new Date().toISOString(),
    };
  }

  /**
   * Save storage data
   */
  private async saveStorageData(data: NotificationStorageData): Promise<void> {
    try {
      data.lastSync = new Date().toISOString();
      this.storage.set(NotificationStorage.STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.save-data',
        data,
      });
      throw new Error('Failed to save notification data');
    }
  }

  /**
   * Get storage size (for debugging)
   */
  async getStorageSize(): Promise<number> {
    try {
      const stored = this.storage.getString(NotificationStorage.STORAGE_KEY);
      return stored ? stored.length : 0;
    } catch (err) {
      logError(err as Error, {
        feature: 'notification-storage.get-size',
      });
      return 0;
    }
  }
}

// Export singleton instance
export const notificationStorage = new NotificationStorage();
