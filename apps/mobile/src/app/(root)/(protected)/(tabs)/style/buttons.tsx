import React from 'react';

import { Buttons } from '@/components/demo/buttons-demo';
import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  View,
} from '@/components/ui';

export default function ButtonsDemoScreen() {
  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="py-6">
            <Buttons />
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
