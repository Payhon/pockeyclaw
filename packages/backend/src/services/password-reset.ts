/**
 * Password Reset Service
 *
 * Handles password reset token generation and verification.
 * Tokens are cryptographically secure random strings with configurable expiration.
 * Tokens are hashed before storage for security.
 *
 * Requirements: 2.4, 2.5
 */

import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex, randomBytes } from '@noble/hashes/utils';
import type { SupabaseClientType } from '../lib/supabase';

const TOKEN_EXPIRATION_HOURS = 1;
const TOKEN_LENGTH = 32;

export interface PasswordResetToken {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  used: boolean;
  created_at: string;
}

export interface RequestResetResult {
  success: boolean;
  token?: string;
  expiresAt?: Date;
  error?: string;
}

export interface VerifyTokenResult {
  success: boolean;
  userId?: string;
  error?: string;
}

export interface ResetPasswordResult {
  success: boolean;
  error?: string;
}

/**
 * Generate a cryptographically secure random token
 */
function generateSecureToken(): string {
  return bytesToHex(randomBytes(TOKEN_LENGTH));
}

/**
 * Hash a token using SHA-256 for secure storage
 */
function hashToken(token: string): string {
  const encoder = new TextEncoder();
  return bytesToHex(sha256(encoder.encode(token)));
}

/**
 * Request a password reset for a user
 *
 * This function:
 * 1. Looks up the user by email
 * 2. Invalidates any existing reset tokens
 * 3. Creates a new secure token with expiration
 *
 * @param supabase - Supabase client (admin client required)
 * @param email - Email address of the user requesting reset
 * @returns The generated token and expiration time
 */
export async function requestPasswordReset(
  supabase: SupabaseClientType,
  email: string,
): Promise<RequestResetResult> {
  const normalizedEmail = email.toLowerCase().trim();

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { success: false, error: 'Invalid email address' };
  }

  // Look up user by email
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id')
    .eq('email', normalizedEmail)
    .single();

  if (userError || !user) {
    // Don't reveal if user exists or not for security
    return {
      success: false,
      error: 'If this email exists, a reset link will be sent',
    };
  }

  // Invalidate any existing tokens for this user
  await supabase
    .from('password_reset_tokens')
    .update({ used: true })
    .eq('user_id', user.id)
    .eq('used', false);

  // Generate new token
  const token = generateSecureToken();
  const expiresAt = new Date(
    Date.now() + TOKEN_EXPIRATION_HOURS * 60 * 60 * 1000,
  );

  // Store the hashed token (raw token returned to caller for email)
  const { error: insertError } = await supabase
    .from('password_reset_tokens')
    .insert({
      user_id: user.id,
      token: hashToken(token),
      expires_at: expiresAt.toISOString(),
      used: false,
    });

  if (insertError) {
    return {
      success: false,
      error: `Failed to create reset token: ${insertError.message}`,
    };
  }

  return {
    success: true,
    token,
    expiresAt,
  };
}

/**
 * Verify a password reset token
 *
 * This function:
 * 1. Looks up the token
 * 2. Checks if it exists, hasn't been used, and hasn't expired
 *
 * @param supabase - Supabase client (admin client required)
 * @param token - The reset token to verify
 * @returns Whether the token is valid and the associated user ID
 */
export async function verifyToken(
  supabase: SupabaseClientType,
  token: string,
): Promise<VerifyTokenResult> {
  const normalizedToken = token.trim();

  if (!normalizedToken) {
    return { success: false, error: 'Token is required' };
  }

  // Look up the token by its hash
  const { data: resetToken, error } = await supabase
    .from('password_reset_tokens')
    .select('*')
    .eq('token', hashToken(normalizedToken))
    .eq('used', false)
    .single();

  if (error || !resetToken) {
    return { success: false, error: 'Invalid or expired token' };
  }

  // Check if expired
  const expiresAt = new Date(resetToken.expires_at);
  if (expiresAt < new Date()) {
    return { success: false, error: 'Token has expired' };
  }

  return {
    success: true,
    userId: resetToken.user_id,
  };
}

/**
 * Reset a user's password using a valid token
 *
 * This function:
 * 1. Verifies the token
 * 2. Updates the user's password via Supabase Auth
 * 3. Marks the token as used
 *
 * @param supabase - Supabase client (admin client required)
 * @param token - The reset token
 * @param newPassword - The new password to set
 * @returns Whether the password was successfully reset
 */
export async function resetPassword(
  supabase: SupabaseClientType,
  token: string,
  newPassword: string,
): Promise<ResetPasswordResult> {
  // Verify the token first
  const verifyResult = await verifyToken(supabase, token);
  if (!verifyResult.success || !verifyResult.userId) {
    return { success: false, error: verifyResult.error || 'Invalid token' };
  }

  // Validate password (minimum 8 characters for security)
  if (!newPassword || newPassword.length < 8) {
    return { success: false, error: 'Password must be at least 8 characters' };
  }

  // Update password via Supabase Auth Admin API
  const { error: authError } = await supabase.auth.admin.updateUserById(
    verifyResult.userId,
    { password: newPassword },
  );

  if (authError) {
    return {
      success: false,
      error: `Failed to update password: ${authError.message}`,
    };
  }

  // Mark token as used (lookup by hash)
  await supabase
    .from('password_reset_tokens')
    .update({ used: true })
    .eq('token', hashToken(token.trim()));

  return { success: true };
}

/**
 * Delete expired or used tokens (cleanup function)
 *
 * @param supabase - Supabase client (admin client required)
 */
export async function deleteExpiredTokens(
  supabase: SupabaseClientType,
): Promise<void> {
  const now = new Date().toISOString();

  // Delete expired tokens
  await supabase.from('password_reset_tokens').delete().lt('expires_at', now);

  // Delete used tokens older than 24 hours
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  await supabase
    .from('password_reset_tokens')
    .delete()
    .eq('used', true)
    .lt('created_at', oneDayAgo);
}

export const passwordResetService = {
  requestPasswordReset,
  verifyToken,
  resetPassword,
  deleteExpiredTokens,
};
