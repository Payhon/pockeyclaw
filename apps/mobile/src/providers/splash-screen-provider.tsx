import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Text, TextInput } from 'react-native';

import { storageReady } from '@/core/storage';
import { useSupabaseAuth } from '@/providers/supabase-provider';

interface SplashScreenProviderProps {
  children: React.ReactNode;
}

/**
 * Splash screen provider that handles:
 * - Font loading
 * - Auth hydration
 * - Splash screen visibility
 * - Font configuration for Text and TextInput components
 */
export function SplashScreenProvider({ children }: SplashScreenProviderProps) {
  const { isLoading: isAuthLoading } = useSupabaseAuth();
  const [fontsLoaded, fontError] = useFonts({
    Inter: require('@assets/fonts/Inter.ttf'),
  });
  const [storageHydrated, setStorageHydrated] = useState(false);

  const [ready, setReady] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const fallbackTimeout = useRef<NodeJS.Timeout | null>(null);

  const readyToHide = useMemo(
    () => !isAuthLoading && (fontError || fontsLoaded) && storageHydrated,
    [isAuthLoading, fontError, fontsLoaded, storageHydrated],
  );

  useEffect(() => {
    SplashScreen.setOptions({
      duration: 500,
      fade: true,
    });

    SplashScreen.preventAutoHideAsync().catch(() => {
      // Expo Go will warn here; ignore in development.
    });
  }, []);

  useEffect(() => {
    let isMounted = true;

    void storageReady().then(() => {
      if (!isMounted) {
        return;
      }
      setStorageHydrated(true);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    async function prepare() {
      try {
        // Set default font globally
        if (fontsLoaded && !fontError) {
          const defaultFont = { fontFamily: 'Inter' };

          // Apply to Text
          (Text as any).defaultProps = (Text as any).defaultProps || {};
          (Text as any).defaultProps.style = [
            (Text as any).defaultProps.style,
            defaultFont,
          ];

          // Apply to TextInput
          (TextInput as any).defaultProps =
            (TextInput as any).defaultProps || {};
          (TextInput as any).defaultProps.style = [
            (TextInput as any).defaultProps.style,
            defaultFont,
          ];
        }
      } catch (_e) {
        console.warn(_e);
      } finally {
        setReady(true);
      }
    }
    prepare();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (!readyToHide || isHidden) {
      return;
    }

    SplashScreen.hideAsync()
      .then(() => {
        setIsHidden(true);
      })
      .catch(() => {
        // Rely on fallback timeout if this fails.
      });
  }, [readyToHide, isHidden]);

  useEffect(() => {
    if (isHidden) {
      return;
    }

    fallbackTimeout.current = setTimeout(() => {
      SplashScreen.hideAsync().finally(() => {
        setIsHidden(true);
      });
    }, 5000);

    return () => {
      if (fallbackTimeout.current) {
        clearTimeout(fallbackTimeout.current);
        fallbackTimeout.current = null;
      }
    };
  }, [isHidden]);

  if (fontError) {
    throw fontError;
  }

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}
