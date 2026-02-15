/**
 * Navigation and deep linking type definitions
 */

export interface DeepLinkData {
  type: 'deep_link' | 'external_url' | 'action';
  url?: string;
  screen?: string;
  params?: Record<string, string | number | boolean>;
}

export interface NotificationPayload {
  title: string;
  body: string;
  data?: DeepLinkData;
  sound?: string;
  priority?: 'default' | 'high' | 'low';
}

export interface DeepLinkRoute {
  pattern: RegExp;
  screen: string;
  params?: string[];
}

/**
 * Allowed deep link patterns for security
 */
export const ALLOWED_DEEP_LINK_PATTERNS: DeepLinkRoute[] = [
  {
    pattern: /^\/chat\/([\w-]+)$/,
    screen: 'chat',
    params: ['chatId'],
  },
  {
    pattern: /^\/profile\/([\w-]+)$/,
    screen: 'profile',
    params: ['userId'],
  },
  {
    pattern: /^\/settings\/notifications$/,
    screen: 'settings-notifications',
  },
  {
    pattern: /^\/analysis\/([\w-]+)$/,
    screen: 'analysis',
    params: ['type'],
  },
  {
    pattern: /^\/$/,
    screen: 'home',
  },
];
