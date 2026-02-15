import { Env } from '@env';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { View } from 'react-native';

import { useSignInWithOAuth } from '@/api-client/supabase/auth';
import { getSupabase } from '@/api-client/supabase/client';
import { Button } from '@/components/ui/core/button';
import { Text } from '@/components/ui/core/text';
import { Apple } from '@/components/ui/icons/apple';
import { Github } from '@/components/ui/icons/github';
import { Google } from '@/components/ui/icons/google';
import { useToast } from '@/components/ui/utils';
import { useThemeConfig } from '@/lib/use-theme-config';

import { handleError } from './handle-error';

interface SocialLoginButtonsProps {
  disabled?: boolean;
}

/**
 * Extract OAuth tokens from callback URL and set session
 * Supabase returns tokens in the URL fragment (hash)
 */
async function extractAndSetSession(url: string): Promise<boolean> {
  try {
    const parsedUrl = new URL(url);
    const hashParams = new URLSearchParams(parsedUrl.hash.substring(1));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');

    if (accessToken && refreshToken) {
      const supabase = getSupabase();
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      return !error;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Google Sign-In Button Component
 */
export const GoogleSignInButton = ({
  disabled = false,
}: {
  disabled?: boolean;
}) => {
  const router = useRouter();
  const signInWithOAuth = useSignInWithOAuth();
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const redirectTo = `${Env.SCHEME}://auth/callback`;
      console.log('[OAuth] Google redirectTo', redirectTo, {});

      const result = await signInWithOAuth.mutateAsync({
        provider: 'google',
        redirectTo,
      });

      if (result.url) {
        console.log('[OAuth] Google auth URL', result.url);
        const authResult = await WebBrowser.openAuthSessionAsync(
          result.url,
          redirectTo,
        );
        console.log('[OAuth] Google authResult', authResult);

        if (authResult.type === 'success' && authResult.url) {
          const sessionSet = await extractAndSetSession(authResult.url);
          console.log('[OAuth] Google sessionSet', sessionSet, {
            callbackUrl: authResult.url,
          });
          if (sessionSet) {
            toast.success('Successfully signed in with Google!');
            router.replace('/(protected)/(tabs)');
          } else {
            toast.error('Failed to complete sign-in. Please try again.');
          }
        } else if (authResult.type === 'cancel') {
          toast.info('Google sign-in was cancelled');
        }
      }
    } catch (error) {
      handleError(error, {
        feature: 'auth.google_signin',
        fallbackMessage: 'Google sign-in failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      testID="google-signin-button"
      variant="outline"
      onPress={handleGoogleSignIn}
      loading={loading}
      disabled={disabled || loading}
    >
      <View className="flex-row items-center justify-center gap-x-2">
        {!loading && <Google width={18} height={18} />}
        <Text className="text-lg font-semibold text-neutral-700">
          Sign in with Google
        </Text>
      </View>
    </Button>
  );
};

/**
 * Apple Sign-In Button Component
 */
export const AppleSignInButton = ({
  disabled = false,
}: {
  disabled?: boolean;
}) => {
  const router = useRouter();
  const signInWithOAuth = useSignInWithOAuth();
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const theme = useThemeConfig();

  const handleAppleSignIn = async () => {
    setLoading(true);
    try {
      const redirectTo = `${Env.SCHEME}://auth/callback`;
      console.log('[OAuth] Apple redirectTo', redirectTo);

      const result = await signInWithOAuth.mutateAsync({
        provider: 'apple',
        redirectTo,
      });

      if (result.url) {
        console.log('[OAuth] Apple auth URL', result.url);
        const authResult = await WebBrowser.openAuthSessionAsync(
          result.url,
          redirectTo,
        );
        console.log('[OAuth] Apple authResult', authResult);

        if (authResult.type === 'success' && authResult.url) {
          const sessionSet = await extractAndSetSession(authResult.url);
          console.log('[OAuth] Apple sessionSet', sessionSet, {
            callbackUrl: authResult.url,
          });
          if (sessionSet) {
            toast.success('Successfully signed in with Apple!');
            router.replace('/(protected)/(tabs)');
          } else {
            toast.error('Failed to complete sign-in. Please try again.');
          }
        } else if (authResult.type === 'cancel') {
          toast.info('Apple sign-in was cancelled');
        }
      }
    } catch (error) {
      handleError(error, {
        feature: 'auth.apple_signin',
        fallbackMessage: 'Apple sign-in failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      testID="apple-signin-button"
      variant="outline"
      onPress={handleAppleSignIn}
      loading={loading}
      disabled={disabled || loading}
    >
      <View className="flex-row items-center justify-center gap-x-2">
        {!loading && (
          <Apple width={22} height={22} color={theme.colors.foreground} />
        )}
        <Text className="text-lg font-semibold text-neutral-700">
          Sign in with Apple
        </Text>
      </View>
    </Button>
  );
};

/**
 * GitHub Sign-In Button Component
 */
export const GitHubSignInButton = ({
  disabled = false,
}: {
  disabled?: boolean;
}) => {
  const router = useRouter();
  const signInWithOAuth = useSignInWithOAuth();
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const theme = useThemeConfig();

  const handleGitHubSignIn = async () => {
    setLoading(true);
    try {
      const redirectTo = `${Env.SCHEME}://auth/callback`;
      console.log('[OAuth] GitHub redirectTo', redirectTo);

      const result = await signInWithOAuth.mutateAsync({
        provider: 'github',
        redirectTo,
      });

      if (result.url) {
        console.log('[OAuth] GitHub auth URL', result.url);
        const authResult = await WebBrowser.openAuthSessionAsync(
          result.url,
          redirectTo,
        );
        console.log('[OAuth] GitHub authResult', authResult);

        if (authResult.type === 'success' && authResult.url) {
          const sessionSet = await extractAndSetSession(authResult.url);
          console.log('[OAuth] GitHub sessionSet', sessionSet, {
            callbackUrl: authResult.url,
          });
          if (sessionSet) {
            toast.success('Successfully signed in with GitHub!');
            router.replace('/(protected)/(tabs)');
          } else {
            toast.error('Failed to complete sign-in. Please try again.');
          }
        } else if (authResult.type === 'cancel') {
          toast.info('GitHub sign-in was cancelled');
        }
      }
    } catch (error) {
      handleError(error, {
        feature: 'auth.github_signin',
        fallbackMessage: 'GitHub sign-in failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      testID="github-signin-button"
      variant="outline"
      onPress={handleGitHubSignIn}
      loading={loading}
      disabled={disabled || loading}
    >
      <View className="flex-row items-center justify-center gap-x-2">
        {!loading && (
          <Github width={22} height={22} color={theme.colors.foreground} />
        )}
        <Text className="text-lg font-semibold text-neutral-700">
          Sign in with GitHub
        </Text>
      </View>
    </Button>
  );
};

/**
 * Social Login Buttons Container Component
 */
export const SocialLoginButtons = ({
  disabled = false,
}: SocialLoginButtonsProps) => {
  return (
    <View className="gap-y-1">
      <View className="my-4 flex-row items-center">
        <View className="h-px flex-1 bg-neutral-300" />
        <Text className="mx-4 text-sm text-neutral-500">Or continue with</Text>
        <View className="h-px flex-1 bg-neutral-300" />
      </View>

      <GoogleSignInButton disabled={disabled} />
      <AppleSignInButton disabled={disabled} />
      <GitHubSignInButton disabled={disabled} />
    </View>
  );
};
