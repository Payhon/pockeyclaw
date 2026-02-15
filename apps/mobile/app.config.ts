import type { ConfigContext, ExpoConfig } from '@expo/config';

import { ClientEnv, Env } from './env';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: Env.NAME,
  description: `${Env.NAME} Mobile App`,
  owner: Env.EXPO_ACCOUNT_OWNER,
  scheme: Env.SCHEME,
  slug: Env.SCHEME,
  version: Env.VERSION.toString(),
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  updates: {
    fallbackToCacheTimeout: 0,
    url: `https://u.expo.dev/${Env.EAS_PROJECT_ID}`,
  },
  assetBundlePatterns: ['**/*'],

  ios: {
    supportsTablet: true,
    bundleIdentifier: Env.BUNDLE_ID,
    config: {
      usesNonExemptEncryption: false,
    },
    infoPlist: {
      NSCameraUsageDescription:
        'This app needs camera access to take photos and record video.',
      NSPhotoLibraryUsageDescription:
        'This app needs access to your photo library so you can pick photos and videos.',
      NSPhotoLibraryAddUsageDescription:
        'This app needs permission to save photos and videos to your library.',
      // Feature-specific permissions will be added by CLI:
      // - voice-bot/wake-word adds: NSMicrophoneUsageDescription, UIBackgroundModes
    },
  },

  experiments: {
    typedRoutes: true,
  },

  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#000000',
    },
    package: Env.PACKAGE,
    permissions: [
      // Core permissions
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.CAMERA',
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_MEDIA_VIDEO',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.ACCESS_NETWORK_STATE',
      'android.permission.INTERNET',
      // Feature-specific permissions will be added by CLI:
      // - voice-bot/wake-word adds: RECORD_AUDIO, WAKE_LOCK, MODIFY_AUDIO_SETTINGS, BLUETOOTH, SYSTEM_ALERT_WINDOW
    ],
  },

  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },

  plugins: [
    // Core plugins
    [
      'expo-splash-screen',
      {
        backgroundColor: '#000000',
        image: './assets/splash-icon.png',
        imageWidth: 150,
      },
    ],
    [
      'expo-font',
      {
        fonts: ['./assets/fonts/Inter.ttf'],
      },
    ],
    'expo-localization',
    'expo-quick-actions',
    [
      'expo-router',
      {
        root: './src/app',
      },
    ],
    'expo-notifications',
    'expo-secure-store',
    'expo-video',
    'expo-web-browser',
    [
      'expo-camera',
      {
        cameraPermission:
          'Allow $(PRODUCT_NAME) to use the camera to take photos and record video.',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'Allow $(PRODUCT_NAME) to access your photo library.',
        savePhotosPermission:
          'Allow $(PRODUCT_NAME) to save photos and videos to your library.',
      },
    ],
  ],

  extra: {
    ...ClientEnv,
    eas: {
      projectId: Env.EAS_PROJECT_ID,
    },
    router: {
      root: './src/app',
    },
  },
});
