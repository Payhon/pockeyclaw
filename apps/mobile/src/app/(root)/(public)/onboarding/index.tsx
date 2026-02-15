import { router, Stack } from 'expo-router';
import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';

import { FeatureButton, FocusAwareStatusBar } from '@/components/ui';
import { translate } from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';

export default function OnboardingSelection() {
  const theme = useThemeConfig();
  const optionsTitle = translate('onboarding.options_title');
  const screenOptions = useMemo(
    () => ({
      title: optionsTitle,
      headerShown: true,
    }),
    [optionsTitle],
  );

  const onboardingOptions = [
    {
      id: 'demo-one',
      title: translate('onboarding.demo_one_title'),
      icon: '🚀',
      color: '#22C55E',
      description: translate('onboarding.demo_one_description'),
      route: '/onboarding/demo-one?returnTo=/(tabs)',
      testID: 'onboarding-demo-one-option',
    },
    {
      id: 'demo-two',
      title: translate('onboarding.demo_two_title'),
      icon: '✨',
      color: '#06B6D4',
      description: translate('onboarding.demo_two_description'),
      route: '/onboarding/demo-two?returnTo=/(tabs)',
      testID: 'onboarding-demo-two-option',
    },
    // {
    //   id: 'liftwell',
    //   title: translate('onboarding.liftwell_title'),
    //   icon: '🏋️',
    //   color: '#8B5CF6',
    //   description: translate('onboarding.liftwell_description'),
    //   route: '/onboarding/liftwell?returnTo=/(tabs)',
    //   testID: 'onboarding-liftwell-option',
    // },
  ];

  const handleOptionPress = (route: string) => {
    router.push(route as any);
  };

  return (
    <>
      <FocusAwareStatusBar />
      <Stack.Screen options={screenOptions} />
      <ScrollView
        style={{ backgroundColor: theme.colors.background }}
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 py-8">
          <View className="-mx-2 flex-row flex-wrap">
            {onboardingOptions.map((option) => (
              <View key={option.id} className="w-1/2 px-2 pb-4">
                <FeatureButton
                  title={option.title}
                  icon={option.icon}
                  color={option.color}
                  description={option.description}
                  testID={option.testID}
                  onPress={() => handleOptionPress(option.route)}
                />
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </>
  );
}
