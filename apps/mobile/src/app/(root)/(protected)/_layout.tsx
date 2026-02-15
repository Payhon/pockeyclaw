import { Stack, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useNavigationOptions } from '@/lib/hooks/use-navigation-options';
import { useSupabaseAuth } from '@/providers';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

export default function ProtectedLayout() {
  const router = useRouter();
  const { isAuthenticated, isInitialized, isLoading } = useSupabaseAuth();
  const authHydrated = isInitialized;
  const { root, standard, scrollable } = useNavigationOptions();
  const hasRedirectedRef = useRef(false);

  // Debug logging
  useEffect(() => {
    console.log('[ProtectedLayout] Auth state:', {
      isInitialized,
      isAuthenticated,
      isLoading,
    });
  }, [isInitialized, isAuthenticated, isLoading]);

  const memoizedScreenOptions = useMemo(
    () => ({
      stack: {
        ...root,
      },
      tabs: {
        ...root,
        headerShown: false,
      },
      paywall: {
        ...standard,
        headerShown: false,
      },
      imageGenerator: {
        ...standard,
        title: 'Image Generator',
      },
      chatbot: {
        ...scrollable,
        title: 'AI Chatbot',
      },
      charts: {
        ...scrollable,
        title: 'Charts',
      },
      audioRecorder: {
        ...scrollable,
        title: 'Voice Notes',
      },
      trackerApp: {
        ...standard,
        headerShown: false,
      },
      quiz: {
        ...standard,
        headerShown: false,
      },
      analysis: {
        ...standard,
        title: 'Analysis',
      },
      voiceBot: {
        ...scrollable,
        title: 'Voice Assistant',
      },
      testWakeWord: {
        ...scrollable,
        title: 'Wake Word Test',
      },
      quickActionsDemo: {
        ...scrollable,
        title: 'Quick Actions Demo',
      },
    }),
    [root, standard, scrollable],
  );

  useEffect(() => {
    if (authHydrated && !isAuthenticated && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      router.replace('/login');
    }

    if (isAuthenticated) {
      hasRedirectedRef.current = false;
    }
  }, [authHydrated, isAuthenticated, router]);

  // Show loading while auth is initializing
  if (!authHydrated || isLoading) {
    console.log('[ProtectedLayout] Showing loading - not hydrated or loading');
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

  // Redirect effect handles navigation to login, this just prevents flash
  if (!isAuthenticated) {
    console.log('[ProtectedLayout] Not authenticated, waiting for redirect');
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
    <Stack screenOptions={memoizedScreenOptions.stack}>
      {/* TABS - Main authenticated navigation */}
      <Stack.Screen name="(tabs)" options={memoizedScreenOptions.tabs} />

      {/* FEATURES - Authenticated feature screens */}
      <Stack.Screen
        name="paywall/index"
        options={memoizedScreenOptions.paywall}
      />
      <Stack.Screen
        name="image-generator/index"
        options={memoizedScreenOptions.imageGenerator}
      />
      <Stack.Screen
        name="chatbot/index"
        options={memoizedScreenOptions.chatbot}
      />
      <Stack.Screen
        name="charts/index"
        options={memoizedScreenOptions.charts}
      />
      <Stack.Screen
        name="audio-recorder/index"
        options={memoizedScreenOptions.audioRecorder}
      />
      <Stack.Screen
        name="tracker-app/index"
        options={memoizedScreenOptions.trackerApp}
      />
      <Stack.Screen name="quiz/index" options={memoizedScreenOptions.quiz} />
      <Stack.Screen
        name="analysis/[type]"
        options={memoizedScreenOptions.analysis}
      />
      <Stack.Screen
        name="voice-bot/index"
        options={memoizedScreenOptions.voiceBot}
      />
      <Stack.Screen
        name="test-wake-word"
        options={memoizedScreenOptions.testWakeWord}
      />
      <Stack.Screen
        name="quick-actions-demo/index"
        options={memoizedScreenOptions.quickActionsDemo}
      />
    </Stack>
  );
}
