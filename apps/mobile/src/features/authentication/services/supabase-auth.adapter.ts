/**
 * Supabase Auth Adapter
 *
 * Provides a unified auth interface backed by Supabase.
 */

import { Env } from '@env';

import { authApi } from '@/api-client';
import { handleError } from '@/components/ui/extras/handle-error';
import type { User } from '@/core/auth/auth-service';
import {
  useSupabase,
  useSupabaseAuth as useSupabaseAuthContext,
} from '@/providers';

/**
 * Transform Supabase user to AuthService User type
 */
export const transformUser = (supabaseUser: any): User | null => {
  if (!supabaseUser) return null;

  return {
    id: supabaseUser.id,
    email: supabaseUser.email,
    isAnonymous: supabaseUser.is_anonymous || false,
  };
};

/**
 * Hook-based functions that provide access to Supabase authentication
 * These need to be used within React components
 */
export const useSupabaseAuthAdapter = () => {
  const { supabase, signOut: supabaseSignOut, refreshUser } = useSupabase();
  const { user, isLoading, isAuthenticated, isInitialized } =
    useSupabaseAuthContext();

  // Supabase mutations for auth operations
  const signUpWithOtpMutation = authApi.useSignUpWithOtp();
  const verifyOtpMutation = authApi.useVerifyOtp();
  const signInMutation = authApi.useSignIn();
  const signInAnonymouslyMutation = authApi.useSignInAnonymously();
  const requestPasswordResetMutation = authApi.useRequestPasswordReset();
  const resetPasswordMutation = authApi.useResetPassword();
  const verifyPasswordResetTokenMutation =
    authApi.useVerifyPasswordResetToken();

  // Auth is hydrated when initialization is complete
  const authHydrated = isInitialized;

  const getCurrentUser = async (): Promise<User | null> => {
    return transformUser(user);
  };

  const signIn = async (provider: string, credentials?: any): Promise<User> => {
    try {
      if (provider === 'password') {
        const { email, password } = credentials;
        await signInMutation.mutateAsync({ email, password });
      } else if (provider === 'anonymous') {
        await signInAnonymouslyMutation.mutateAsync();
      } else {
        // OAuth providers
        const { error } = await supabase.auth.signInWithOAuth({
          provider: provider as 'google' | 'apple' | 'github',
        });
        if (error) throw error;
      }
    } catch (error) {
      const errorStr = error instanceof Error ? error.message : String(error);
      let userMessage = 'Authentication failed';

      if (errorStr.includes('Invalid login credentials')) {
        userMessage = 'Invalid email or password. Please try again.';
      } else if (errorStr.includes('Email not confirmed')) {
        userMessage = 'Please verify your email before signing in.';
      } else if (errorStr.includes('Too many requests')) {
        userMessage =
          'Too many login attempts. Please wait a moment and try again.';
      } else if (errorStr.includes('Network') || errorStr.includes('fetch')) {
        userMessage = 'Network error. Please check your internet connection.';
      }

      handleError(error, {
        feature: 'auth.signIn',
        fallbackMessage: userMessage,
        toast: true,
      });

      throw error;
    }

    return {
      id: 'authenticating',
      email: credentials?.email || '',
      isAnonymous: provider === 'anonymous',
    };
  };

  /**
   * Sign up with email and password using Supabase native email confirmation
   * Returns emailConfirmationRequired: true if user needs to confirm email
   */
  const signUpWithOtp = async (details: {
    email: string;
    password?: string;
    name?: string;
  }): Promise<{
    navigateToOtp: boolean;
    emailConfirmationRequired?: boolean;
    error?: string;
  }> => {
    try {
      const { email, password, name } = details;
      if (!password) {
        return {
          navigateToOtp: false,
          error: 'Password is required for signup',
        };
      }

      const result = await signUpWithOtpMutation.mutateAsync({
        email,
        password,
        name,
      });

      // If email confirmation is required, tell caller to show confirmation message
      if (result.emailConfirmationRequired) {
        return {
          navigateToOtp: false,
          emailConfirmationRequired: true,
        };
      }

      // User was created and logged in directly (email confirmation disabled)
      return { navigateToOtp: false };
    } catch (error) {
      const errorStr = error instanceof Error ? error.message : String(error);
      let userMessage = 'Failed to sign up. Please try again.';

      if (
        errorStr.includes('already registered') ||
        errorStr.includes('already exists') ||
        errorStr.includes('User already registered')
      ) {
        userMessage =
          'This email is already registered. Please try signing in.';
      } else if (errorStr.includes('Too many requests')) {
        userMessage =
          'Too many signup attempts. Please wait a moment and try again.';
      } else if (errorStr.includes('Network') || errorStr.includes('fetch')) {
        userMessage = 'Network error. Please check your internet connection.';
      }

      handleError(error, {
        feature: 'auth.signUp',
        fallbackMessage: userMessage,
        toast: false,
      });

      return { navigateToOtp: false, error: userMessage };
    }
  };

  /**
   * Verify email OTP token from confirmation link
   */
  const verifyOtp = async (otpDetails: {
    email: string;
    otp: string;
    name?: string;
    password: string;
  }): Promise<{ success: boolean; user?: User; error?: string }> => {
    try {
      await verifyOtpMutation.mutateAsync({
        email: otpDetails.email,
        token: otpDetails.otp,
        type: 'signup',
      });
      await refreshUser();
      const currentUser = await getCurrentUser();
      return { success: true, user: currentUser || undefined };
    } catch (error) {
      const errorStr = error instanceof Error ? error.message : String(error);
      let userMessage = 'Verification failed. Please try again.';

      if (
        errorStr.includes('Invalid') ||
        errorStr.includes('otp') ||
        errorStr.includes('token')
      ) {
        userMessage =
          'Invalid or expired verification link. Please try signing up again.';
      } else if (errorStr.includes('expired')) {
        userMessage =
          'Verification link has expired. Please try signing up again.';
      } else if (errorStr.includes('Too many requests')) {
        userMessage =
          'Too many verification attempts. Please wait and try again.';
      }

      handleError(error, {
        feature: 'auth.verifyOtp',
        fallbackMessage: userMessage,
      });

      return { success: false, error: userMessage };
    }
  };

  /**
   * Resend email confirmation link
   */
  const resendOtp = async (
    email: string,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${Env.SCHEME}://auth/callback`,
        },
      });
      if (error) throw error;
      return { success: true };
    } catch (error) {
      const errorStr = error instanceof Error ? error.message : String(error);
      let userMessage =
        'Failed to resend confirmation email. Please try again.';

      if (errorStr.includes('Too many requests')) {
        userMessage =
          'Too many requests. Please wait a moment before trying again.';
      }

      handleError(error, {
        feature: 'auth.resendConfirmation',
        fallbackMessage: userMessage,
      });

      return { success: false, error: userMessage };
    }
  };

  const signOut = async (): Promise<void> => {
    await supabaseSignOut();
  };

  const initiateGuestSession = async (): Promise<User> => {
    await signInAnonymouslyMutation.mutateAsync();
    return { id: 'guest', email: '', isAnonymous: true };
  };

  const requestPasswordReset = async (
    email: string,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      await requestPasswordResetMutation.mutateAsync({ email });
      return { success: true };
    } catch (error) {
      const errorStr = error instanceof Error ? error.message : String(error);
      let userMessage =
        'Failed to send password reset email. Please try again.';

      if (errorStr.includes('not found')) {
        userMessage =
          "If this email is registered, you'll receive a reset link shortly.";
      } else if (errorStr.includes('Too many requests')) {
        userMessage =
          'Too many reset attempts. Please wait a moment and try again.';
      }

      handleError(error, {
        feature: 'auth.requestPasswordReset',
        fallbackMessage: userMessage,
      });

      return { success: false, error: userMessage };
    }
  };

  const resetPassword = async (details: {
    token: string;
    newPassword: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      await resetPasswordMutation.mutateAsync({
        token: details.token,
        newPassword: details.newPassword,
      });
      return { success: true };
    } catch (error) {
      const errorStr = error instanceof Error ? error.message : String(error);
      let userMessage = 'Failed to reset password. Please try again.';

      if (errorStr.includes('Invalid') || errorStr.includes('expired')) {
        userMessage =
          'Reset link has expired or is invalid. Please request a new one.';
      } else if (errorStr.includes('weak')) {
        userMessage =
          'Password is too weak. Please choose a stronger password.';
      }

      handleError(error, {
        feature: 'auth.resetPassword',
        fallbackMessage: userMessage,
      });

      return { success: false, error: userMessage };
    }
  };

  const verifyPasswordResetToken = async (
    token: string,
  ): Promise<{ valid: boolean; error?: string }> => {
    try {
      const result = await verifyPasswordResetTokenMutation.mutateAsync({
        token,
      });
      return { valid: result.valid };
    } catch (error) {
      const errorStr = error instanceof Error ? error.message : String(error);
      let userMessage = 'Reset link is invalid or has expired.';

      if (errorStr.includes('Invalid') || errorStr.includes('expired')) {
        userMessage =
          'Reset link has expired or is invalid. Please request a new one.';
      }

      handleError(error, {
        feature: 'auth.verifyPasswordResetToken',
        fallbackMessage: userMessage,
      });

      return { valid: false, error: userMessage };
    }
  };

  /**
   * Upgrade anonymous user to permanent account with email/password
   */
  const linkEmailIdentity = async (details: {
    email: string;
    password: string;
  }): Promise<{
    success: boolean;
    emailConfirmationRequired?: boolean;
    error?: string;
  }> => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        email: details.email,
        password: details.password,
      });

      if (error) {
        throw error;
      }

      await refreshUser();
      return {
        success: true,
        emailConfirmationRequired: !data.user?.email_confirmed_at,
      };
    } catch (error) {
      const errorStr = error instanceof Error ? error.message : String(error);
      let userMessage = 'Failed to upgrade account. Please try again.';

      if (
        errorStr.includes('already registered') ||
        errorStr.includes('already exists')
      ) {
        userMessage = 'This email is already registered to another account.';
      } else if (errorStr.includes('not anonymous')) {
        userMessage = 'This account is already a permanent account.';
      }

      handleError(error, {
        feature: 'auth.linkEmailIdentity',
        fallbackMessage: userMessage,
      });

      return { success: false, error: userMessage };
    }
  };

  return {
    getCurrentUser,
    signIn,
    signUpWithOtp,
    verifyOtp,
    resendOtp,
    signOut,
    initiateGuestSession,
    requestPasswordReset,
    resetPassword,
    verifyPasswordResetToken,
    linkEmailIdentity,
    isAuthenticated,
    isLoading,
    authHydrated,
    userQuery: user,
    transformUser,
  };
};

export const useSupabaseAuth = useSupabaseAuthAdapter;
export const useAuth = useSupabaseAuthAdapter;
