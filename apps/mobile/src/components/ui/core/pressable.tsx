import React from 'react';
import {
  Platform,
  Pressable as RNPressable,
  type PressableProps,
} from 'react-native';

export interface CustomPressableProps extends PressableProps {
  /**
   * Whether to enable Android ripple effect
   * @default false
   */
  enableRipple?: boolean;
  /**
   * Custom ripple configuration when enableRipple is true
   */
  rippleConfig?: {
    color?: string;
    borderless?: boolean;
    radius?: number;
  };
}

/**
 * Custom Pressable component that disables Android ripple effect by default
 * Use enableRipple={true} to explicitly enable ripple when needed
 */
export const Pressable = React.forwardRef<
  React.ComponentRef<typeof RNPressable>,
  CustomPressableProps
>(({ enableRipple = false, rippleConfig, ...props }, ref) => {
  const androidRipple = React.useMemo(() => {
    if (Platform.OS !== 'android') return undefined;

    if (!enableRipple) return null; // Explicitly disable ripple

    if (rippleConfig) return rippleConfig;

    // Default ripple config when enabled
    return {
      color: 'rgba(0, 0, 0, 0.1)',
    };
  }, [enableRipple, rippleConfig]);

  return <RNPressable {...props} android_ripple={androidRipple} ref={ref} />;
});

Pressable.displayName = 'Pressable';
