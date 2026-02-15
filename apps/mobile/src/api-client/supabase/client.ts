/**
 * Supabase Client for React Native
 *
 * This module initializes and exports the Supabase client with
 * expo-secure-store for secure token persistence.
 */

import { Env } from '@env';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@vibefast/backend';
import * as SecureStore from 'expo-secure-store';
import { AppState, type AppStateStatus } from 'react-native';

export type SupabaseClientType = SupabaseClient<Database>;

// Secure storage adapter for React Native using expo-secure-store
const secureStorageAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error('[SecureStore] Failed to set item:', error);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('[SecureStore] Failed to remove item:', error);
    }
  },
};

// Singleton Supabase client instance
let supabaseClient: SupabaseClientType | null = null;
let appStateSubscription: ReturnType<typeof AppState.addEventListener> | null =
  null;

/**
 * Setup AppState listener for token refresh management
 * Starts auto-refresh when app is active, stops when inactive
 */
function setupAppStateListener(client: SupabaseClientType): void {
  if (appStateSubscription) return;

  appStateSubscription = AppState.addEventListener(
    'change',
    (state: AppStateStatus) => {
      if (state === 'active') {
        client.auth.startAutoRefresh();
      } else {
        client.auth.stopAutoRefresh();
      }
    },
  );
}

/**
 * Initialize the Supabase client with secure storage
 */
export function initSupabaseClient(
  url: string,
  anonKey: string,
): SupabaseClientType {
  if (!supabaseClient) {
    supabaseClient = createClient<Database>(url, anonKey, {
      auth: {
        storage: secureStorageAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
    setupAppStateListener(supabaseClient);
  }
  return supabaseClient;
}

/**
 * Get the Supabase client instance
 * Initializes with environment variables if not already initialized
 */
export function getSupabase(): SupabaseClientType {
  if (!supabaseClient) {
    if (!Env.SUPABASE_URL || !Env.SUPABASE_PUBLISHABLE_KEY) {
      throw new Error(
        'Supabase environment variables not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.',
      );
    }
    return initSupabaseClient(Env.SUPABASE_URL, Env.SUPABASE_PUBLISHABLE_KEY);
  }
  return supabaseClient;
}

/**
 * Reset the Supabase client (useful for testing)
 */
export function resetSupabaseClient(): void {
  if (appStateSubscription) {
    appStateSubscription.remove();
    appStateSubscription = null;
  }
  supabaseClient = null;
}

// Export the client for direct access
export const supabase = {
  get client(): SupabaseClientType {
    return getSupabase();
  },
};
