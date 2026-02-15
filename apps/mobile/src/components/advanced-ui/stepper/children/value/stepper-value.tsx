import type * as React from 'react';
import { StyleSheet } from 'react-native';
import { AnimatedRollingNumber } from 'react-native-animated-rolling-numbers';
import { Easing, ReduceMotion } from 'react-native-reanimated';

import { useThemeConfig } from '@/lib/use-theme-config';

import { useStepperContext } from '../../context/stepper-context';
import type { StepperValueProps } from './types';

export const StepperValue: React.FC<StepperValueProps> = ({
  style,

  animationConfig = {
    duration: 500,
    reduceMotion: ReduceMotion.Never,
    easing: Easing.bounce,
  },
}: StepperValueProps): React.ReactNode => {
  const { value, variant } = useStepperContext();
  const { colors } = useThemeConfig();

  const textColor = variant === 'dark' ? colors.foreground : colors.background;

  return (
    <AnimatedRollingNumber
      value={Number(value)}
      useGrouping={false}
      enableCompactNotation={false}
      compactToFixed={2}
      textStyle={[styles.value, { color: textColor }, style]}
      spinningAnimationConfig={animationConfig}
    />
  );
};

const styles = StyleSheet.create({
  value: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
});
