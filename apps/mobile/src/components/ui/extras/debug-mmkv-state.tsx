import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { storage } from '@/core/storage';

import { Text } from '../core/text';

/**
 * Debug component to display MMKV storage state
 * Only renders in development mode
 */
export const DebugMMKVState = () => {
  const [mmkvState, setMmkvState] = useState<{
    IS_FIRST_TIME?: boolean;
    SELECTED_THEME?: string;
    allKeys?: string[];
  }>({});

  useEffect(() => {
    if (__DEV__) {
      const interval = setInterval(() => {
        try {
          const state = {
            IS_FIRST_TIME: storage.getBoolean('IS_FIRST_TIME'),
            SELECTED_THEME: storage.getString('SELECTED_THEME'),
            allKeys: storage.getAllKeys(),
          };
          setMmkvState(state);
        } catch (error) {
          console.warn('Error reading MMKV state:', error);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, []);

  if (!__DEV__) {
    return null;
  }

  return (
    <View className="absolute inset-x-0 bottom-0 bg-black/80 p-2">
      <Text className="text-xs text-white">MMKV Debug:</Text>
      <Text className="text-xs text-white">
        IS_FIRST_TIME: {String(mmkvState.IS_FIRST_TIME)}
      </Text>
      <Text className="text-xs text-white">
        Keys: {mmkvState.allKeys?.join(', ') || 'none'}
      </Text>
    </View>
  );
};
