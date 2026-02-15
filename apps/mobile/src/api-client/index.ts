/**
 * Platform API Gateway Index
 *
 * This module exports all domain-specific API gateways.
 * Feature code should import from these gateways instead of
 * directly from the backend package.
 *
 * Architecture:
 * - Each gateway wraps Supabase functions for a specific domain
 * - Gateways use backend services (exported as @vibefast/backend)
 * - This decouples frontend from backend file structure
 *
 * Note: Additional API gateways are added here by the CLI when features are installed.
 *
 * Usage:
 * ```typescript
 * import { authApi } from '@/api-client';
 * // or
 * import { supabaseAuthApi } from '@/api-client/supabase/auth';
 * ```
 */

// Re-export Supabase API clients as the primary API
export {
  type SupabaseAuthApi as AuthApi,
  supabaseAuthApi as authApi,
} from './supabase/auth';

// --- @vibefast:api-client:exports:start ---
// --- @vibefast:api-client:exports:end ---

// Re-export core Supabase utilities
export * from './supabase';
