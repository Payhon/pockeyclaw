import React from 'react';

import DropdownPickerPage from '@/components/demo/dropdown-picker-demo';
import {
  FocusAwareStatusBar,
  Picker,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';

export default function PickerDropdownScreen() {
  const [value, setValue] = React.useState('');
  const options = [
    { label: 'United States', value: 'us' },
    { label: 'Canada', value: 'ca' },
    { label: 'United Kingdom', value: 'uk' },
    { label: 'Germany', value: 'de' },
    { label: 'France', value: 'fr' },
    { label: 'Japan', value: 'jp' },
    { label: 'Australia', value: 'au' },
    { label: 'Brazil', value: 'br' },
    { label: 'India', value: 'in' },
    { label: 'China', value: 'cn' },
  ];

  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-8 py-6">
            <View className="gap-3">
              <Text className="text-lg font-semibold">Picker</Text>
              <Picker
                options={options}
                value={value}
                onValueChange={setValue}
                placeholder="Select a country..."
                searchable
                searchPlaceholder="Search countries..."
                modalTitle="Countries"
              />
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Dropdown Picker</Text>
              <DropdownPickerPage />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
