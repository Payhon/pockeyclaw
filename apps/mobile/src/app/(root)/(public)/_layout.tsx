import { Stack, usePathname, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useIsFirstTime } from '@/lib';
import { useSupabaseAuth } from '@/providers';

const STACK_SCREEN_OPTIONS = Object.freeze({
  headerShown: false,
});

export default function PublicLayout() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useSupabaseAuth();
  const authHydrated = isInitialized;
  const hasRedirectedRef = useRef(false);
  const onboardingRedirectRef = useRef(false);
  const pathname = usePathname();
  const isOnboardingRoute = pathname?.startsWith('/onboarding');
  const [isFirstTime] = useIsFirstTime();

  useEffect(() => {
    if (!authHydrated || isFirstTime === null) {
      return;
    }

    if (isFirstTime && !isOnboardingRoute) {
      if (!onboardingRedirectRef.current) {
        onboardingRedirectRef.current = true;
        router.replace('/onboarding/demo-one?returnTo=/(protected)/(tabs)');
      }
      return;
    }

    onboardingRedirectRef.current = false;

    if (isAuthenticated && !isOnboardingRoute) {
      if (!hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        router.replace('/(protected)/(tabs)');
      }
      return;
    }

    hasRedirectedRef.current = false;
  }, [authHydrated, isAuthenticated, isFirstTime, isOnboardingRoute, router]);

  if (!authHydrated || isFirstTime === null) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#000',
        }}
      >
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  if (isFirstTime) {
    return <Stack screenOptions={STACK_SCREEN_OPTIONS} />;
  }

  if (isAuthenticated && !isOnboardingRoute) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#000',
        }}
      >
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return <Stack screenOptions={STACK_SCREEN_OPTIONS} />;
}
