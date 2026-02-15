import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useSupabaseAuth } from '@/providers';

export const unstable_settings = {
  initialRouteName: '(public)',
};

const STACK_SCREEN_OPTIONS = Object.freeze({
  headerShown: false,
});

export default function RootLayout() {
  const { isInitialized } = useSupabaseAuth();

  // Wait for auth to be fully hydrated before making routing decisions
  if (!isInitialized) {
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
      {/* PUBLIC STACK - Only accessible when NOT authenticated */}
      <Stack.Screen name="(public)" />

      {/* MAIN STACK - Only accessible when authenticated */}
      <Stack.Screen name="(protected)" />
    </Stack>
  );
}
