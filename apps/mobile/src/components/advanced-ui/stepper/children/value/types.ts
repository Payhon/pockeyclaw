import type { StyleProp, TextStyle } from 'react-native';
import type {
  EasingFunction,
  EasingFunctionFactory,
  ReduceMotion,
} from 'react-native-reanimated';

export interface StepperValueProps {
  style?: StyleProp<TextStyle>;
  animationConfig?: {
    duration: number;
    reduceMotion: ReduceMotion;
    easing: EasingFunction | EasingFunctionFactory;
  };
}

export interface StepperValueRenderProps {
  value: number;
  children?: React.ReactNode;
}

export interface StepperValueContextType {
  value: number;
  setValue: (value: number) => void;
}
