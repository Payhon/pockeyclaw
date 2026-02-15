import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { Platform } from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

export const useNavigationOptions = () => {
  const theme = useThemeConfig();

  return useMemo(() => {
    /**
     * Root options - needed for base stack navigator
     * Prevents white flash when navigating in dark mode
     */
    const root: NativeStackNavigationOptions = {
      contentStyle: {
        backgroundColor: theme.colors.background,
      },
    };

    /**
     * Base options applied to most screens
     */
    const base: NativeStackNavigationOptions = {
      headerTintColor: theme.colors.text,
      headerTitleAlign: 'center',
      headerLargeTitleShadowVisible: false,
      headerShadowVisible: false,
      headerBackButtonDisplayMode: 'minimal',
      headerLargeTitleStyle: {
        color: theme.colors.text,
      },
      contentStyle: { backgroundColor: theme.colors.background },
    };

    const standard: NativeStackNavigationOptions = {
      ...base,
      headerTransparent: false,
      headerStyle: {
        backgroundColor: theme.colors.background,
      },
    };

    const scrollable: NativeStackNavigationOptions = {
      ...base,
      headerTransparent: Platform.OS === 'ios',
      headerStyle: {
        backgroundColor:
          Platform.OS === 'ios' ? 'transparent' : theme.colors.background,
      },
    };

    const modal: NativeStackNavigationOptions = {
      ...base,
      headerStyle: {
        backgroundColor:
          Platform.OS === 'ios' ? 'transparent' : theme.colors.background,
      },
      presentation: 'modal' as any,
    };

    return {
      root,
      standard,
      scrollable,
      modal,
    };
  }, [theme]);
};

/**
 * Helper hook for screen components to merge with base navigation options
 * Use this in screen components that override Stack.Screen options
 */
export const useScreenOptions = (
  overrides: NativeStackNavigationOptions = {},
  variant: 'standard' | 'scrollable' = 'standard',
): NativeStackNavigationOptions => {
  const options = useNavigationOptions();
  const baseOptions =
    variant === 'scrollable' ? options.scrollable : options.standard;

  return {
    ...baseOptions,
    ...overrides,
  };
};
