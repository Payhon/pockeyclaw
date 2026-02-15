import React from 'react';
import { View } from 'react-native';

import { Radio } from './core/checkbox';
import { Text } from './core/text';

export type RadioOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

export type RadioGroupProps = {
  options: RadioOption[];
  value: string;
  onValueChange: (v: string) => void;
  disabled?: boolean;
  label?: string;
};

export function RadioGroup({
  options,
  value,
  onValueChange,
  disabled,
  label,
}: RadioGroupProps) {
  return (
    <View style={{ gap: 12 }}>
      {label ? <Text className="font-medium">{label}</Text> : null}
      <View style={{ gap: 12 }}>
        {options.map((opt) => (
          <Radio
            key={opt.value}
            checked={value === opt.value}
            onChange={(checked) => checked && onValueChange(opt.value)}
            label={opt.label}
            disabled={disabled || opt.disabled}
            accessibilityLabel={opt.label}
          />
        ))}
      </View>
    </View>
  );
}

export default RadioGroup;
