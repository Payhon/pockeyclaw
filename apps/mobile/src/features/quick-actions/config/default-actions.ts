/**
 * Default Quick Actions Configuration
 * Pre-configured quick actions for common app features
 */

import type { QuickAction } from '@/core/quick-actions';

export const DEFAULT_QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'home',
    title: 'Home',
    icon: 'home',
    params: {
      href: '/(protected)/(tabs)',
    },
  },
  {
    id: 'profile',
    title: 'Profile',
    icon: 'contact',
    params: {
      href: '/(protected)/(tabs)/profile',
    },
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: 'symbol:gear',
    params: {
      href: '/(protected)/(tabs)/settings',
    },
  },
  {
    id: 'search',
    title: 'Search',
    icon: 'search',
    params: {
      href: '/(protected)/(tabs)',
    },
  },
];

/**
 * Feature-specific quick actions
 */
export const FEATURE_QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'image-generator',
    title: 'AI Image Generator',
    subtitle: 'Create images with AI',
    icon: 'symbol:photo.badge.plus',
    params: {
      href: '/(root)/(protected)/image-generator/',
    },
  },
  {
    id: 'chatbot',
    title: 'AI Chat',
    subtitle: 'Chat with AI assistant',
    icon: 'symbol:message',
    params: {
      href: '/(root)/(protected)/chatbot/',
    },
  },
  {
    id: 'voice-notes',
    title: 'Voice Notes',
    subtitle: 'Record audio notes',
    icon: 'symbol:mic',
    params: {
      href: '/(root)/(protected)/audio-recorder/',
    },
  },
  {
    id: 'charts',
    title: 'Charts',
    subtitle: 'View data visualizations',
    icon: 'symbol:chart.bar',
    params: {
      href: '/(root)/(protected)/charts/',
    },
  },
];
