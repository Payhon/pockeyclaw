import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';

import SwipeSlider from '@/components/advanced-ui/sliders/swipe-slider';
import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import { useThemeConfig } from '@/lib/use-theme-config';

export default function SlidersScreen() {
  const { colors } = useThemeConfig();
  const onDone = (label: string) => () => {
    // Demo slider completion - no logging needed for style demo
  };
  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-6 py-6">
            <Text className="text-lg font-semibold">Sliders</Text>

            <View className="items-center">
              <SwipeSlider
                onSwipeComplete={onDone('Payment')}
                initialTrackColor={colors.border}
                completeTrackColor={colors.success}
                sliderBackgroundColor={colors.primaryForeground}
                textColor={colors.foreground}
                initialText="Slide to Pay $50.00"
                completeText="Processing..."
                endIcon={
                  <MaterialIcons
                    name="payment"
                    size={24}
                    color={colors.success}
                  />
                }
                startIcon={
                  <MaterialIcons
                    name="double-arrow"
                    size={24}
                    color={colors.success}
                  />
                }
                borderRadius={25}
                sliderSize={56}
                sliderTrackHeight={70}
                enableHaptics
                reduceMotion="never"
              />
            </View>

            <View className="items-center">
              <SwipeSlider
                onSwipeComplete={onDone('Confirm')}
                initialTrackColor={colors.muted}
                completeTrackColor={colors.primary}
                sliderBackgroundColor={colors.primaryForeground}
                textColor={colors.mutedForeground}
                initialText="Slide to Confirm"
                completeText="Confirmed!"
                startIcon={
                  <AntDesign
                    name="double-right"
                    size={24}
                    color={colors.accent}
                  />
                }
                endIcon={
                  <AntDesign
                    name="check-circle"
                    size={24}
                    color={colors.success}
                  />
                }
                borderRadius={12}
                sliderSize={50}
                sliderTrackHeight={60}
                reduceMotion="never"
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
