import { Env } from '@env';
import type React from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';

import {
  Button,
  FocusAwareStatusBar,
  handleError,
  Text,
} from '@/components/ui';
import { User as UserIcon } from '@/components/ui/icons';
import { defaultCacheService } from '@/core/cache';
import { error as logError } from '@/core/logging';
import { createSafeMMKV, storage } from '@/core/storage/mmkv';
import { useAuth } from '@/features/authentication/services';
import { DebugInfo } from '@/features/settings/ui/debug-info';
import { translate } from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';

/**
 * Simple profile item component for displaying profile information
 */
const ProfileItem = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-1 flex-row items-center justify-between p-3.5">
    <Text className="text-base">{label}</Text>
    <Text className="text-neutral-600 dark:text-white">{value}</Text>
  </View>
);

/**
 * Simple profile container component with regular string title
 */
const ProfileContainer = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <>
    <Text className="pb-2 pt-4 text-lg font-medium">{title}</Text>
    <View className="rounded-md border border-neutral-200 dark:border-neutral-700 dark:bg-neutral-900">
      {children}
    </View>
  </>
);

export default function Profile() {
  const { userQuery, isLoading, signOut } = useAuth();
  const theme = useThemeConfig();
  const isDarkMode = theme.dark;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const user = userQuery;
  const displayName = user?.name || translate('profile.guest');
  const email = user?.email || translate('profile.no_email');
  const credits = user?.credits || 0;
  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString()
    : translate('profile.unknown');

  const getAllMMKVData = (
    mmkvInstance: ReturnType<typeof createSafeMMKV>,
    instanceName: string,
  ) => {
    const keys = mmkvInstance.getAllKeys();
    const data = keys.map((key) => {
      const str = mmkvInstance.getString(key);
      if (str !== undefined) return { key, value: str, type: 'string' };

      const num = mmkvInstance.getNumber(key);
      if (num !== undefined) return { key, value: num, type: 'number' };

      const bool = mmkvInstance.getBoolean(key);
      if (bool !== undefined) return { key, value: bool, type: 'boolean' };

      return { key, value: null, type: 'unknown' };
    });

    return { instanceName, keys: keys.length, data };
  };

  const handleViewAllMMKVData = () => {
    try {
      const legacyData = getAllMMKVData(storage, 'Legacy Storage');

      const cacheServiceInstance = createSafeMMKV();
      const cacheData = getAllMMKVData(cacheServiceInstance, 'Cache Service');

      const allData = [legacyData, cacheData];

      let displayText = '';
      let totalKeys = 0;

      allData.forEach(({ instanceName, keys, data }) => {
        totalKeys += keys;
        displayText += `\n=== ${instanceName} (${keys} keys) ===\n`;

        if (data.length === 0) {
          displayText += 'No data found\n';
        } else {
          data.forEach(({ key, value, type }) => {
            let displayValue = String(value);
            if (type === 'string' && displayValue.length > 100) {
              displayValue = displayValue.substring(0, 100) + '...';
            }
            displayText += `\n${key} (${type}):\n${displayValue}\n`;
          });
        }
      });

      if (totalKeys === 0) {
        Alert.alert(
          translate('profile.mmkv_debug'),
          translate('profile.no_data_found'),
        );
      } else {
        Alert.alert(
          `${translate('profile.mmkv_debug')} (${totalKeys} total keys)`,
          displayText.trim(),
          [{ text: translate('common.ok') }],
        );
      }
    } catch (error) {
      Alert.alert(
        translate('profile.error'),
        translate('profile.failed_read_mmkv'),
      );
      handleError(error, {
        feature: 'profile.mmkv_debug',
        fallbackMessage: 'Error reading MMKV data',
        toast: false,
      });
    }
  };
  const handleClearCache = async () => {
    try {
      await defaultCacheService.clearAll();
      storage.clearAll();
      await signOut();
      Alert.alert(
        translate('profile.success'),
        translate('profile.storage_cleared'),
      );
    } catch (err) {
      handleError(err, {
        feature: 'profile.clear_storage',
        toast: false, // Don't show toast since we're showing Alert
      });
      Alert.alert(
        translate('profile.error'),
        translate('profile.storage_clear_failed'),
      );
    }
  };
  const handleViewCacheKeys = async () => {
    try {
      const commonCacheKeys = [
        'chatbot_settings',
        'image_generator_settings',
        'gallery_images',
        'onboarding_completed',
        'theme_preference',
        'language_preference',
      ];

      const foundKeys: string[] = [];

      for (const key of commonCacheKeys) {
        try {
          const value = await defaultCacheService.getItem(key);
          if (value !== null) {
            foundKeys.push(`${key}: Found`);
          }
        } catch (error) {
          logError(
            error instanceof Error
              ? error
              : new Error(`Error checking key ${key}`),
            { feature: 'profile.cache_keys', key },
          );
        }
      }

      if (foundKeys.length === 0) {
        Alert.alert(
          translate('profile.cache_keys_found'),
          translate('profile.no_cache_keys'),
        );
      } else {
        Alert.alert(
          translate('profile.cache_keys_found'),
          foundKeys.join('\n'),
        );
      }
    } catch (error) {
      Alert.alert(
        translate('profile.error'),
        translate('profile.failed_view_cache'),
      );
      handleError(error, {
        feature: 'profile.cache_keys',
        fallbackMessage: 'Error viewing cache keys',
        toast: false,
      });
    }
  };

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="bg-background pt-6">
        <View className="flex-1 px-4">
          <View className="mb-2 flex items-center">
            <View
              className={`size-24 items-center justify-center rounded-full ${
                isDarkMode ? 'bg-neutral-900' : 'bg-neutral-200'
              }`}
            >
              <UserIcon
                color={isDarkMode ? '#9CA3AF' : '#6B7280'}
                width={42}
                height={42}
              />
            </View>
          </View>

          {/* Account Information */}
          <ProfileContainer title={translate('profile.account_information')}>
            <ProfileItem
              label={translate('profile.name')}
              value={displayName}
            />
            <ProfileItem label={translate('profile.email')} value={email} />
            <ProfileItem
              label={translate('profile.member_since')}
              value={joinedDate}
            />
            <ProfileItem
              label={translate('profile.available_credits')}
              value={credits.toString()}
            />
          </ProfileContainer>

          {/* App Information */}
          <ProfileContainer title={translate('profile.app_information')}>
            <ProfileItem
              label={translate('profile.version')}
              value={Env.VERSION}
            />
            <ProfileItem
              label={translate('profile.environment')}
              value={Env.APP_ENV}
            />
          </ProfileContainer>

          {/* Developer Tools - Only visible in local environment */}
          {Env.APP_ENV === 'local' && (
            <>
              <Text className="pb-2 pt-10 text-lg font-medium">
                {translate('profile.development_only')}
              </Text>
              <View className="rounded-md border border-neutral-200 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                <Text className="mb-3 text-base font-medium">
                  {translate('profile.storage_cache')}
                </Text>

                <Button
                  size="sm"
                  variant="outline"
                  label={translate('profile.view_all_mmkv_data')}
                  onPress={handleViewAllMMKVData}
                  className="mb-2 h-10"
                />

                <Button
                  size="sm"
                  variant="outline"
                  label={translate('profile.view_cache_keys')}
                  onPress={handleViewCacheKeys}
                  className="mb-2 h-10"
                />

                <Button
                  size="sm"
                  variant="destructive"
                  label={translate('profile.clear_all_storage')}
                  onPress={handleClearCache}
                  className="mb-4 h-10"
                />
              </View>
            </>
          )}

          {/* Debug Info - Only visible in local environment */}
          {Env.APP_ENV === 'local' && <DebugInfo />}

          <View className="mb-8" />
        </View>
      </ScrollView>
    </>
  );
}
