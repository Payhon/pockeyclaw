import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  ActivityIndicator,
  Button,
  FocusAwareStatusBar,
  handleError,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import type { DeviceItem, PairRequestResult } from '@/features/devices/types';
import { listDevices, requestPairCode } from '@/features/devices/api';
import { translate } from '@/lib';
import { useSupabaseAuth } from '@/providers';

const formatDate = (value?: string) => {
  if (!value) return translate('devices.unknown');
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return translate('devices.unknown');
  return date.toLocaleString();
};

const StatusDot = ({ online }: { online: boolean }) => (
  <View
    className={`h-2.5 w-2.5 rounded-full ${
      online ? 'bg-emerald-500' : 'bg-neutral-400'
    }`}
  />
);

export default function Devices() {
  const { session, user, isLoading, isInitialized, isAuthenticated } =
    useSupabaseAuth();
  const [devices, setDevices] = useState<DeviceItem[]>([]);
  const [pairRequest, setPairRequest] = useState<PairRequestResult | null>(null);
  const [listLoading, setListLoading] = useState(false);
  const [pairLoading, setPairLoading] = useState(false);

  const userId = useMemo(() => {
    return session?.user?.id || user?.id || '';
  }, [session?.user?.id, user?.id]);

  const loadDevices = useCallback(async () => {
    if (!userId) return;
    setListLoading(true);
    try {
      const data = await listDevices(userId);
      setDevices(data);
    } catch (error) {
      handleError(error, {
        feature: 'devices.list',
        fallbackMessage: translate('devices.errors.load_failed'),
      });
    } finally {
      setListLoading(false);
    }
  }, [userId]);

  const handleRequestPairCode = useCallback(async () => {
    if (!userId) return;
    setPairLoading(true);
    try {
      const response = await requestPairCode(userId);
      setPairRequest(response);
    } catch (error) {
      handleError(error, {
        feature: 'devices.pair.request',
        fallbackMessage: translate('devices.errors.request_code_failed'),
      });
    } finally {
      setPairLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isInitialized && isAuthenticated && userId) {
      loadDevices();
    }
  }, [isInitialized, isAuthenticated, userId, loadDevices]);

  if (!isInitialized || isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="bg-background pt-6">
        <View className="flex-1 gap-6 px-4 pb-8">
          <View className="gap-2">
            <Text className="text-3xl font-semibold">
              {translate('devices.title')}
            </Text>
            <Text className="text-base text-neutral-500">
              {translate('devices.subtitle')}
            </Text>
            <View className="mt-2 flex-row items-center gap-2">
              <Text className="text-sm text-neutral-500">
                {translate('devices.user_id')}
              </Text>
              <Text className="text-sm text-neutral-700 dark:text-neutral-200">
                {userId || translate('devices.unknown')}
              </Text>
            </View>
          </View>

          <View className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <View className="gap-2">
              <Text className="text-lg font-semibold">
                {translate('devices.pairing_title')}
              </Text>
              <Text className="text-sm text-neutral-500">
                {translate('devices.pairing_hint')}
              </Text>
            </View>
            <View className="mt-4 rounded-xl border border-dashed border-neutral-300 p-4 dark:border-neutral-700">
              <Text className="text-2xl font-semibold tracking-widest">
                {pairRequest?.code || '----'}
              </Text>
              <Text className="mt-2 text-xs text-neutral-500">
                {translate('devices.expires_at')}:{' '}
                {pairRequest?.expiresAt
                  ? formatDate(pairRequest.expiresAt)
                  : translate('devices.unknown')}
              </Text>
            </View>
            <View className="mt-4 flex-row gap-3">
              <Button
                label={translate('devices.request_code')}
                onPress={handleRequestPairCode}
                loading={pairLoading}
                disabled={!userId || pairLoading}
                size="sm"
              />
              <Button
                label={translate('devices.refresh')}
                onPress={loadDevices}
                loading={listLoading}
                disabled={!userId || listLoading}
                variant="outline"
                size="sm"
              />
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-lg font-semibold">
              {translate('devices.list_title')}
            </Text>
            {listLoading ? (
              <View className="items-center justify-center py-8">
                <ActivityIndicator />
              </View>
            ) : devices.length === 0 ? (
              <View className="items-center justify-center rounded-2xl border border-dashed border-neutral-200 py-10 dark:border-neutral-800">
                <Text className="text-sm text-neutral-500">
                  {translate('devices.no_devices')}
                </Text>
              </View>
            ) : (
              <View className="gap-4">
                {devices.map((device) => (
                  <View
                    key={device.id}
                    className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="gap-1">
                        <Text className="text-base font-semibold">
                          {device.name || translate('devices.unknown')}
                        </Text>
                        <Text className="text-xs text-neutral-500">
                          {device.platform || translate('devices.unknown')}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-2">
                        <StatusDot online={device.online} />
                        <Text className="text-xs text-neutral-500">
                          {device.online
                            ? translate('devices.status_online')
                            : translate('devices.status_offline')}
                        </Text>
                      </View>
                    </View>
                    <View className="mt-3 gap-1">
                      <Text className="text-xs text-neutral-500">
                        {translate('devices.last_seen')}:{' '}
                        {formatDate(device.lastSeenAt)}
                      </Text>
                      <Text className="text-xs text-neutral-500">
                        {translate('devices.created_at')}:{' '}
                        {formatDate(device.createdAt)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </>
  );
}
