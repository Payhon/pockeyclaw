import { Stack, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useSupabaseAuth } from '@/providers';

const STACK_SCREEN_OPTIONS = Object.freeze({
  headerShown: false,
});

export default function AuthLayout() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useSupabaseAuth();
  const authHydrated = isInitialized;
  const hasRedirectedRef = useRef(false);

  useEffect(() => {
    if (authHydrated && isAuthenticated && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      router.replace('/(protected)/(tabs)');
    }

    if (!isAuthenticated) {
      hasRedirectedRef.current = false;
    }
  }, [authHydrated, isAuthenticated, router]);

  if (!authHydrated) {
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

  if (isAuthenticated) {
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

  return (
    <Stack screenOptions={STACK_SCREEN_OPTIONS}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}
