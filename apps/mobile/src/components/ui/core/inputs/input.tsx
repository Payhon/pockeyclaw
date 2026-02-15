import * as React from 'react';
import type {
  Control,
  FieldValues,
  Path,
  RegisterOptions,
} from 'react-hook-form';
import { useController } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import {
  I18nManager,
  PixelRatio,
  Pressable,
  StyleSheet,
  TextInput as NTextInput,
  View,
} from 'react-native';
import { useColorScheme } from 'react-native-css-interop';
import Animated, {
  Easing,
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { tv } from 'tailwind-variants';

import colors from '../../colors';
import { Text } from '../text';

const inputTv = tv({
  slots: {
    container: 'mb-4',
    label: 'text-grey-100 mb-1.5 text-[14px] font-medium dark:text-slate-100',
    error: 'text-sm text-danger-400 dark:text-danger-600',
  },

  variants: {
    error: {
      true: {
        label: 'text-danger-600 dark:text-danger-600',
      },
    },
  },
  defaultVariants: {
    error: false,
  },
});

export interface NInputProps extends TextInputProps {
  label?: string;
  disabled?: boolean;
  error?: string;
  showClearButton?: boolean;
  clearButtonMode?: 'never' | 'while-editing' | 'unless-editing' | 'always';
  startIcon?: React.ReactElement;
  isFocusBorderColor?: string;
  isBlurBorderColor?: string;
  isBlurValueBorderColor?: string;
  reduceMotion?: 'never' | 'always' | 'system';
  className?: string;
  containerClassName?: string;
}

type TRule<T extends FieldValues> =
  | Omit<
      RegisterOptions<T>,
      'disabled' | 'valueAsNumber' | 'valueAsDate' | 'setValueAs'
    >
  | undefined;

export type RuleType<T extends FieldValues> = { [name in keyof T]: TRule<T> };
export type InputControllerType<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  rules?: RuleType<T>;
};

interface ControlledInputProps<T extends FieldValues>
  extends NInputProps,
    InputControllerType<T> {}

export const Input = React.forwardRef<NTextInput, NInputProps>((props, ref) => {
  const {
    label,
    error,
    testID,
    showClearButton = true,
    clearButtonMode = 'while-editing',
    startIcon,
    isFocusBorderColor,
    isBlurBorderColor,
    isBlurValueBorderColor,
    reduceMotion = 'system',
    value,
    onChangeText,
    className,
    containerClassName,
    placeholderTextColor: customPlaceholderColor,
    ...inputProps
  } = props;

  const [isFocussed, setIsFocussed] = React.useState(false);
  const { colorScheme } = useColorScheme();
  const inputRef = React.useRef<NTextInput>(null);
  const fontScale = PixelRatio.getFontScale();
  const animatedValue = useSharedValue(0);

  // Handle focus and blur events with animations
  const handleFocus = React.useCallback(() => {
    setIsFocussed(true);
    animatedValue.value = withTiming(1, {
      duration: 350,
      easing: Easing.in(Easing.linear),
      reduceMotion:
        reduceMotion === 'never'
          ? ReduceMotion.Never
          : reduceMotion === 'always'
            ? ReduceMotion.Always
            : ReduceMotion.System,
    });
  }, [animatedValue, reduceMotion]);

  const handleBlur = React.useCallback(() => {
    setIsFocussed(false);
    animatedValue.value = withTiming(0, {
      duration: 250,
      easing: Easing.out(Easing.linear),
      reduceMotion:
        reduceMotion === 'never'
          ? ReduceMotion.Never
          : reduceMotion === 'always'
            ? ReduceMotion.Always
            : ReduceMotion.System,
    });
  }, [animatedValue, reduceMotion]);

  // Memoize color values to prevent unnecessary re-renders
  const errorColor = React.useMemo(() => colors.danger[600], []);
  const darkBlurColor = React.useMemo(() => colors.neutral[700], []);
  const lightBlurColor = React.useMemo(() => colors.neutral[300], []);
  const darkBlurValueColor = React.useMemo(() => colors.neutral[600], []);
  const darkFocusColor = React.useMemo(() => colors.neutral[400], []);
  const lightFocusColor = React.useMemo(() => colors.neutral[500], []);

  // Animated border style - only apply if no className override
  const borderStyle = useAnimatedStyle(() => {
    'worklet';

    // If className is provided, don't apply border animation
    if (className) {
      return {};
    }

    let fromColor: string;
    let toColor: string;

    if (error) {
      // Error state - always red regardless of focus
      fromColor = errorColor;
      toColor = errorColor;
    } else {
      // No error state - handle normal cases
      if (value) {
        // Has value
        fromColor =
          isBlurValueBorderColor ||
          (colorScheme === 'dark' ? darkBlurValueColor : lightBlurColor);
      } else {
        // No value
        fromColor =
          isBlurBorderColor ||
          (colorScheme === 'dark' ? darkBlurColor : lightBlurColor);
      }

      // Focus color
      toColor =
        isFocusBorderColor ||
        (colorScheme === 'dark' ? darkFocusColor : lightFocusColor);
    }

    return {
      borderColor: interpolateColor(
        animatedValue.value,
        [0, 1],
        [fromColor, toColor],
      ),
    };
  });

  const styles = React.useMemo(
    () =>
      inputTv({
        error: Boolean(error),
      }),
    [error],
  );

  // Theme-aware placeholder color - use prop if provided
  const placeholderColor = React.useMemo(() => {
    if (customPlaceholderColor) {
      return customPlaceholderColor;
    }
    return colorScheme === 'dark' ? colors.slate[500] : colors.slate[400];
  }, [colorScheme, customPlaceholderColor]);

  // Theme-aware text color
  const textColor = React.useMemo(() => {
    if (props.disabled) {
      return colorScheme === 'dark' ? colors.slate[500] : colors.slate[400];
    }
    return colorScheme === 'dark' ? colors.white : colors.black;
  }, [colorScheme, props.disabled]);

  // Background color
  const bgColor = React.useMemo(() => {
    if (props.disabled) {
      return colorScheme === 'dark' ? colors.slate[800] : colors.slate[100];
    }
    return 'transparent';
  }, [colorScheme, props.disabled]);

  // Clear button logic
  const shouldShowClearButton = React.useMemo(() => {
    if (!showClearButton || !value || props.disabled) return false;

    switch (clearButtonMode) {
      case 'never':
        return false;
      case 'while-editing':
        return isFocussed;
      case 'unless-editing':
        return !isFocussed;
      case 'always':
        return true;
      default:
        return false;
    }
  }, [showClearButton, value, props.disabled, clearButtonMode, isFocussed]);

  const handleClear = React.useCallback(() => {
    if (onChangeText) {
      onChangeText('');
    }
    // Use setTimeout to ensure focus happens after state update
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  }, [onChangeText]);

  // Set ref
  React.useImperativeHandle(ref, () => inputRef.current!);

  return (
    <View className={containerClassName || styles.container()}>
      {label && (
        <Text
          testID={testID ? `${testID}-label` : undefined}
          className={styles.label()}
        >
          {label}
        </Text>
      )}
      <Animated.View
        className={className}
        style={[
          // Always apply layout styles
          {
            flexDirection: 'row',
            alignItems: 'center',
          },
          // Only apply default styling if no className override
          !className && {
            borderWidth: 1,
            borderRadius: 16,
            minHeight: 54 * fontScale,
            backgroundColor: bgColor,
            opacity: props.disabled ? 0.6 : 1,
          },
          // Only apply border animation if no className
          !className && borderStyle,
        ]}
      >
        {startIcon && (
          <View
            style={{
              marginLeft: I18nManager.isRTL ? 8 : 16,
              marginRight: I18nManager.isRTL ? 16 : 8,
            }}
          >
            {startIcon}
          </View>
        )}
        <NTextInput
          ref={inputRef}
          testID={testID}
          placeholderTextColor={placeholderColor}
          onBlur={handleBlur}
          onFocus={handleFocus}
          value={value}
          onChangeText={onChangeText}
          editable={!props.disabled}
          {...inputProps}
          style={StyleSheet.flatten([
            {
              flex: 1,
              color: textColor,
              fontSize: 16,
              paddingVertical: 16,
              paddingHorizontal: startIcon ? 8 : 16,
              writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
              textAlign: I18nManager.isRTL ? 'right' : 'left',
            },
            inputProps.style,
          ])}
        />
        {shouldShowClearButton && (
          <Pressable
            onPress={handleClear}
            onPressIn={(e) => e.stopPropagation()}
            style={{
              marginLeft: I18nManager.isRTL ? 16 : 8,
              marginRight: I18nManager.isRTL ? 8 : 16,
              padding: 4,
            }}
            hitSlop={8}
            accessibilityLabel="Clear input"
            accessibilityRole="button"
          >
            <Text
              style={{
                color: colors.slate[400],
                fontSize: 20,
                fontWeight: '600',
                lineHeight: 20,
              }}
            >
              ×
            </Text>
          </Pressable>
        )}
      </Animated.View>
      {error && (
        <Text
          testID={testID ? `${testID}-error` : undefined}
          className={styles.error()}
        >
          {error}
        </Text>
      )}
    </View>
  );
});

// only used with react-hook-form
export function ControlledInput<T extends FieldValues>(
  props: ControlledInputProps<T>,
) {
  const { name, control, rules, ...inputProps } = props;

  const { field, fieldState } = useController({ control, name, rules });
  return (
    <Input
      ref={field.ref}
      autoCapitalize="none"
      onChangeText={field.onChange}
      value={typeof field.value === 'string' ? field.value : ''}
      {...inputProps}
      error={fieldState.error?.message}
    />
  );
}
