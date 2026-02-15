import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

export type SupabaseClientType = SupabaseClient<Database>;

let supabaseClient: SupabaseClientType | null = null;
let supabaseAdminClient: SupabaseClientType | null = null;

/**
 * Create a new Supabase client instance (anon key)
 * Use this for client-side operations where RLS policies apply
 */
export function createSupabaseClient(
  url: string,
  anonKey: string
): SupabaseClientType {
  return createClient<Database>(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
    },
  });
}

/**
 * Create a new Supabase admin client instance (service role key)
 * Use this for server-side operations that bypass RLS
 * WARNING: Never expose the service role key to the client
 */
export function createSupabaseAdmin(
  url: string,
  serviceRoleKey: string
): SupabaseClientType {
  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Create a Supabase client authenticated with a user's JWT token
 * Use this in Edge Functions to make requests on behalf of a user
 */
export function createSupabaseClientWithAuth(
  url: string,
  anonKey: string,
  accessToken: string
): SupabaseClientType {
  return createClient<Database>(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

/**
 * Initialize the singleton Supabase client
 */
export function initSupabase(url: string, anonKey: string): SupabaseClientType {
  supabaseClient = createSupabaseClient(url, anonKey);
  return supabaseClient;
}

/**
 * Initialize the singleton Supabase admin client
 */
export function initSupabaseAdmin(
  url: string,
  serviceRoleKey: string
): SupabaseClientType {
  supabaseAdminClient = createSupabaseAdmin(url, serviceRoleKey);
  return supabaseAdminClient;
}

/**
 * Get the singleton Supabase client
 * @throws Error if client not initialized
 */
export function getSupabase(): SupabaseClientType {
  if (!supabaseClient) {
    throw new Error(
      'Supabase client not initialized. Call initSupabase() first.'
    );
  }
  return supabaseClient;
}

/**
 * Get the singleton Supabase admin client
 * @throws Error if client not initialized
 */
export function getSupabaseAdmin(): SupabaseClientType {
  if (!supabaseAdminClient) {
    throw new Error(
      'Supabase admin client not initialized. Call initSupabaseAdmin() first.'
    );
  }
  return supabaseAdminClient;
}

/**
 * Reset singleton clients (useful for testing)
 */
export function resetSupabaseClients(): void {
  supabaseClient = null;
  supabaseAdminClient = null;
}
