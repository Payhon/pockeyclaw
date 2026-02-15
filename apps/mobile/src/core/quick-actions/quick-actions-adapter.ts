/**
 * Quick Actions Adapter
 * Abstraction layer for expo-quick-actions following VibeFast architecture
 */

import { warn } from '@/core/logging';
import { isExpoGo } from '@/lib/platform/app-environment';

import type {
  QuickAction,
  QuickActionListener,
  QuickActionsAdapter,
} from './types';

type QuickActionsModule = typeof import('expo-quick-actions') | null;

let quickActionsModule: QuickActionsModule = null;

function getQuickActionsModule(): QuickActionsModule {
  if (isExpoGo) {
    return null;
  }

  if (!quickActionsModule) {
    try {
      quickActionsModule = require('expo-quick-actions');
    } catch (error) {
      warn('[QuickActions] Module unavailable', {
        feature: 'quick-actions',
        error,
      });
      quickActionsModule = null;
    }
  }

  return quickActionsModule;
}

class QuickActionsAdapterImpl implements QuickActionsAdapter {
  async setItems(items: QuickAction[]): Promise<void> {
    try {
      const module = getQuickActionsModule();
      if (!module) return;
      await module.setItems(items);
    } catch (err) {
      warn('[QuickActions] Failed to set items', {
        feature: 'quick-actions',
        itemCount: items.length,
        error: err,
      });
    }
  }

  async isSupported(): Promise<boolean> {
    try {
      const module = getQuickActionsModule();
      if (!module) return false;
      return await module.isSupported();
    } catch (err) {
      warn('[QuickActions] Failed to check support', {
        feature: 'quick-actions',
        error: err,
      });
      return false;
    }
  }

  addListener(listener: QuickActionListener) {
    const module = getQuickActionsModule();
    if (!module) {
      return { remove: () => undefined };
    }
    return module.addListener(listener);
  }

  getInitial(): QuickAction | null {
    const module = getQuickActionsModule();
    return module ? (module as any).initial || null : null;
  }

  getMaxCount(): number | null {
    const module = getQuickActionsModule();
    return module ? (module as any).maxCount || null : null;
  }
}

export const quickActionsAdapter = new QuickActionsAdapterImpl();
