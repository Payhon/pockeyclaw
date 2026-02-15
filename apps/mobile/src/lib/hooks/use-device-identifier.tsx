import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';

import { storage } from '@/core/storage/mmkv';

const DEVICE_ID_KEY = 'vibefast_device_id';
const DEVICE_ID_FALLBACK_KEY = 'vibefast_device_id_fallback';

const persistFallbackDeviceId = (value: string) => {
  try {
    storage.set(DEVICE_ID_FALLBACK_KEY, value);
  } catch (error) {
    console.warn('[useDeviceIdentifier] Failed to persist fallback ID', error);
  }
};

const getFallbackDeviceId = (): string => {
  const existing = storage.getString(DEVICE_ID_FALLBACK_KEY);
  if (existing) {
    return existing;
  }
  const fallbackId = `fallback_${Crypto.randomUUID()}`;
  persistFallbackDeviceId(fallbackId);
  return fallbackId;
};

/**
 * Hook to generate and persist a unique device identifier
 * @returns {string | null} The device ID or null if still loading
 */
export const useDeviceIdentifier = (): string | null => {
  const [deviceId, setDeviceId] = useState<string | null>(null);

  useEffect(() => {
    const getOrCreateDeviceId = async (): Promise<void> => {
      try {
        // Try to get existing device ID
        let storedDeviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY);

        if (!storedDeviceId) {
          // Generate new device ID if none exists
          storedDeviceId = Crypto.randomUUID();
          await SecureStore.setItemAsync(DEVICE_ID_KEY, storedDeviceId);
        }

        persistFallbackDeviceId(storedDeviceId);
        setDeviceId(storedDeviceId);
      } catch (error) {
        console.error('Failed to get/create device ID:', error);
        setDeviceId(getFallbackDeviceId());
      }
    };

    getOrCreateDeviceId();
  }, []);

  return deviceId;
};

/**
 * Helper function to get device ID directly (non-hook version)
 * @returns {Promise<string>} The device ID
 */
export const getDeviceId = async (): Promise<string> => {
  try {
    let storedDeviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY);

    if (!storedDeviceId) {
      storedDeviceId = Crypto.randomUUID();
      await SecureStore.setItemAsync(DEVICE_ID_KEY, storedDeviceId);
    }
    persistFallbackDeviceId(storedDeviceId);

    return storedDeviceId;
  } catch (error) {
    console.error('Failed to get/create device ID:', error);
    return getFallbackDeviceId();
  }
};
