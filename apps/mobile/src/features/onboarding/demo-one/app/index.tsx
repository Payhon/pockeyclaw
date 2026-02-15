import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';

import { FocusAwareStatusBar, SafeAreaView } from '@/components/ui';
import { useIsFirstTime } from '@/lib/hooks';

import { Onboarding } from '../../components/onboarding';
import { AppOnboardingData } from '../data';

/**
 * Demo One Onboarding Screen
 * Displays the new multi-step onboarding flow with animations
 */
export default function DemoOneOnboarding() {
  const router = useRouter();
  const params = useLocalSearchParams<{ returnTo?: string }>();
  const [, completeOnboarding] = useIsFirstTime();

  const handleComplete = () => {
    console.log('[DemoOneOnboarding] Completing onboarding…');
    completeOnboarding(); // ← writes flag & flushes
    const returnTo = params.returnTo as string | undefined;
    if (returnTo) {
      console.log(`[DemoOneOnboarding] Returning to ${returnTo}…`);
      router.replace(returnTo as any);
      return;
    }
    console.log('[DemoOneOnboarding] Navigating to login…');
    router.replace('/(auth)/login'); // default behavior
  };

  return (
    <SafeAreaView className="flex-1">
      <FocusAwareStatusBar />
      <Onboarding
        data={AppOnboardingData}
        onComplete={handleComplete}
        testID="demo-one-onboarding"
      />
    </SafeAreaView>
  );
}
