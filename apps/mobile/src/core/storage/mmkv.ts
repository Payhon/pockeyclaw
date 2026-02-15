import AsyncStorage from '@react-native-async-storage/async-storage';

import { warn } from '@/core/logging';
import { isExpoGo } from '@/lib/platform/app-environment';

export type SafeMMKV = {
  set: (key: string, value: string | number | boolean) => void;
  getString: (key: string) => string | undefined;
  getBoolean: (key: string) => boolean | undefined;
  getNumber: (key: string) => number | undefined;
  delete: (key: string) => void;
  clearAll: () => void;
  getAllKeys: () => string[];
};

/**
 * Identifies which storage backend is active.
 */
export type StorageMode = 'mmkv' | 'async-storage' | 'in-memory';

let storageMode: StorageMode = 'in-memory';
let storageReadyPromise: Promise<void> = Promise.resolve();

type StorageInitOptions = {
  trackReady?: boolean;
};

const createInMemoryStorage = (): SafeMMKV => {
  const store = new Map<string, string>();

  return {
    set: (key: string, value: string | number | boolean) => {
      store.set(key, value.toString());
    },
    getString: (key: string) => store.get(key),
    getBoolean: (key: string) => {
      const value = store.get(key);
      if (value === undefined) return undefined;
      return value === 'true' || value === '1';
    },
    getNumber: (key: string) => {
      const value = store.get(key);
      if (value === undefined) return undefined;
      const parsed = Number(value);
      return Number.isNaN(parsed) ? undefined : parsed;
    },
    delete: (key: string) => {
      store.delete(key);
    },
    clearAll: () => {
      store.clear();
    },
    getAllKeys: () => {
      return Array.from(store.keys());
    },
  };
};

const createAsyncStorageBackedStorage = (): {
  storage: SafeMMKV;
  ready: Promise<void>;
} => {
  const store = new Map<string, string>();

  const ready = (async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      if (keys.length === 0) {
        return;
      }
      const entries = await AsyncStorage.multiGet(keys);
      entries.forEach(([key, value]) => {
        if (value === null || value === undefined) {
          return;
        }
        if (!store.has(key)) {
          store.set(key, value);
        }
      });
    } catch (error) {
      warn('[storage] Failed to hydrate AsyncStorage fallback.', {
        feature: 'storage',
        error,
      });
    }
  })();

  const persistSet = (key: string, value: string) => {
    void AsyncStorage.setItem(key, value).catch((error) => {
      warn('[storage] Failed to persist AsyncStorage value.', {
        feature: 'storage',
        key,
        error,
      });
    });
  };

  const persistDelete = (key: string) => {
    void AsyncStorage.removeItem(key).catch((error) => {
      warn('[storage] Failed to delete AsyncStorage value.', {
        feature: 'storage',
        key,
        error,
      });
    });
  };

  const persistClear = () => {
    void AsyncStorage.clear().catch((error) => {
      warn('[storage] Failed to clear AsyncStorage values.', {
        feature: 'storage',
        error,
      });
    });
  };

  return {
    ready,
    storage: {
      set: (key: string, value: string | number | boolean) => {
        const stringValue = value.toString();
        store.set(key, stringValue);
        persistSet(key, stringValue);
      },
      getString: (key: string) => store.get(key),
      getBoolean: (key: string) => {
        const value = store.get(key);
        if (value === undefined) return undefined;
        return value === 'true' || value === '1';
      },
      getNumber: (key: string) => {
        const value = store.get(key);
        if (value === undefined) return undefined;
        const parsed = Number(value);
        return Number.isNaN(parsed) ? undefined : parsed;
      },
      delete: (key: string) => {
        store.delete(key);
        persistDelete(key);
      },
      clearAll: () => {
        store.clear();
        persistClear();
      },
      getAllKeys: () => {
        return Array.from(store.keys());
      },
    },
  };
};

const loadMMKV = () => {
  // react-native-mmkv 3.x requires the new architecture / TurboModules.
  const hasTurboModules =
    typeof (global as any)?.__turboModuleProxy === 'object';

  if (isExpoGo || !hasTurboModules) {
    return null;
  }
  try {
    // Dynamically require to avoid crashing in Expo Go.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { MMKV } = require('react-native-mmkv');
    return MMKV as new () => SafeMMKV;
  } catch (error) {
    warn('[storage] Failed to load MMKV native module, using fallback storage.', {
      feature: 'storage',
      error,
    });
    return null;
  }
};

const createSafeStorage = ({
  trackReady = false,
}: StorageInitOptions = {}): SafeMMKV => {
  const MMKV = loadMMKV();

  if (MMKV) {
    try {
      if (trackReady) {
        storageMode = 'mmkv';
        storageReadyPromise = Promise.resolve();
      }
      return new MMKV();
    } catch (err) {
      warn(
        '[storage] MMKV unavailable, using fallback storage for this session.',
        {
          feature: 'storage',
          error: err,
          fallback: 'fallback',
        },
      );
    }
  }

  try {
    const asyncStorage = createAsyncStorageBackedStorage();
    if (trackReady) {
      storageMode = 'async-storage';
      storageReadyPromise = asyncStorage.ready;
    }
    warn('[storage] Using AsyncStorage fallback (MMKV not available).', {
      feature: 'storage',
      fallback: 'async-storage',
    });
    return asyncStorage.storage;
  } catch (error) {
    // Fallback for any load/instantiate failure.
    warn('[storage] Using in-memory storage (fallback failure).', {
      feature: 'storage',
      fallback: 'in-memory',
      error,
    });
    if (trackReady) {
      storageMode = 'in-memory';
      storageReadyPromise = Promise.resolve();
    }
    return createInMemoryStorage();
  }
};

export const storage = createSafeStorage({ trackReady: true });

/**
 * Creates a storage instance using MMKV when available.
 */
export const createSafeMMKV = (): SafeMMKV => {
  if (storageMode !== 'mmkv') {
    return storage;
  }
  return createSafeStorage();
};

/**
 * Returns the active storage mode for the shared storage instance.
 */
export const getStorageMode = (): StorageMode => storageMode;

/**
 * Resolves when the shared storage instance is hydrated.
 */
export const storageReady = (): Promise<void> => storageReadyPromise;

/**
 * @deprecated Use CacheService.getItem instead.
 */
export function getItem<T>(key: string): T | null {
  const value = storage.getString(key);
  if (value === undefined || value === null) {
    return null;
  }
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

/**
 * @deprecated Use CacheService.setItem instead.
 */
export async function setItem<T>(key: string, value: T) {
  storage.set(key, JSON.stringify(value));
}

/**
 * @deprecated Use CacheService.removeItem instead.
 */
export async function removeItem(key: string) {
  storage.delete(key);
}
