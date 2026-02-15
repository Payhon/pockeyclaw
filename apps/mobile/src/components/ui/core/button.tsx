import type { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import type { View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import type { VariantProps } from 'tailwind-variants';
import { tv } from 'tailwind-variants';

import { Icon } from '../extras/icon';
import { type CustomPressableProps, Pressable } from './pressable';

const button = tv({
  slots: {
    container:
      'my-2 flex flex-row items-center justify-center gap-2 rounded-full px-4',
    label: 'font-inter text-base font-medium',
    indicator: 'h-6 text-white',
  },

  variants: {
    variant: {
      default: {
        container: 'bg-black dark:bg-white',
        label: 'text-white dark:text-black',
        indicator: 'text-white dark:text-black',
      },
      secondary: {
        container: 'bg-primary-600',
        label: 'text-secondary-600',
        indicator: 'text-white',
      },
      outline: {
        container: 'border border-neutral-400/60',
        label: 'text-black dark:text-neutral-100',
        indicator: 'text-black dark:text-neutral-100',
      },
      destructive: {
        container: 'bg-red-600',
        label: 'text-white',
        indicator: 'text-white',
      },
      ghost: {
        container: 'bg-transparent',
        label: 'text-black dark:text-white',
        indicator: 'text-black dark:text-white',
      },
      link: {
        container: 'bg-transparent',
        label: 'text-black underline',
        indicator: 'text-black',
      },
      success: {
        container: 'bg-green-600',
        label: 'text-white',
        indicator: 'text-white',
      },
    },
    size: {
      default: {
        container: 'h-16 px-4',
        label: 'text-lg',
      },
      lg: {
        container: 'h-20 px-8',
        label: 'text-2xl',
      },
      slim: {
        container: 'h-12 px-3',
        label: 'text-sm',
        indicator: 'h-2',
      },
      sm: {
        container: 'h-8 px-3',
        label: 'text-sm',
        indicator: 'h-2',
      },
      icon: {
        container: 'size-9 p-0',
        label: 'text-base',
      },
    },
    disabled: {
      true: {
        container: 'bg-neutral-200/60 dark:bg-neutral-800',
        label: 'text-neutral-400 dark:text-neutral-500',
        indicator: 'text-neutral-400 dark:text-neutral-500',
      },
    },
    fullWidth: {
      true: {
        container: '',
      },
      false: {
        container: 'self-center',
      },
    },
  },
  defaultVariants: {
    variant: 'default',
    disabled: false,
    fullWidth: true,
    size: 'default',
  },
});

type ButtonVariants = VariantProps<typeof button>;
interface Props extends ButtonVariants, Omit<CustomPressableProps, 'disabled'> {
  label?: string;
  loading?: boolean;
  className?: string;
  textClassName?: string;
  // New enhanced features
  icon?: keyof typeof Ionicons.glyphMap;
  iconSize?: number;
  animation?: boolean;
  haptic?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<View, Props>(
  (
    {
      label: text,
      loading = false,
      variant = 'default',
      disabled = false,
      size = 'default',
      className = '',
      testID,
      textClassName = '',
      icon,
      iconSize,
      animation = true,
      haptic = true,
      leftIcon,
      rightIcon,
      ...props
    },
    ref,
  ) => {
    // Destructure frequently used callback props to avoid broad 'props' deps
    const {
      onPressIn: onPressInProp,
      onPressOut: onPressOutProp,
      fullWidth,
      children,
    } = props;
    const styles = React.useMemo(
      () => button({ variant, disabled, size, fullWidth }),
      [variant, disabled, size, fullWidth],
    );

    // Animation values for enhanced interactions
    const scale = useSharedValue(1);
    const opacity = useSharedValue(1);

    // Get icon size based on button size
    const computedIconSize = React.useMemo((): number => {
      if (iconSize) return iconSize;
      switch (size) {
        case 'sm':
          return 16;
        case 'lg':
          return 24;
        case 'icon':
          return 20;
        default:
          return 18;
      }
    }, [iconSize, size]);

    // Trigger haptic feedback
    const triggerHapticFeedback = React.useCallback(() => {
      if (haptic && !disabled && !loading) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }, [haptic, disabled, loading]);

    // Enhanced animation handlers
    const handlePressIn = React.useCallback(
      (event: any) => {
        triggerHapticFeedback();

        if (animation) {
          scale.value = withSpring(0.95, {
            damping: 15,
            stiffness: 400,
            mass: 0.5,
          });
          opacity.value = withSpring(0.8, {
            damping: 20,
            stiffness: 300,
          });
        }

        onPressInProp?.(event);
      },
      [animation, triggerHapticFeedback, onPressInProp, scale, opacity],
    );

    const handlePressOut = React.useCallback(
      (event: any) => {
        if (animation) {
          scale.value = withSpring(1, {
            damping: 20,
            stiffness: 400,
            mass: 0.8,
          });
          opacity.value = withSpring(1, {
            damping: 20,
            stiffness: 300,
          });
        }

        onPressOutProp?.(event);
      },
      [animation, onPressOutProp, scale, opacity],
    );

    // Animated styles
    const animatedStyle = useAnimatedStyle(() => {
      return {
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
      };
    });

    const getButtonContent = React.useCallback(() => {
      if (loading) {
        return (
          <ActivityIndicator
            size="small"
            className={styles.indicator()}
            testID={testID ? `${testID}-activity-indicator` : undefined}
          />
        );
      }

      return (
        <>
          {leftIcon}
          {icon && (
            <Icon
              name={icon}
              size={computedIconSize}
              testID={testID ? `${testID}-icon` : undefined}
            />
          )}
          {text && (
            <Text
              testID={testID ? `${testID}-label` : undefined}
              className={styles.label({ className: textClassName })}
            >
              {text}
            </Text>
          )}
          {rightIcon}
        </>
      );
    }, [
      loading,
      leftIcon,
      icon,
      text,
      rightIcon,
      styles,
      testID,
      textClassName,
      computedIconSize,
    ]);

    if (animation) {
      return (
        <Pressable
          disabled={disabled || loading}
          className={styles.container({ className })}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          ref={ref}
          testID={testID}
          {...props}
        >
          {(state) => (
            <Animated.View
              style={animatedStyle}
              className="flex flex-row items-center gap-2"
            >
              {typeof children === 'function'
                ? children(state)
                : children || getButtonContent()}
            </Animated.View>
          )}
        </Pressable>
      );
    }

    return (
      <Pressable
        disabled={disabled || loading}
        className={styles.container({ className })}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        {...props}
        ref={ref}
        testID={testID}
      >
        {children || getButtonContent()}
      </Pressable>
    );
  },
);
