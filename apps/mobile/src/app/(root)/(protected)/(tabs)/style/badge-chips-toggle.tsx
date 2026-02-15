import React from 'react';

import { ChipGroup } from '@/components/advanced-ui/chip/chip';
import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  ToggleGroupMultiple,
  View,
} from '@/components/ui';
import { Badge } from '@/components/ui/badge';

export default function BadgeChipsToggleDemoScreen() {
  const [toggleValue, setToggleValue] = React.useState(['bold']);
  const [chipIndex, setChipIndex] = React.useState(0);

  const toggleItems = [
    { value: 'bold', label: 'Bold', icon: 'text' },
    { value: 'italic', label: 'Italic', icon: 'text' },
    { value: 'underline', label: 'Underline', icon: 'text' },
  ];

  const chips = [
    { label: 'Primary', icon: 'person-outline', activeIcon: 'person' },
    {
      label: 'Alerts',
      icon: 'notifications-outline',
      activeIcon: 'notifications',
    },
    { label: 'Messages', icon: 'chatbubble-outline', activeIcon: 'chatbubble' },
  ] as const;

  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-8 py-6">
            <View className="gap-3">
              <Text className="text-lg font-semibold">Badge</Text>
              <View className="flex-row flex-wrap gap-3">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="destructive">Destructive</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="success">Success</Badge>
              </View>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Chips</Text>
              <View className="items-center">
                <ChipGroup
                  chips={chips as any}
                  selectedIndex={chipIndex}
                  onChange={setChipIndex}
                />
                <View className="mt-3 rounded-full border border-neutral-200 px-3 py-1.5 dark:border-neutral-700">
                  <Text className="text-sm opacity-70">
                    Selected: {chips[chipIndex].label}
                  </Text>
                </View>
              </View>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Toggle</Text>
              <ToggleGroupMultiple
                value={toggleValue}
                onValueChange={setToggleValue}
                items={toggleItems}
                size="icon"
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
