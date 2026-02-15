import { useCallback, useEffect, useState } from 'react';

import { getStorageMode, storage, storageReady } from '@/core/storage';

const KEY = 'IS_FIRST_TIME';

/**
 * useIsFirstTime
 *  – first element is null while storage hydrates
 *  – second element marks onboarding complete and persists it to storage
 */
export const useIsFirstTime = () => {
  // Read synchronously for MMKV; defer for async fallbacks.
  const [isFirstTime, setIsFirstTime] = useState<boolean | null>(() => {
    if (getStorageMode() === 'mmkv') {
      return storage.getBoolean(KEY) ?? true;
    }
    return null;
  });

  useEffect(() => {
    let isMounted = true;

    void storageReady().then(() => {
      if (!isMounted) {
        return;
      }
      setIsFirstTime(storage.getBoolean(KEY) ?? true);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const completeOnboarding = useCallback(() => {
    console.log('[useIsFirstTime] Completing onboarding…');
    storage.set(KEY, false); // persist
    setIsFirstTime(false); // trigger React re-render
  }, []);

  return [isFirstTime, completeOnboarding] as const;
};
