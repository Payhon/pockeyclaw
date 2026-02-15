import { Env } from '@env';
import { useNetInfo } from '@react-native-community/netinfo';
import * as Device from 'expo-device';
import type React from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import { useAuth } from '@/features/authentication/services';
import { useDeviceIdentifier } from '@/lib/hooks/use-device-identifier';

/**
 * Simple debug item component for displaying debug information
 */
const DebugItem = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-1 flex-row items-center justify-between p-3.5">
    <Text className="text-base">{label}</Text>
    <Text className="text-neutral-600 dark:text-white">{value}</Text>
  </View>
);

/**
 * Simple debug container component with regular string title
 */
const DebugContainer = ({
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

/**
 * Debug info component that displays development information
 * Only visible when APP_ENV is 'local'
 */
export const DebugInfo = () => {
  const { userQuery } = useAuth();
  const deviceId = useDeviceIdentifier();
  const netInfo = useNetInfo();

  // Only render in local environment
  if (Env.APP_ENV !== 'local') {
    return null;
  }

  const user = userQuery;
  const isGuest = !user || user.is_anonymous;
  const connectionType = netInfo.type || 'unknown';
  const isOnline = netInfo.isConnected ? 'Yes' : 'No';
  const deviceName = Device.deviceName || 'Unknown';
  const osName = Device.osName || 'Unknown';
  const osVersion = Device.osVersion || 'Unknown';

  return (
    <DebugContainer title="Developer Debug Info">
      <DebugItem label="User ID" value={user?.id || 'N/A'} />
      <DebugItem
        label="Account Type"
        value={isGuest ? 'Guest' : 'Registered'}
      />
      <DebugItem label="Device ID" value={deviceId || 'Loading...'} />
      <DebugItem label="Device Name" value={deviceName} />
      <DebugItem label="OS Name & Version" value={`${osName} ${osVersion}`} />
      <DebugItem label="Is Online" value={isOnline} />
      <DebugItem label="Connection Type" value={connectionType} />
    </DebugContainer>
  );
};
