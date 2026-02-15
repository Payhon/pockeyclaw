import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Modal,
  View,
  type ViewStyle,
} from 'react-native';
import { tv } from 'tailwind-variants';

import { Text } from './text';

// Types
const spinnerStyles = tv({
  slots: {
    container: 'items-center justify-center',
    label: 'text-center',
    dotsContainer: 'flex-row',
    dot: 'mx-1 rounded-full',
    barsContainer: 'flex-row items-center',
    bar: 'mx-px',
  },
  variants: {
    size: {
      sm: { label: 'text-sm', container: 'gap-1.5' },
      default: { label: 'text-base', container: 'gap-2' },
      lg: { label: 'text-lg', container: 'gap-2.5' },
      icon: { label: 'text-base', container: 'gap-2' },
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

export type SpinnerSize = 'default' | 'sm' | 'lg' | 'icon';
export type SpinnerVariant =
  | 'default'
  | 'cirlce'
  | 'dots'
  | 'pulse'
  | 'bars'
  | 'icon';

interface SpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  label?: string;
  showLabel?: boolean;
  style?: ViewStyle & { className?: string };
  color?: string;
  thickness?: number;
  speed?: 'slow' | 'normal' | 'fast';
}

interface LoadingOverlayProps extends SpinnerProps {
  visible: boolean;
  backdrop?: boolean;
  backdropColor?: string;
  backdropOpacity?: number;
  onRequestClose?: () => void;
}

interface SpinnerConfig {
  size: number;
  iconSize: number;
  fontSize: number;
  gap: number;
  thickness: number;
}

// Configuration
const sizeConfig: Record<SpinnerSize, SpinnerConfig> = {
  sm: { size: 16, iconSize: 16, fontSize: 12, gap: 6, thickness: 2 },
  default: {
    size: 24,
    iconSize: 24,
    fontSize: 14,
    gap: 8,
    thickness: 2,
  },
  lg: { size: 32, iconSize: 32, fontSize: 16, gap: 10, thickness: 3 },
  icon: { size: 24, iconSize: 24, fontSize: 14, gap: 8, thickness: 2 },
};

const speedConfig = {
  slow: 1500,
  normal: 1000,
  fast: 500,
};

// Main Spinner Component
export function Spinner({
  size = 'default',
  variant = 'default',
  label,
  showLabel = false,
  style,
  color,
  speed = 'normal',
}: SpinnerProps) {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const dotsAnim = useRef([
    new Animated.Value(0.3),
    new Animated.Value(0.3),
    new Animated.Value(0.3),
  ]).current;
  const barsAnim = useRef([
    new Animated.Value(0.3),
    new Animated.Value(0.3),
    new Animated.Value(0.3),
    new Animated.Value(0.3),
  ]).current;

  const {
    container,
    label: labelStyle,
    dotsContainer,
    dot,
    barsContainer,
    bar,
  } = spinnerStyles({ size });

  const config = sizeConfig[size];
  const spinnerColor = color || 'text-primary'; // Use Tailwind color class
  const animationDuration = speedConfig[speed];

  // Rotation animation
  useEffect(() => {
    if (variant === 'cirlce') {
      const rotateAnimation = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: animationDuration,
          useNativeDriver: true,
        }),
      );
      rotateAnimation.start();
      return () => rotateAnimation.stop();
    }
  }, [rotateAnim, variant, animationDuration]);

  // Pulse animation
  useEffect(() => {
    if (variant === 'pulse') {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: animationDuration / 2,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: animationDuration / 2,
            useNativeDriver: true,
          }),
        ]),
      );
      pulseAnimation.start();
      return () => pulseAnimation.stop();
    }
  }, [pulseAnim, variant, animationDuration]);

  // Dots animation
  useEffect(() => {
    if (variant === 'dots') {
      const createDotAnimation = (animValue: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(animValue, {
              toValue: 1,
              duration: animationDuration / 3,
              useNativeDriver: true,
            }),
            Animated.timing(animValue, {
              toValue: 0.3,
              duration: animationDuration / 3,
              useNativeDriver: true,
            }),
          ]),
        );

      const animations = dotsAnim.map((anim, index) =>
        createDotAnimation(anim, index * (animationDuration / 6)),
      );

      animations.forEach((anim) => anim.start());
      return () => animations.forEach((anim) => anim.stop());
    }
  }, [dotsAnim, variant, animationDuration]);

  // Bars animation
  useEffect(() => {
    if (variant === 'bars') {
      const createBarAnimation = (animValue: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(animValue, {
              toValue: 1,
              duration: animationDuration / 4,
              useNativeDriver: true,
            }),
            Animated.timing(animValue, {
              toValue: 0.3,
              duration: animationDuration / 4,
              useNativeDriver: true,
            }),
          ]),
        );

      const animations = barsAnim.map((anim, index) =>
        createBarAnimation(anim, index * (animationDuration / 8)),
      );

      animations.forEach((anim) => anim.start());
      return () => animations.forEach((anim) => anim.stop());
    }
  }, [barsAnim, variant, animationDuration]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const renderSpinner = () => {
    switch (variant) {
      case 'default':
        return <ActivityIndicator size={config.size} color={spinnerColor} />;
      case 'cirlce':
        return (
          <Animated.View
            className="border-transparent border-b-primary border-r-primary"
            style={[
              {
                width: config.size,
                height: config.size,
                borderRadius: config.size / 2,
                borderWidth: config.thickness,
                transform: [{ rotate: spin }],
              },
            ]}
          />
        );
      case 'pulse':
        return (
          <Animated.View
            className="rounded-full"
            style={[
              {
                width: config.size,
                height: config.size,
                backgroundColor: spinnerColor,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
        );
      case 'dots':
        return (
          <View className={dotsContainer()}>
            {dotsAnim.map((anim, index) => (
              <Animated.View
                key={index}
                className={dot()}
                style={[
                  {
                    width: config.size / 3,
                    height: config.size / 3,
                    backgroundColor: spinnerColor,
                    opacity: anim,
                  },
                ]}
              />
            ))}
          </View>
        );
      case 'bars':
        return (
          <View className={barsContainer()}>
            {barsAnim.map((anim, index) => (
              <Animated.View
                key={index}
                className={bar()}
                style={[
                  {
                    width: config.size / 5,
                    height: config.size,
                    backgroundColor: spinnerColor,
                    opacity: anim,
                  },
                ]}
              />
            ))}
          </View>
        );
      case 'icon':
        return (
          <Ionicons
            name="refresh"
            size={config.iconSize}
            color={spinnerColor}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View className={container({ class: style?.className })} style={style}>
      {renderSpinner()}
      {showLabel && label && <Text className={labelStyle()}>{label}</Text>}
    </View>
  );
}

// Loading Overlay Component
export function LoadingOverlay({
  visible,
  label,
  showLabel = true,
  backdrop = true,
  backdropColor,
  backdropOpacity = 0.3,
  onRequestClose,
  ...spinnerProps
}: LoadingOverlayProps) {
  if (!visible) {
    return null;
  }

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onRequestClose}
    >
      <View className="flex-1 items-center justify-center">
        {backdrop && (
          <View
            className="absolute inset-0"
            style={{
              backgroundColor: backdropColor || 'black',
              opacity: backdropOpacity,
            }}
          />
        )}
        <View className="items-center rounded-lg bg-background p-5">
          <Spinner {...spinnerProps} />
          {showLabel && label && (
            <Text className="mt-4 text-foreground">{label}</Text>
          )}
        </View>
      </View>
    </Modal>
  );
}

// Inline Loader Component (for buttons, etc.)
export function InlineLoader({
  size = 'sm',
  variant = 'default',
  color,
}: Omit<SpinnerProps, 'label' | 'showLabel'>) {
  return <Spinner size={size} variant={variant} color={color} />;
}

// Button Spinner Component - optimized for button usage
export function ButtonSpinner({
  size = 'sm',
  variant = 'default',
  color,
}: Omit<SpinnerProps, 'label' | 'showLabel'>) {
  return (
    <Spinner
      size={size}
      variant={variant}
      color={color || 'text-primary-foreground'}
    />
  );
}
