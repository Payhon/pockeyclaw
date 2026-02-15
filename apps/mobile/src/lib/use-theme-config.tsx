import type { Theme } from '@react-navigation/native';
import {
  DarkTheme as _DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import { useColorScheme } from 'react-native-css-interop';

import colors from '@/components/ui/colors';

// Extended theme type with semantic colors and raw colors merged
type ExtendedTheme = Theme & {
  colors: Theme['colors'] & {
    foreground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    success: string;
    accentForeground: string;
    destructive: string;
    destructiveForeground: string;
    secondary: string;
    secondaryForeground: string;
    outline: string;
    input: string;
    primaryForeground: string;
    warning: string;
  } & typeof colors; // Merge all colors from colors.js
};

const DarkTheme: ExtendedTheme = {
  ..._DarkTheme,
  colors: {
    // All raw colors from colors.js for direct access
    ...colors,
    // React Navigation specific colors
    primary: colors.primary[200],
    background: colors.neutral[950],
    text: colors.neutral[100],
    border: colors.neutral[600],
    card: colors.neutral[900],
    notification: colors.primary[200],
    // Semantic colors for dark theme
    foreground: colors.neutral[100],
    muted: colors.neutral[800],
    mutedForeground: colors.neutral[400],
    accent: colors.neutral[800],
    accentForeground: colors.neutral[100],
    success: colors.success[500],
    destructive: colors.danger[500],
    destructiveForeground: colors.white,
    secondary: colors.neutral[800],
    secondaryForeground: colors.neutral[100],
    outline: colors.neutral[600],
    input: colors.neutral[700],
    primaryForeground: colors.white,
    warning: colors.warning[500],
  } as any,
};

const LightTheme: ExtendedTheme = {
  ...DefaultTheme,
  colors: {
    // All raw colors from colors.js for direct access
    ...colors,
    // React Navigation specific colors
    primary: colors.primary[400],
    background: colors.white,
    text: colors.neutral[900],
    border: colors.neutral[300],
    card: colors.white,
    notification: colors.primary[400],
    // Semantic colors for light theme
    foreground: colors.neutral[900],
    muted: colors.neutral[200],
    mutedForeground: colors.neutral[500],
    accent: colors.neutral[100],
    accentForeground: colors.neutral[900],
    success: colors.success[500],
    destructive: colors.danger[500],
    destructiveForeground: colors.white,
    secondary: colors.neutral[100],
    secondaryForeground: colors.neutral[900],
    outline: colors.neutral[300],
    input: colors.neutral[200],
    primaryForeground: colors.white,
    warning: colors.warning[500],
  } as any,
};

export function useThemeConfig() {
  const { colorScheme } = useColorScheme();

  const theme = colorScheme === 'dark' ? DarkTheme : LightTheme;

  // Debug: Log some color values to verify they're working
  // console.log('Theme colors debug:', {
  //   isDark: colorScheme === 'dark',
  //   foreground: theme.colors.foreground,
  //   background: theme.colors.background,
  //   primary: theme.colors.primary,
  //   secondary: theme.colors.secondary,
  //   muted: theme.colors.muted,
  // });

  return theme;
}

export type { ExtendedTheme };
