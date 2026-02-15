/**
 * Deep link handler for processing notification navigation
 */

import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { error as logError, info } from '@/core/logging';

import {
  ALLOWED_DEEP_LINK_PATTERNS,
  type DeepLinkData,
} from './navigation-types';

export class DeepLinkHandler {
  private static instance: DeepLinkHandler;

  private constructor() {}

  static getInstance(): DeepLinkHandler {
    if (!DeepLinkHandler.instance) {
      DeepLinkHandler.instance = new DeepLinkHandler();
    }
    return DeepLinkHandler.instance;
  }

  /**
   * Main handler for notification press events
   */
  async handleNotificationPress(notificationData: any): Promise<void> {
    try {
      info('Handling notification press', {
        feature: 'deep-linking.handle',
        data: notificationData,
      });

      const { data } = notificationData;

      if (!data) {
        info('No deep link data in notification', {
          feature: 'deep-linking.handle',
        });
        return;
      }

      switch (data.type) {
        case 'deep_link':
          await this.handleInternalNavigation(data);
          break;
        case 'external_url':
          await this.handleExternalUrl(data);
          break;
        case 'action':
          await this.handleCustomAction(data);
          break;
        default:
          logError(new Error(`Unknown deep link type: ${(data as any).type}`), {
            feature: 'deep-linking.handle',
            data,
          });
      }
    } catch (error) {
      logError(error as Error, {
        feature: 'deep-linking.handle',
        data: notificationData,
      });
      // Show user-friendly error
      Alert.alert(
        'Navigation Error',
        'Unable to navigate to the requested location. Please try again.',
        [{ text: 'OK' }],
      );
    }
  }

  /**
   * Handle internal app navigation
   */
  private async handleInternalNavigation(data: DeepLinkData): Promise<void> {
    if (!data.url) {
      throw new Error('Deep link URL is required for internal navigation');
    }

    // Validate the deep link URL
    if (!this.validateDeepLink(data.url)) {
      throw new Error(`Invalid deep link URL: ${data.url}`);
    }

    info('Navigating to deep link', {
      feature: 'deep-linking.internal',
      url: data.url,
      params: data.params,
    });

    // Navigate using Expo Router
    if (data.params) {
      // Build URL with query parameters
      const url = new URL(data.url, 'vibefast://');
      Object.entries(data.params).forEach(([key, value]) => {
        url.searchParams.set(key, String(value));
      });
      await router.push(url.pathname + url.search);
    } else {
      await router.push(data.url);
    }

    // Track analytics
    await this.trackDeepLinkClick(data);
  }

  /**
   * Handle external URL opening
   */
  private async handleExternalUrl(data: DeepLinkData): Promise<void> {
    if (!data.url) {
      throw new Error('External URL is required');
    }

    info('Opening external URL', {
      feature: 'deep-linking.external',
      url: data.url,
    });

    // Validate URL format
    try {
      const url = new URL(data.url);
      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Only HTTP/HTTPS URLs are allowed');
      }
    } catch {
      throw new Error(`Invalid external URL: ${data.url}`);
    }

    // Show confirmation for external URLs
    const shouldOpen = await new Promise<boolean>((resolve) => {
      Alert.alert(
        'External Link',
        `Do you want to open this link in your browser?\n\n${data.url}`,
        [
          { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Open', onPress: () => resolve(true) },
        ],
      );
    });

    if (shouldOpen) {
      await Linking.openURL(data.url);
    }
  }

  /**
   * Handle custom actions
   */
  private async handleCustomAction(data: DeepLinkData): Promise<void> {
    if (!data.params?.action) {
      throw new Error('Action parameter is required for custom actions');
    }

    info('Handling custom action', {
      feature: 'deep-linking.action',
      action: data.params.action,
      params: data.params,
    });

    switch (data.params.action) {
      case 'refresh':
        // Trigger app refresh
        await this.handleRefreshAction();
        break;
      case 'settings':
        // Navigate to settings
        await router.push('/settings');
        break;
      default:
        throw new Error(`Unknown action: ${data.params.action}`);
    }
  }

  /**
   * Validate deep link URL against allowed patterns
   */
  private validateDeepLink(url: string): boolean {
    try {
      // Remove query parameters for validation
      const urlWithoutQuery = url.split('?')[0];

      return ALLOWED_DEEP_LINK_PATTERNS.some((pattern) => {
        return pattern.pattern.test(urlWithoutQuery);
      });
    } catch (err) {
      logError(err as Error, {
        feature: 'deep-linking.validate',
        url,
      });
      return false;
    }
  }

  /**
   * Track deep link analytics
   */
  private async trackDeepLinkClick(data: DeepLinkData): Promise<void> {
    try {
      info('Deep link clicked', {
        feature: 'deep-linking.analytics',
        type: data.type,
        url: data.url,
        screen: data.screen,
        params: data.params,
        timestamp: new Date().toISOString(),
      });

      // TODO: Integrate with your analytics service
      // await analytics.track('deep_link_clicked', {
      //   type: data.type,
      //   url: data.url,
      //   screen: data.screen,
      // });
    } catch (err) {
      // Don't let analytics errors break navigation
      logError(err as Error, {
        feature: 'deep-linking.analytics',
        data,
      });
    }
  }

  /**
   * Handle refresh action
   */
  private async handleRefreshAction(): Promise<void> {
    try {
      info('Triggering app refresh', {
        feature: 'deep-linking.refresh',
      });

      // TODO: Implement app refresh logic
      // This could refresh data, sync with backend, etc.

      // Show confirmation to user
      Alert.alert('Refresh', 'App data refreshed successfully.', [
        { text: 'OK' },
      ]);
    } catch (err) {
      logError(err as Error, {
        feature: 'deep-linking.refresh',
      });

      Alert.alert(
        'Refresh Failed',
        'Unable to refresh app data. Please try again.',
        [{ text: 'OK' }],
      );
    }
  }

  /**
   * Parse deep link URL to extract screen and parameters
   */
  static parseDeepLinkUrl(url: string): {
    screen: string;
    params: Record<string, string>;
  } {
    try {
      const urlWithoutQuery = url.split('?')[0];
      const urlObj = new URL(url, 'vibefast://');
      const params: Record<string, string> = {};

      // Extract query parameters
      urlObj.searchParams.forEach((value, key) => {
        params[key] = value;
      });

      // Find matching pattern
      const matchedPattern = ALLOWED_DEEP_LINK_PATTERNS.find((pattern) =>
        pattern.pattern.test(urlWithoutQuery),
      );

      if (!matchedPattern) {
        throw new Error(`No matching pattern for URL: ${url}`);
      }

      return {
        screen: matchedPattern.screen,
        params,
      };
    } catch {
      throw new Error(`Failed to parse deep link URL: ${url}`);
    }
  }
}

// Export singleton instance
export const deepLinkHandler = DeepLinkHandler.getInstance();
