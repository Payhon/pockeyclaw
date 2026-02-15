import React from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from './extras/icon';

export type ToggleItem = { value: string; label: string; icon?: string };
export type ToggleGroupMultipleProps = {
  value: string[];
  onValueChange: (v: string[]) => void;
  items: ToggleItem[];
  size?: 'icon' | 'default';
};

export function ToggleGroupMultiple({
  value,
  onValueChange,
  items,
  size = 'default',
}: ToggleGroupMultipleProps) {
  const toggle = (v: string) => {
    if (value.includes(v)) onValueChange(value.filter((x) => x !== v));
    else onValueChange([...value, v]);
  };
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {items.map((it) => {
        const active = value.includes(it.value);
        return (
          <Pressable
            key={it.value}
            onPress={() => toggle(it.value)}
            style={{
              paddingHorizontal: size === 'icon' ? 10 : 12,
              paddingVertical: size === 'icon' ? 8 : 10,
              borderWidth: 1,
              borderRadius: 10,
              borderColor: active ? '#0f172a' : '#cbd5e1',
              backgroundColor: active ? '#0f172a10' : 'transparent',
            }}
            accessibilityRole="button"
          >
            {it.icon ? <Icon name={it.icon as any} size={18} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export default ToggleGroupMultiple;
