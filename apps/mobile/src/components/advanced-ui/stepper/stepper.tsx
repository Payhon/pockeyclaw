import React, { useCallback, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { useThemeConfig } from '../../../lib/use-theme-config';
import { StepperContext } from './context/stepper-context';
import type { StepperProps } from './types';

export const Stepper: React.FC<StepperProps> = ({
  children,
  value: controlledValue,
  onChange: controlledOnChange,
  defaultValue = 0,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  disabled = false,
  variant = 'light',
  style,
  containerStyle,
}: StepperProps): React.ReactNode => {
  const { colors } = useThemeConfig();
  const [internalValue, setInternalValue] = React.useState(defaultValue);

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;

  const handleChange = useCallback(
    (newValue: number) => {
      const clampedValue = Math.min(Math.max(newValue, min), max);

      if (!isControlled) {
        setInternalValue(clampedValue);
      }

      controlledOnChange?.(clampedValue);
    },
    [min, max, isControlled, controlledOnChange],
  );

  const contextValue = useMemo(
    () => ({
      value,
      onChange: handleChange,
      min,
      max,
      step,
      disabled,
      variant,
    }),
    [value, handleChange, min, max, step, disabled, variant],
  );

  const isDarkMode = variant === 'dark';
  const stepperStyle = [
    styles.stepper,
    {
      borderColor: isDarkMode ? colors.border : 'rgba(0, 0, 0, 0.1)',
      backgroundColor: isDarkMode ? colors.card : 'transparent',
    },
    style,
  ];

  return (
    <StepperContext.Provider value={contextValue}>
      <Animated.View
        style={[styles.container, containerStyle]}
        layout={LinearTransition.springify().damping(14).stiffness(100)}
      >
        <Animated.View
          layout={LinearTransition.springify().damping(14).stiffness(100)}
          style={stepperStyle}
        >
          {children}
        </Animated.View>
      </Animated.View>
    </StepperContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
});
