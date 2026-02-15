import React from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export type CustomSwitchProps = {
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  trackOnColor?: string;
  trackOffColor?: string;
  thumbColor?: string;
};

const sizes = {
  sm: { w: 36, h: 20, pad: 2, thumb: 16 },
  md: { w: 44, h: 26, pad: 3, thumb: 20 },
  lg: { w: 56, h: 32, pad: 4, thumb: 24 },
};

export function CustomSwitch({
  value,
  onValueChange,
  disabled,
  size = 'md',
  trackOnColor = '#10b981',
  trackOffColor = '#e5e7eb',
  thumbColor = '#ffffff',
}: CustomSwitchProps) {
  const cfg = sizes[size];
  const offset = useSharedValue(value ? cfg.w - cfg.thumb - cfg.pad : cfg.pad);

  React.useEffect(() => {
    offset.value = withTiming(value ? cfg.w - cfg.thumb - cfg.pad : cfg.pad, {
      duration: 150,
    });
  }, [value, cfg.w, cfg.thumb, cfg.pad, offset]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  const toggle = () => {
    if (disabled) return;
    onValueChange(!value);
  };

  return (
    <Pressable
      onPress={toggle}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
    >
      <View
        style={{
          width: cfg.w,
          height: cfg.h,
          borderRadius: cfg.h / 2,
          backgroundColor: value ? trackOnColor : trackOffColor,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: cfg.pad,
              width: cfg.thumb,
              height: cfg.thumb,
              borderRadius: cfg.thumb / 2,
              backgroundColor: thumbColor,
              // simple shadow
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 2,
              elevation: 1,
            },
            thumbStyle,
          ]}
        />
      </View>
    </Pressable>
  );
}

export default CustomSwitch;
