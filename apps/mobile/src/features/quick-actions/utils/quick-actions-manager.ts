/**
 * Quick Actions Manager
 * Utility for managing and customizing quick actions
 */

import type { QuickAction } from '@/core/quick-actions';
import { quickActionsAdapter } from '@/core/quick-actions';

import {
  DEFAULT_QUICK_ACTIONS,
  FEATURE_QUICK_ACTIONS,
} from '../config/default-actions';

export class QuickActionsManager {
  private static instance: QuickActionsManager;
  private currentActions: QuickAction[] = [];

  static getInstance(): QuickActionsManager {
    if (!QuickActionsManager.instance) {
      QuickActionsManager.instance = new QuickActionsManager();
    }
    return QuickActionsManager.instance;
  }

  /**
   * Set custom quick actions
   */
  async setActions(actions: QuickAction[]): Promise<void> {
    const isSupported = await quickActionsAdapter.isSupported();
    if (!isSupported) {
      this.currentActions = [];
      return;
    }

    const maxCount = quickActionsAdapter.getMaxCount();
    const limitedActions = maxCount ? actions.slice(0, maxCount) : actions;

    this.currentActions = limitedActions;
    await quickActionsAdapter.setItems(limitedActions);
  }

  /**
   * Add a single quick action
   */
  async addAction(action: QuickAction): Promise<void> {
    const maxCount = quickActionsAdapter.getMaxCount();
    const newActions = [...this.currentActions, action];

    if (maxCount && newActions.length > maxCount) {
      console.warn(
        `[QuickActions] Maximum ${maxCount} actions allowed. Removing oldest action.`,
      );
      newActions.shift(); // Remove first action
    }

    await this.setActions(newActions);
  }

  /**
   * Remove a quick action by ID
   */
  async removeAction(actionId: string): Promise<void> {
    const filteredActions = this.currentActions.filter(
      (action) => action.id !== actionId,
    );
    await this.setActions(filteredActions);
  }

  /**
   * Get current actions
   */
  getCurrentActions(): QuickAction[] {
    return [...this.currentActions];
  }

  /**
   * Reset to default actions
   */
  async resetToDefaults(): Promise<void> {
    await this.setActions(DEFAULT_QUICK_ACTIONS);
  }

  /**
   * Set feature-specific actions
   */
  async setFeatureActions(): Promise<void> {
    await this.setActions(FEATURE_QUICK_ACTIONS);
  }

  /**
   * Check if quick actions are supported
   */
  async isSupported(): Promise<boolean> {
    return await quickActionsAdapter.isSupported();
  }

  /**
   * Get maximum number of actions supported
   */
  getMaxCount(): number | null {
    return quickActionsAdapter.getMaxCount();
  }
}

export const quickActionsManager = QuickActionsManager.getInstance();
