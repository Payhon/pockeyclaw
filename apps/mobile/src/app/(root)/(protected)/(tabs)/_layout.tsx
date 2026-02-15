import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { SplashScreen, Tabs, useRouter } from 'expo-router';
import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Platform } from 'react-native';

import {
  Feed as DevicesIcon,
  Home,
  Settings as SettingsIcon,
  Style as StyleIcon,
  User as UserIcon,
} from '@/components/ui/icons';
import { translate } from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';
import { useSupabaseAuth } from '@/providers';

export default function TabLayout() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useSupabaseAuth();
  const authHydrated = isInitialized;
  const theme = useThemeConfig();
  const hasRedirectedRef = useRef(false);

  const hideSplash = useCallback(async () => {
    await SplashScreen.hideAsync();
  }, []);

  // Hide splash screen once auth is fully hydrated
  useEffect(() => {
    if (authHydrated) {
      hideSplash();
    }
  }, [hideSplash, authHydrated]);

  // Handle authentication redirect logic
  useEffect(() => {
    if (!authHydrated) {
      return;
    }

    if (!isAuthenticated && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      router.replace('/login');
      return;
    }

    if (isAuthenticated) {
      hasRedirectedRef.current = false;
    }
  }, [authHydrated, isAuthenticated, router]);

  // Translated titles
  const homeTitle = translate('home.title');
  const styleTitle = translate('style.title');
  const profileTitle = translate('profile.title');
  const settingsTitle = translate('settings.title');
  const devicesTitle = translate('devices.title');

  // Memoized tab screen options
  const tabsScreenOptions = useMemo(
    () => ({
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.secondaryForeground,
      tabBarStyle: {
        backgroundColor: theme.colors.background,
        borderTopColor: theme.colors.border,
        ...(Platform.OS === 'android' && {
          height: 112,
          paddingTop: 4,
        }),
      },
    }),
    [
      theme.colors.background,
      theme.colors.border,
      theme.colors.primary,
      theme.colors.secondaryForeground,
    ],
  );

  // Wait for auth to be fully hydrated before making routing decisions
  if (!authHydrated || !isAuthenticated) {
    return null; // Parent layout handles loading state
  }

  if (isLiquidGlassAvailable()) {
    return (
      <>
        <NativeTabs>
          <NativeTabs.Trigger name="index">
            <Icon sf="house" />
            <Label>Home</Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="style" disableScrollToTop>
            <Icon sf="paintpalette.fill" />
            <Label>Style</Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="profile">
            <Icon sf="person.fill" />
            <Label>Profile</Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="devices">
            <Icon sf="desktopcomputer" />
            <Label>Devices</Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="settings">
            <Icon sf="gear" />
            <Label>Settings</Label>
          </NativeTabs.Trigger>
        </NativeTabs>
      </>
    );
  }
  return (
    <>
      <Tabs screenOptions={tabsScreenOptions}>
        <Tabs.Screen
          name="index"
          options={{
            title: homeTitle,
            tabBarIcon: ({ color }) => <Home color={color} />,
            tabBarButtonTestID: 'home-tab',
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="style"
          options={{
            title: styleTitle,
            headerShown: true,
            headerTintColor: theme.colors.text,
            headerTitleAlign: 'center',
            headerShadowVisible: false,
            tabBarIcon: ({ color }) => <StyleIcon color={color} />,
            tabBarButtonTestID: 'style-tab',
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: profileTitle,
            headerShown: true,
            headerTintColor: theme.colors.text,
            headerTitleAlign: 'center',
            headerShadowVisible: false,
            tabBarIcon: ({ color }) => <UserIcon color={color} />,
            tabBarButtonTestID: 'profile-tab',
          }}
        />
        <Tabs.Screen
          name="devices"
          options={{
            title: devicesTitle,
            headerShown: true,
            headerTintColor: theme.colors.text,
            headerTitleAlign: 'center',
            headerShadowVisible: false,
            tabBarIcon: ({ color }) => <DevicesIcon color={color} />,
            tabBarButtonTestID: 'devices-tab',
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: settingsTitle,
            headerShown: true,
            headerTintColor: theme.colors.text,
            headerTitleAlign: 'center',
            headerShadowVisible: false,
            tabBarIcon: ({ color }) => <SettingsIcon color={color} />,
            tabBarButtonTestID: 'settings-tab',
          }}
        />
      </Tabs>
    </>
  );
}
