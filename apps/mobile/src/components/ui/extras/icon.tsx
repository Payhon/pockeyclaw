import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import type { AccessibilityProps } from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

export type Props = {
  name: keyof typeof Ionicons.glyphMap;
  size?: number;
  color?: string;
  lightColor?: string;
  darkColor?: string;
  testID?: string;
} & AccessibilityProps;

export function Icon({
  lightColor,
  darkColor,
  name,
  color,
  size = 24,
  testID,
  ...rest
}: Props) {
  const theme = useThemeConfig();

  return (
    <Ionicons
      name={name}
      color={color || theme.colors.foreground}
      size={size}
      testID={testID}
      {...rest}
    />
  );
}
