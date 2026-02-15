import React from 'react';

import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Spinner,
  Text,
  View,
} from '@/components/ui';

export default function SpinnerDemoScreen() {
  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-8 py-6">
            <View className="gap-3">
              <Text className="text-lg font-semibold">Variants</Text>
              <View className="gap-4">
                <View className="flex-row items-center gap-4">
                  <Spinner variant="default" />
                  <Text>Default</Text>
                </View>
                <View className="flex-row items-center gap-4">
                  <Spinner variant="cirlce" color="#3b82f6" />
                  <Text>Circle</Text>
                </View>
                <View className="flex-row items-center gap-4">
                  <Spinner variant="dots" color="#10b981" />
                  <Text>Dots</Text>
                </View>
                <View className="flex-row items-center gap-4">
                  <Spinner variant="pulse" color="#f59e0b" />
                  <Text>Pulse</Text>
                </View>
                <View className="flex-row items-center gap-4">
                  <Spinner variant="bars" color="#ef4444" />
                  <Text>Bars</Text>
                </View>
                <View className="flex-row items-center gap-4">
                  <Spinner variant="icon" color="#8b5cf6" />
                  <Text>Icon</Text>
                </View>
              </View>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Sizes</Text>
              <View className="flex-row items-center gap-6">
                <Spinner size="sm" />
                <Spinner size="default" />
                <Spinner size="lg" />
              </View>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Color Grid</Text>
              <View className="flex-row flex-wrap gap-6">
                {[
                  { c: '#3b82f6', l: 'Blue', v: 'default' as const },
                  { c: '#10b981', l: 'Green', v: 'dots' as const },
                  { c: '#f59e0b', l: 'Orange', v: 'pulse' as const },
                  { c: '#ef4444', l: 'Red', v: 'bars' as const },
                  { c: '#8b5cf6', l: 'Purple', v: 'cirlce' as const },
                ].map(({ c, l, v }) => (
                  <View key={c} className="items-center" style={{ gap: 8 }}>
                    <Spinner variant={v} color={c} />
                    <Text className="text-xs opacity-70">{l}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
