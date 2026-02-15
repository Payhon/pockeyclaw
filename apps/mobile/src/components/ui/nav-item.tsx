import type React from 'react';
import { View } from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

import { Pressable } from './core/pressable';
import { Text } from './core/text';
import { ArrowRight } from './icons';

export type NavItemProps = {
  label: string;
  onPress?: () => void;
  right?: React.ReactNode;
  left?: React.ReactNode;
  testID?: string;
};

export function NavItem({ label, onPress, right, left, testID }: NavItemProps) {
  const isPressable = typeof onPress === 'function';
  const theme = useThemeConfig();
  return (
    <Pressable
      onPress={onPress}
      pointerEvents={isPressable ? 'auto' : 'none'}
      className="mb-3 flex-row items-center justify-between rounded-xl bg-muted p-4"
      accessibilityRole={isPressable ? 'button' : undefined}
      accessibilityLabel={label}
      testID={testID}
    >
      <View className="flex-row items-center gap-3">
        {left}
        <Text className="text-base font-medium">{label}</Text>
      </View>
      <View className="flex-row items-center gap-2">
        {right}
        <ArrowRight color={theme.colors.mutedForeground} />
      </View>
    </Pressable>
  );
}

export default NavItem;
