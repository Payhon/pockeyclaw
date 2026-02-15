import { ThemeProvider } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { type ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { loadSelectedTheme } from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';

interface AppThemeProviderProps {
  children: ReactNode;
}

/**
 * Theme provider that handles theme configuration and global styles
 * Splash screen and font loading are handled by SplashScreenProvider
 */
export function AppThemeProvider({ children }: AppThemeProviderProps) {
  const theme = useThemeConfig();

  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    const configureApp = async () => {
      try {
        await loadSelectedTheme();
      } catch (error) {
        console.warn(
          '[AppThemeProvider] Failed during theme configuration',
          error,
        );
      }
    };

    void configureApp();
  }, []);

  return (
    <GestureHandlerRootView
      style={styles.container}
      className={theme.dark ? 'dark' : undefined}
    >
      <View
        className={`flex-1 ${theme.dark ? 'dark bg-background' : 'bg-background'}`}
      >
        <KeyboardProvider>
          <ThemeProvider value={theme}>{children}</ThemeProvider>
        </KeyboardProvider>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
