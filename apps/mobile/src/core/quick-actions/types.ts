/**
 * Quick Actions Types
 * Abstraction layer for expo-quick-actions
 */

export interface QuickAction {
  id: string;
  title: string;
  subtitle?: string;
  icon?: string;
  params?: Record<string, string | number | boolean | null | undefined>;
}

export interface QuickActionRouterParams extends QuickAction {
  params: {
    href: string;
    [key: string]: string | number | boolean | null | undefined;
  };
}

export type QuickActionListener = (action: QuickAction) => void;

export interface QuickActionsAdapter {
  setItems: (items: QuickAction[]) => Promise<void>;
  isSupported: () => Promise<boolean>;
  addListener: (listener: QuickActionListener) => { remove: () => void };
  getInitial: () => QuickAction | null;
  getMaxCount: () => number | null;
}
