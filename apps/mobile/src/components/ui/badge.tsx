import type React from 'react';
import { View } from 'react-native';
import type { VariantProps } from 'tailwind-variants';
import { tv } from 'tailwind-variants';

import { Text } from './core/text';

const badge = tv({
  slots: {
    container:
      'flex flex-row items-center justify-center rounded-full px-3 py-1.5',
    label: 'text-sm font-medium',
  },
  variants: {
    variant: {
      default: {
        container: 'bg-primary-600',
        label: 'text-white',
      },
      secondary: {
        container: 'bg-neutral-100 dark:bg-neutral-800',
        label: 'text-neutral-900 dark:text-neutral-100',
      },
      destructive: {
        container: 'bg-red-600',
        label: 'text-white',
      },
      outline: {
        container: 'border border-neutral-300 dark:border-neutral-600',
        label: 'text-neutral-900 dark:text-neutral-100',
      },
      success: {
        container: 'bg-green-600',
        label: 'text-white',
      },
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export type BadgeVariant = VariantProps<typeof badge>['variant'];

export type BadgeProps = {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  textClassName?: string;
};

export function Badge({
  children,
  variant = 'default',
  className,
  textClassName,
}: BadgeProps) {
  const styles = badge({ variant });
  return (
    <View className={styles.container({ className })} accessibilityRole="text">
      <Text className={styles.label({ className: textClassName })}>
        {children}
      </Text>
    </View>
  );
}

export default Badge;
