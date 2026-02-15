import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { StepperContextProps } from './context/types';

export interface StepperProps extends Partial<StepperContextProps> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  orientation?: 'horizontal' | 'vertical';
}
