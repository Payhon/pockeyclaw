/**
 * Push Notifications Service
 *
 * Handles push notification token registration and notification settings.
 *
 * Requirements: 11.1, 11.2, 11.3
 */

import type { SupabaseClientType } from '../lib/supabase';
import type { PushToken } from '../types';
import type { Json } from '../types/database';

export interface RecordPushTokenInput {
  token: string;
  deviceInfo?: Json;
}

export interface RecordPushTokenResult {
  success: boolean;
  pushToken?: PushToken;
  error?: string;
}

export interface ToggleNotificationsResult {
  success: boolean;
  paused?: boolean;
  error?: string;
}

export interface NotificationStatusResult {
  success: boolean;
  hasToken?: boolean;
  paused?: boolean;
  error?: string;
}

export interface GetPushTokenResult {
  success: boolean;
  pushToken?: PushToken;
  error?: string;
}

/**
 * Record a push notification token for the current user
 *
 * If a token already exists for this user, it will be updated.
 * New tokens are created with paused=false by default.
 *
 * @param supabase - Supabase client (authenticated)
 * @param input - Token and optional device info
 * @returns The push token record
 *
 * Requirements: 11.1
 */
export async function recordPushToken(
  supabase: SupabaseClientType,
  input: RecordPushTokenInput
): Promise<RecordPushTokenResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { token, deviceInfo } = input;

  // Validate input
  if (!token || token.trim() === '') {
    return { success: false, error: 'Push token is required' };
  }

  // Check if user already has a push token record
  const { data: existingToken, error: fetchError } = await supabase
    .from('push_tokens')
    .select('*')
    .eq('user_id', authData.user.id)
    .maybeSingle();

  if (fetchError) {
    return { success: false, error: `Failed to check existing token: ${fetchError.message}` };
  }

  if (existingToken) {
    // Update existing token
    const { data: updatedToken, error: updateError } = await supabase
      .from('push_tokens')
      .update({
        token: token.trim(),
        device_info: deviceInfo ?? null,
      })
      .eq('id', existingToken.id)
      .select()
      .single();

    if (updateError) {
      return { success: false, error: `Failed to update push token: ${updateError.message}` };
    }

    return { success: true, pushToken: updatedToken };
  }

  // Create new token with paused=false
  const { data: newToken, error: insertError } = await supabase
    .from('push_tokens')
    .insert({
      user_id: authData.user.id,
      token: token.trim(),
      paused: false,
      device_info: deviceInfo ?? null,
    })
    .select()
    .single();

  if (insertError) {
    return { success: false, error: `Failed to record push token: ${insertError.message}` };
  }

  return { success: true, pushToken: newToken };
}


/**
 * Toggle push notifications for the current user
 *
 * Updates the paused flag on the user's push token record.
 *
 * @param supabase - Supabase client (authenticated)
 * @param paused - Whether notifications should be paused
 * @returns The updated paused status
 *
 * Requirements: 11.2
 */
export async function togglePushNotifications(
  supabase: SupabaseClientType,
  paused: boolean
): Promise<ToggleNotificationsResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Find the user's push token
  const { data: existingToken, error: fetchError } = await supabase
    .from('push_tokens')
    .select('id')
    .eq('user_id', authData.user.id)
    .maybeSingle();

  if (fetchError) {
    return { success: false, error: `Failed to find push token: ${fetchError.message}` };
  }

  if (!existingToken) {
    return { success: false, error: 'No push token registered for this user' };
  }

  // Update the paused flag
  const { data: updatedToken, error: updateError } = await supabase
    .from('push_tokens')
    .update({ paused })
    .eq('id', existingToken.id)
    .select('paused')
    .single();

  if (updateError) {
    return { success: false, error: `Failed to toggle notifications: ${updateError.message}` };
  }

  return { success: true, paused: updatedToken.paused };
}

/**
 * Get the notification status for the current user
 *
 * Returns whether the user has a push token registered and if notifications are paused.
 *
 * @param supabase - Supabase client (authenticated)
 * @returns The notification status (hasToken, paused)
 *
 * Requirements: 11.3
 */
export async function getNotificationStatus(
  supabase: SupabaseClientType
): Promise<NotificationStatusResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Find the user's push token
  const { data: pushToken, error: fetchError } = await supabase
    .from('push_tokens')
    .select('paused')
    .eq('user_id', authData.user.id)
    .maybeSingle();

  if (fetchError) {
    return { success: false, error: `Failed to get notification status: ${fetchError.message}` };
  }

  if (!pushToken) {
    return { success: true, hasToken: false, paused: false };
  }

  return { success: true, hasToken: true, paused: pushToken.paused };
}

/**
 * Get the push token record for the current user
 *
 * @param supabase - Supabase client (authenticated)
 * @returns The push token record or null if not found
 */
export async function getPushToken(
  supabase: SupabaseClientType
): Promise<GetPushTokenResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data: pushToken, error: fetchError } = await supabase
    .from('push_tokens')
    .select('*')
    .eq('user_id', authData.user.id)
    .maybeSingle();

  if (fetchError) {
    return { success: false, error: `Failed to get push token: ${fetchError.message}` };
  }

  if (!pushToken) {
    return { success: false, error: 'No push token found' };
  }

  return { success: true, pushToken };
}

/**
 * Delete the push token for the current user
 *
 * @param supabase - Supabase client (authenticated)
 * @returns Success status
 */
export async function deletePushToken(
  supabase: SupabaseClientType
): Promise<{ success: boolean; error?: string }> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { error: deleteError } = await supabase
    .from('push_tokens')
    .delete()
    .eq('user_id', authData.user.id);

  if (deleteError) {
    return { success: false, error: `Failed to delete push token: ${deleteError.message}` };
  }

  return { success: true };
}

export const pushNotificationsService = {
  recordPushToken,
  togglePushNotifications,
  getNotificationStatus,
  getPushToken,
  deletePushToken,
};
