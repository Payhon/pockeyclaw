/**
 * Device Grants Service
 *
 * Handles initial credit grants for new devices and credit transfers between users.
 * Uses the grant_initial_credits database function for atomic operations.
 *
 * Requirements: 10.1, 10.2, 10.3
 */

import type { SupabaseClientType } from '../lib/supabase';
import type { DeviceGrant } from '../types';

const DEFAULT_INITIAL_CREDITS = 25;
const DEFAULT_GRANT_TYPE = 'initial_tier';

export interface CheckAndGrantResult {
  success: boolean;
  granted: boolean;
  creditsAdded: number;
  newBalance?: number;
  previousUserId?: string | null;
  error?: string;
}

export interface GetDeviceGrantResult {
  success: boolean;
  grant?: DeviceGrant;
  error?: string;
}

export interface ListDeviceGrantsResult {
  success: boolean;
  grants?: DeviceGrant[];
  error?: string;
}

/**
 * Check and grant initial tier credits for a device
 *
 * This function handles three scenarios:
 * 1. New device: Grants 25 credits and records the device grant
 * 2. Same user, same device: No additional credits (idempotent)
 * 3. Different user on same device: Transfers credits from previous user
 *
 * @param supabase - Supabase client (authenticated)
 * @param deviceId - Unique device identifier
 * @returns Grant result with credits info
 *
 * Requirements: 10.1, 10.2, 10.3
 */
export async function checkAndGrantInitialTier(
  supabase: SupabaseClientType,
  deviceId: string
): Promise<CheckAndGrantResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, granted: false, creditsAdded: 0, error: 'Not authenticated' };
  }

  if (!deviceId || deviceId.trim() === '') {
    return { success: false, granted: false, creditsAdded: 0, error: 'Device ID is required' };
  }

  // Call the grant_initial_credits database function
  const { data, error } = await supabase.rpc('grant_initial_credits', {
    p_user_id: authData.user.id,
    p_device_id: deviceId,
    p_grant_type: DEFAULT_GRANT_TYPE,
    p_credits_amount: DEFAULT_INITIAL_CREDITS,
  });

  if (error) {
    return {
      success: false,
      granted: false,
      creditsAdded: 0,
      error: `Failed to check/grant credits: ${error.message}`,
    };
  }

  // The function returns an array with one row
  const result = Array.isArray(data) ? data[0] : data;

  if (!result) {
    return {
      success: false,
      granted: false,
      creditsAdded: 0,
      error: 'Failed to check/grant credits: no result returned',
    };
  }

  return {
    success: true,
    granted: result.granted,
    creditsAdded: result.credits_added,
    newBalance: result.new_balance,
    previousUserId: result.previous_user_id,
  };
}


/**
 * Get a device grant by device ID
 *
 * @param supabase - Supabase client (admin client recommended)
 * @param deviceId - The device ID to look up
 * @param grantType - Optional grant type filter (defaults to 'initial_tier')
 * @returns The device grant record or error
 */
export async function getDeviceGrant(
  supabase: SupabaseClientType,
  deviceId: string,
  grantType: string = DEFAULT_GRANT_TYPE
): Promise<GetDeviceGrantResult> {
  if (!deviceId) {
    return { success: false, error: 'Device ID is required' };
  }

  const { data: grant, error } = await supabase
    .from('device_grants')
    .select('*')
    .eq('device_id', deviceId)
    .eq('grant_type', grantType)
    .maybeSingle();

  if (error) {
    return { success: false, error: `Failed to get device grant: ${error.message}` };
  }

  if (!grant) {
    return { success: false, error: 'Device grant not found' };
  }

  return { success: true, grant };
}

/**
 * List all device grants for the current user
 *
 * @param supabase - Supabase client (authenticated)
 * @returns List of device grants for the user
 */
export async function listUserDeviceGrants(
  supabase: SupabaseClientType
): Promise<ListDeviceGrantsResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data: grants, error: listError } = await supabase
    .from('device_grants')
    .select('*')
    .eq('user_id', authData.user.id)
    .order('granted_at', { ascending: false });

  if (listError) {
    return { success: false, error: `Failed to list device grants: ${listError.message}` };
  }

  return { success: true, grants: grants || [] };
}

/**
 * Check if a device has already received a grant
 *
 * @param supabase - Supabase client
 * @param deviceId - The device ID to check
 * @param grantType - Optional grant type filter (defaults to 'initial_tier')
 * @returns Whether the device has received a grant
 */
export async function hasDeviceReceivedGrant(
  supabase: SupabaseClientType,
  deviceId: string,
  grantType: string = DEFAULT_GRANT_TYPE
): Promise<{ success: boolean; hasGrant?: boolean; error?: string }> {
  if (!deviceId) {
    return { success: false, error: 'Device ID is required' };
  }

  const { data: grant, error } = await supabase
    .from('device_grants')
    .select('id')
    .eq('device_id', deviceId)
    .eq('grant_type', grantType)
    .maybeSingle();

  if (error) {
    return { success: false, error: `Failed to check device grant: ${error.message}` };
  }

  return { success: true, hasGrant: grant !== null };
}

export const deviceGrantsService = {
  checkAndGrantInitialTier,
  getDeviceGrant,
  listUserDeviceGrants,
  hasDeviceReceivedGrant,
};
