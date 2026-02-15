import { createSafeMMKV, type SafeMMKV } from '@/core/storage/mmkv';

import { CacheService } from './cache-service';

/**
 * Default instance of CacheService, initialized with MMKV when available.
 * Use this for most common caching needs throughout the application.
 */
const mmkvInstance: SafeMMKV = createSafeMMKV();

export const defaultCacheService = new CacheService({
  mmkvInstance,
});

export { CacheService } from './cache-service';
