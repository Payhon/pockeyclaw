import { View } from 'react-native';

import GlowingButton, { presets } from './glowing-button';

const presetNames = Object.keys(presets) as (keyof typeof presets)[];

export default function DemoGlowingButtons() {
  return (
    <View className="gap-y-12 py-12">
      {presetNames.map((presetKey) => (
        <GlowingButton
          key={presetKey}
          preset={presetKey}
          label={`Preset: ${presetKey}`}
        />
      ))}
    </View>
  );
}
