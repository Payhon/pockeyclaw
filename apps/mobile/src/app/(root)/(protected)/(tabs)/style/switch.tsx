import React from 'react';
import { ScrollView, View } from 'react-native';

import AnimatedSwitchShowcase from '@/components/advanced-ui/switch/demo';
import { FocusAwareStatusBar, Text } from '@/components/ui';
import { CustomSwitch } from '@/components/ui/custom-switch';
import { Switch } from '@/components/ui/switch';

export default function SwitchDemoScreen() {
  const [on, setOn] = React.useState(false);
  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="flex-1 px-4">
        <View className="gap-6 py-6">
          <View className="flex-row items-center gap-4">
            <Text className="text-lg font-semibold">Default</Text>
            <Switch value={on} onValueChange={setOn} />
            <Text>{on ? 'On' : 'Off'}</Text>
          </View>
          <View className="flex-row items-center gap-4">
            <Text className="text-lg font-semibold">Disabled</Text>
            <Switch disabled value />
          </View>

          <View className="gap-2">
            <Text className="text-lg font-semibold">Custom Switches</Text>
            <View className="flex-row items-center gap-6">
              <CustomSwitch value={on} onValueChange={setOn} size="sm" />
              <CustomSwitch value={on} onValueChange={setOn} size="md" />
              <CustomSwitch value={on} onValueChange={setOn} size="lg" />
            </View>
            <View className="flex-row items-center gap-4">
              <Text>Disabled</Text>
              <CustomSwitch value={true} onValueChange={() => {}} disabled />
            </View>
          </View>
        </View>

        <View className="gap-3">
          <Text className="text-lg font-semibold">Animated Switches</Text>
          <AnimatedSwitchShowcase />
        </View>
      </ScrollView>
    </>
  );
}
