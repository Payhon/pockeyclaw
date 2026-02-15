import { storage as sharedStorage } from '@/core/storage/mmkv';

// Re-export the shared storage instance used across the app.
export const storage = sharedStorage;
