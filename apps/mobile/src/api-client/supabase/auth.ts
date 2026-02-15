/**
 * Supabase Auth API Hooks
 *
 * This module provides React hooks for authentication operations
 * using Supabase Auth and the shared backend services.
 */

import { Env } from '@env';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCurrentUser,
  requestPasswordReset,
  resetPassword,
  verifyToken,
} from '@vibefast/backend';

import { getSupabase } from './client';

// Query keys for cache management
export const authQueryKeys = {
  viewer: ['auth', 'viewer'] as const,
  user: (id: string) => ['auth', 'user', id] as const,
};

/**
 * Hook to get the current authenticated user (viewer)
 */
export function useViewer() {
  return useQuery({
    queryKey: authQueryKeys.viewer,
    queryFn: async () => {
      const supabase = getSupabase();
      const result = await getCurrentUser(supabase);
      if (!result.success) {
        return null;
      }
      return result.user;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to sign up with Supabase native email verification
 * Sends a confirmation email with a magic link
 */
export function useSignUp() {
  const queryClient = useQueryClient();
  const requireEmailVerification =
    String(Env.REQUIRE_EMAIL_VERIFICATION) !== 'false' &&
    String(Env.REQUIRE_EMAIL_VERIFICATION) !== '0';

  return useMutation({
    mutationFn: async ({
      email,
      password,
      name,
    }: {
      email: string;
      password: string;
      name?: string;
    }) => {
      const supabase = getSupabase();

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
          emailRedirectTo: requireEmailVerification
            ? `${Env.SCHEME}://auth/callback`
            : undefined,
        },
      });

      if (error) {
        throw error;
      }

      const userAlreadyExists =
        data.user?.identities !== undefined &&
        data.user.identities.length === 0;

      if (userAlreadyExists) {
        throw new Error(
          'This email is already registered. Please sign in or reset your password.',
        );
      }

      // Check if email confirmation is required
      const emailConfirmationRequired =
        requireEmailVerification && !data.session;

      return {
        success: true,
        user: data.user,
        session: data.session,
        emailConfirmationRequired,
        email,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
    },
  });
}

/**
 * @deprecated Use useSignUp instead - kept for backward compatibility
 */
export function useSignUpWithOtp() {
  return useSignUp();
}

/**
 * Hook to verify OTP token from email confirmation link
 * Uses Supabase's native verifyOtp for email confirmation
 */
export function useVerifyOtp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      email,
      token,
      type = 'email',
    }: {
      email: string;
      token: string;
      type?: 'email' | 'signup' | 'recovery' | 'email_change';
    }) => {
      const supabase = getSupabase();

      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type,
      });

      if (error) {
        throw error;
      }

      return {
        success: true,
        user: data.user,
        session: data.session,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
    },
  });
}

/**
 * Hook to sign in with email and password
 */
export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const supabase = getSupabase();

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      return {
        success: true,
        user: data.user,
        session: data.session,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
    },
  });
}

/**
 * Hook to sign in anonymously
 */
export function useSignInAnonymously() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const supabase = getSupabase();

      const { data, error } = await supabase.auth.signInAnonymously();

      if (error) {
        throw error;
      }

      return {
        success: true,
        user: data.user,
        session: data.session,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
    },
  });
}

/**
 * Hook to request password reset
 * Sends a reset token to the user's email
 */
export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: async ({ email }: { email: string }) => {
      const supabase = getSupabase();

      const result = await requestPasswordReset(supabase, email);
      if (!result.success) {
        throw new Error(result.error || 'Failed to request password reset');
      }

      return {
        success: true,
        message: 'Password reset email sent',
      };
    },
  });
}

/**
 * Hook to verify password reset token
 */
export function useVerifyPasswordResetToken() {
  return useMutation({
    mutationFn: async ({ token }: { token: string }) => {
      const supabase = getSupabase();

      const result = await verifyToken(supabase, token);
      if (!result.success) {
        throw new Error(result.error || 'Invalid or expired token');
      }

      return {
        valid: true,
        userId: result.userId,
      };
    },
  });
}

/**
 * Hook to reset password with token
 */
export function useResetPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      token,
      newPassword,
    }: {
      token: string;
      newPassword: string;
    }) => {
      const supabase = getSupabase();

      const result = await resetPassword(supabase, token, newPassword);
      if (!result.success) {
        throw new Error(result.error || 'Failed to reset password');
      }

      return {
        success: true,
        message: 'Password reset successfully',
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
    },
  });
}

/**
 * Hook to sign out
 */
export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const supabase = getSupabase();

      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      return { success: true };
    },
    onSuccess: () => {
      // Clear all auth-related queries
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
      queryClient.clear();
    },
  });
}

/**
 * Hook to sign in with OAuth provider
 */
export function useSignInWithOAuth() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      provider,
      redirectTo,
    }: {
      provider: 'google' | 'apple' | 'github';
      redirectTo?: string;
    }) => {
      const supabase = getSupabase();

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
        },
      });

      if (error) {
        throw error;
      }

      return {
        success: true,
        url: data.url,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
    },
  });
}

/**
 * Hook to upgrade anonymous user to permanent account with email/password
 * Links email identity to the current anonymous user
 */
export function useLinkEmailIdentity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const supabase = getSupabase();

      // First check if user is anonymous
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user?.is_anonymous) {
        throw new Error('User is not anonymous');
      }

      // Update user with email and password
      const { data, error } = await supabase.auth.updateUser({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      return {
        success: true,
        user: data.user,
        emailConfirmationRequired: !data.user?.email_confirmed_at,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
    },
  });
}

/**
 * Hook to upgrade anonymous user via OAuth provider
 * Links OAuth identity to the current anonymous user
 */
export function useLinkOAuthIdentity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      provider,
      redirectTo,
    }: {
      provider: 'google' | 'apple' | 'github';
      redirectTo?: string;
    }) => {
      const supabase = getSupabase();

      // First check if user is anonymous
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user?.is_anonymous) {
        throw new Error('User is not anonymous');
      }

      // Link identity via OAuth
      const { data, error } = await supabase.auth.linkIdentity({
        provider,
        options: {
          redirectTo: redirectTo || `${Env.SCHEME}://auth/callback`,
        },
      });

      if (error) {
        throw error;
      }

      return {
        success: true,
        url: data.url,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.viewer });
    },
  });
}

/**
 * Supabase Auth API object for consistent access pattern
 */
export const supabaseAuthApi = {
  useViewer,
  useSignUp,
  useSignUpWithOtp, // @deprecated - use useSignUp
  useVerifyOtp,
  useSignIn,
  useSignInAnonymously,
  useRequestPasswordReset,
  useVerifyPasswordResetToken,
  useResetPassword,
  useSignOut,
  useSignInWithOAuth,
  useLinkEmailIdentity,
  useLinkOAuthIdentity,
  queryKeys: authQueryKeys,
};

export type SupabaseAuthApi = typeof supabaseAuthApi;
