/**
 * Supabase API Client Index
 *
 * This module exports all Supabase-related API hooks and utilities.
 * Feature code should import from this module instead of directly
 * from the backend package.
 *
 * Note: Additional API modules are added here by the CLI when features are installed.
 */

// Client
export {
  getSupabase,
  initSupabaseClient,
  resetSupabaseClient,
  supabase,
  type SupabaseClientType,
} from './client';

// Auth hooks
export { type SupabaseAuthApi, supabaseAuthApi } from './auth';
