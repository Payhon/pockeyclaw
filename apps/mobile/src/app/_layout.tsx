import '../../global.css';

import { Slot, useRootNavigationState } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { FocusAwareStatusBar } from '@/components/ui';
import {
  useQuickActionRouting,
  useSetupQuickActions,
} from '@/features/quick-actions';
import { DEFAULT_QUICK_ACTIONS } from '@/features/quick-actions/config/default-actions';
import { useSelectedLanguage } from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';
import { RootProviders } from '@/providers';
// --- @vibefast:layout:imports:start ---
// --- @vibefast:layout:imports:end ---

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(root)',
};

export default function RootLayout() {
  const navigationState = useRootNavigationState();
  useQuickActionRouting();
  const theme = useThemeConfig();
  useSetupQuickActions(DEFAULT_QUICK_ACTIONS);
  const { language } = useSelectedLanguage();
  const languageKey = language ?? 'en';

  useEffect(() => {
    if (Platform.OS === 'android') {
      SystemUI.setBackgroundColorAsync(theme.colors.background);
    }
  }, [theme.colors.background]);

  // Avoid rendering until navigation container is ready
  if (!navigationState?.key) {
    return null;
  }

  return (
    <RootProviders key={languageKey}>
      <StatusBar
        style={theme.dark ? 'light' : 'dark'}
        backgroundColor={theme.colors.background}
      />
      <FocusAwareStatusBar />
      <Slot />
      {/* @vibefast:layout:components:start */}
      {/* @vibefast:layout:components:end */}
    </RootProviders>
  );
}
