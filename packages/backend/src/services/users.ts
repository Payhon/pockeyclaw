/**
 * Users Service
 *
 * Handles user profile operations including viewer (getCurrentUser) and credits queries.
 *
 * Requirements: 3.1, 3.2
 */

import type { SupabaseClientType } from '../lib/supabase';
import type { User } from '../types';

export interface GetUserResult {
  success: boolean;
  user?: User;
  error?: string;
}

export interface GetCreditsResult {
  success: boolean;
  credits?: number;
  error?: string;
}

export interface UpdateUserResult {
  success: boolean;
  user?: User;
  error?: string;
}

/**
 * Get the current authenticated user's profile (viewer query)
 *
 * This function retrieves the complete user record for the currently
 * authenticated user. It uses RLS to ensure users can only access their own data.
 *
 * @param supabase - Supabase client (authenticated)
 * @returns The current user's profile or null if not authenticated
 */
export async function getCurrentUser(
  supabase: SupabaseClientType
): Promise<GetUserResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get the user profile from the users table
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('id', authData.user.id)
    .single();

  if (userError) {
    // User might not exist in users table yet (edge case during signup)
    if (userError.code === 'PGRST116') {
      return { success: false, error: 'User profile not found' };
    }
    return { success: false, error: `Failed to get user: ${userError.message}` };
  }

  return { success: true, user };
}

/**
 * Get a user's credits balance
 *
 * @param supabase - Supabase client (authenticated)
 * @returns The user's current credits balance
 */
export async function getUserCredits(
  supabase: SupabaseClientType
): Promise<GetCreditsResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get just the credits field
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('credits')
    .eq('id', authData.user.id)
    .single();

  if (userError || !user) {
    return { success: false, error: 'Failed to get credits' };
  }

  return { success: true, credits: user.credits };
}

/**
 * Get a user by ID (admin function)
 *
 * @param supabase - Supabase client (admin client required)
 * @param userId - The user ID to look up
 * @returns The user's profile
 */
export async function getUserById(
  supabase: SupabaseClientType,
  userId: string
): Promise<GetUserResult> {
  if (!userId) {
    return { success: false, error: 'User ID is required' };
  }

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !user) {
    return { success: false, error: 'User not found' };
  }

  return { success: true, user };
}

/**
 * Get a user by email (admin function)
 *
 * @param supabase - Supabase client (admin client required)
 * @param email - The email to look up
 * @returns The user's profile
 */
export async function getUserByEmail(
  supabase: SupabaseClientType,
  email: string
): Promise<GetUserResult> {
  const normalizedEmail = email.toLowerCase().trim();

  if (!normalizedEmail) {
    return { success: false, error: 'Email is required' };
  }

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', normalizedEmail)
    .single();

  if (error || !user) {
    return { success: false, error: 'User not found' };
  }

  return { success: true, user };
}

/**
 * Update the current user's profile
 *
 * @param supabase - Supabase client (authenticated)
 * @param updates - Fields to update
 * @returns The updated user profile
 */
export async function updateCurrentUser(
  supabase: SupabaseClientType,
  updates: {
    name?: string;
    phone?: string;
    image?: string;
  }
): Promise<UpdateUserResult> {
  // Get the current auth user
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Update the user profile
  const { data: user, error: updateError } = await supabase
    .from('users')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', authData.user.id)
    .select()
    .single();

  if (updateError) {
    return { success: false, error: `Failed to update user: ${updateError.message}` };
  }

  return { success: true, user };
}

/**
 * Update a user's credits (admin function)
 *
 * @param supabase - Supabase client (admin client required)
 * @param userId - The user ID to update
 * @param credits - The new credits value
 * @returns The updated user profile
 */
export async function updateUserCredits(
  supabase: SupabaseClientType,
  userId: string,
  credits: number
): Promise<UpdateUserResult> {
  if (!userId) {
    return { success: false, error: 'User ID is required' };
  }

  if (credits < 0) {
    return { success: false, error: 'Credits cannot be negative' };
  }

  const { data: user, error } = await supabase
    .from('users')
    .update({
      credits,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    return { success: false, error: `Failed to update credits: ${error.message}` };
  }

  return { success: true, user };
}

/**
 * Mark a user's email as verified
 *
 * @param supabase - Supabase client (admin client required)
 * @param userId - The user ID to update
 * @returns The updated user profile
 */
export async function markEmailVerified(
  supabase: SupabaseClientType,
  userId: string
): Promise<UpdateUserResult> {
  if (!userId) {
    return { success: false, error: 'User ID is required' };
  }

  const { data: user, error } = await supabase
    .from('users')
    .update({
      email_verified_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    return { success: false, error: `Failed to mark email verified: ${error.message}` };
  }

  return { success: true, user };
}

export const usersService = {
  getCurrentUser,
  getUserCredits,
  getUserById,
  getUserByEmail,
  updateCurrentUser,
  updateUserCredits,
  markEmailVerified,
};
