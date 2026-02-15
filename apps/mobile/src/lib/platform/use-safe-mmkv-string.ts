import { useCallback, useEffect, useState } from 'react';

import {
  getStorageMode,
  storage,
  storageReady,
  type SafeMMKV,
} from '@/core/storage/mmkv';

import { isExpoGo } from './app-environment';

type UseMMKVStringHook = typeof import('react-native-mmkv').useMMKVString;

let useMMKVStringImpl: UseMMKVStringHook | null = null;

if (!isExpoGo) {
  try {
    useMMKVStringImpl = (
      require('react-native-mmkv') as typeof import('react-native-mmkv')
    ).useMMKVString;
  } catch (error) {
    console.warn(
      '[MMKV] useMMKVString unavailable; falling back to state',
      error,
    );
    useMMKVStringImpl = null;
  }
}

export function useSafeMMKVString(
  key: string,
  instance: SafeMMKV = storage,
): ReturnType<UseMMKVStringHook> {
  if (useMMKVStringImpl && getStorageMode() === 'mmkv') {
    return useMMKVStringImpl(key, instance as any);
  }

  const [value, setValue] = useState<string | undefined>(() => {
    return instance.getString(key) ?? undefined;
  });

  useEffect(() => {
    let isMounted = true;

    void storageReady().then(() => {
      if (!isMounted) {
        return;
      }
      setValue(instance.getString(key) ?? undefined);
    });

    return () => {
      isMounted = false;
    };
  }, [key, instance]);

  const setString = useCallback(
    (nextValue: string | undefined) => {
      if (nextValue === undefined) {
        instance.delete(key);
        setValue(undefined);
        return;
      }
      instance.set(key, nextValue);
      setValue(nextValue);
    },
    [key, instance],
  );

  return [value, setString] as ReturnType<UseMMKVStringHook>;
}
