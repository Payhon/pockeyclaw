/**
 * Quick Actions Hooks
 * React hooks for managing quick actions
 */

import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import type { QuickAction } from '@/core/quick-actions';
import { isExpoGo } from '@/lib/platform/app-environment';

import { quickActionsManager } from '../utils/quick-actions-manager';

type QuickActionHook = () => QuickAction | null;
type QuickActionCallbackHook = (
  listener: (action: QuickAction) => void,
) => void;

let useQuickActionInternal: QuickActionHook = () => null;
let useQuickActionCallbackInternal: QuickActionCallbackHook = () => undefined;

if (!isExpoGo) {
  try {
    const hooks =
      require('expo-quick-actions/hooks') as typeof import('expo-quick-actions/hooks');
    useQuickActionInternal = hooks.useQuickAction;
    useQuickActionCallbackInternal = hooks.useQuickActionCallback;
  } catch (error) {
    console.warn('[QuickActions] Hooks unavailable', error);
  }
}

/**
 * Hook to handle quick action routing
 * Automatically navigates when a quick action with href param is triggered
 */
export function useQuickActionRouting() {
  const router = useRouter();

  useQuickActionCallbackInternal((action: QuickAction) => {
    if (action.params?.href && typeof action.params.href === 'string') {
      router.push(action.params.href as any);
    }
  });
}

/**
 * Hook to get the current quick action
 */
export function useCurrentQuickAction() {
  return useQuickActionInternal();
}

/**
 * Hook to set up quick actions
 */
export function useSetupQuickActions(actions: QuickAction[]) {
  useEffect(() => {
    void quickActionsManager.setActions(actions);
  }, [actions]);
}
