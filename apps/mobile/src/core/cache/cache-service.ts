import { error } from '@/core/logging';
import type { SafeMMKV } from '@/core/storage/mmkv';

type CacheServiceOptions = {
  mmkvInstance: SafeMMKV;
};

export class CacheService {
  private mmkvInstance: SafeMMKV;

  constructor({ mmkvInstance }: CacheServiceOptions) {
    this.mmkvInstance = mmkvInstance;
  }

  /**
   * Sets an item in the cache.
   * @param key The key to set.
   * @param value The value to set.
   * @returns A promise that resolves when the item is set.
   */
  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      const stringValue = JSON.stringify(value);
      this.mmkvInstance.set(key, stringValue);
    } catch (err) {
      error(`[CacheService] Error setting item ${key}`, {
        feature: 'cache',
        key,
        error: err,
      });
      // Depending on the desired behavior, we might want to re-throw or handle differently
    }
  }

  /**
   * Gets an item from the cache.
   * @param key The key to get.
   * @returns A promise that resolves with the item, or null if not found or an error occurs.
   */
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const stringValue = this.mmkvInstance.getString(key);
      if (stringValue === undefined || stringValue === null) {
        return null;
      }
      return JSON.parse(stringValue) as T;
    } catch (err) {
      error(`[CacheService] Error getting item ${key}`, {
        feature: 'cache',
        key,
        error: err,
      });
      return null;
    }
  }

  /**
   * Removes an item from the cache.
   * @param key The key to remove.
   * @returns A promise that resolves when the item is removed.
   */
  async removeItem(key: string): Promise<void> {
    try {
      this.mmkvInstance.delete(key);
    } catch (err) {
      error(`[CacheService] Error removing item ${key}`, {
        feature: 'cache',
        key,
        error: err,
      });
    }
  }

  /**
   * Clears all items from the cache.
   * @returns A promise that resolves when the cache is cleared.
   */
  async clearAll(): Promise<void> {
    try {
      this.mmkvInstance.clearAll();
    } catch (err) {
      error('[CacheService] Error clearing all items', {
        feature: 'cache',
        error: err,
      });
    }
  }
}
