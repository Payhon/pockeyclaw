import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import * as z from 'zod';

import {
  Button,
  ControlledFloatingInput,
  FocusAwareStatusBar,
  handleError,
  Text,
  View,
} from '@/components/ui';
import { SocialLoginButtons } from '@/components/ui/extras/social-login-buttons';
import { useToast } from '@/components/ui/utils';
import { useAuth } from '@/features/authentication/services';
import { translate } from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';

const loginSchema = z.object({
  email: z
    .string({
      required_error: translate('auth.validation.email_required'),
    })
    .email(translate('auth.validation.email_invalid')),
  password: z
    .string({
      required_error: translate('auth.validation.password_required'),
    })
    .min(8, translate('auth.validation.password_min_length')),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginHeader = () => (
  <View className="my-6 items-center justify-center">
    <Text testID="login-title" className="pb-6 text-center text-4xl font-bold">
      {translate('auth.login.title')}
    </Text>
    <Text className="mb-6 max-w-xs text-center text-neutral-500">
      {translate('auth.login.subtitle')}
    </Text>
  </View>
);

const LoginForm = ({
  control,
  onSubmit,
  onGuestLogin,
  isLoading,
  isGuestLoading,
}: {
  control: Control<LoginFormData>;
  onSubmit: () => void;
  onGuestLogin: () => void;
  isLoading: boolean;
  isGuestLoading: boolean;
}) => (
  <>
    <ControlledFloatingInput
      testID="email-input"
      control={control}
      name="email"
      label={translate('auth.login.email')}
      keyboardType="email-address"
      autoCapitalize="none"
    />

    <ControlledFloatingInput
      testID="password-input"
      control={control}
      name="password"
      label={translate('auth.login.password')}
      secureTextEntry={true}
    />
    <Link href="/forgot-password" asChild>
      <Button
        testID="forgot-password-link"
        variant="ghost"
        size="sm"
        label={translate('auth.login.forgot_password')}
        textClassName="font-normal"
        className="items-start justify-start"
      />
    </Link>
    <Button
      testID="login-button"
      label={translate('auth.login.login_button')}
      onPress={onSubmit}
      loading={isLoading}
      disabled={isLoading || isGuestLoading}
    />

    <Button
      testID="guest-login-button"
      label={translate('auth.login.continue_as_guest')}
      variant="outline"
      onPress={onGuestLogin}
      loading={isGuestLoading}
      disabled={isLoading || isGuestLoading}
    />
  </>
);

const LoginFooter = () => (
  <View className="mt-2 items-center gap-4">
    <View className="flex-row items-center justify-center">
      <Text className="-mr-4 text-lg">
        {translate('auth.login.no_account')}{' '}
      </Text>
      <Link href="/signup" asChild>
        <Button
          testID="signup-link"
          variant="ghost"
          label={translate('auth.login.sign_up')}
        />
      </Link>
    </View>
  </View>
);

export default function Login() {
  const router = useRouter();
  const theme = useThemeConfig();
  const { signIn, initiateGuestSession, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isGuestLoading, setIsGuestLoading] = useState(false);
  const pendingNavigationRef = useRef<'login' | 'guest' | null>(null);
  const toast = useToast();

  const { handleSubmit, control } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (
      isAuthenticated &&
      !isLoading &&
      !isGuestLoading &&
      pendingNavigationRef.current !== null
    ) {
      pendingNavigationRef.current = null;
      router.replace('/(protected)/(tabs)');
    }

    if (!isAuthenticated && !isLoading && !isGuestLoading) {
      pendingNavigationRef.current = null;
    }
  }, [isAuthenticated, isLoading, isGuestLoading, router]);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    pendingNavigationRef.current = 'login';
    try {
      await signIn('password', { email: data.email, password: data.password });
      toast.success(translate('auth.login.login_successful'));
      // Navigation will be handled by the useEffect when isAuthenticated becomes true
    } catch (error) {
      pendingNavigationRef.current = null;
      // Don't show duplicate toast - auth adapter already handled the error display
      // Just log for analytics since error is already shown to user
      handleError(error, {
        feature: 'auth.login.ui',
        toast: false, // Don't show duplicate toast
        fallbackMessage: translate('auth.login.login_failed'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setIsGuestLoading(true);
    pendingNavigationRef.current = 'guest';
    try {
      await initiateGuestSession();
      toast.success(translate('auth.login.welcome_guest'));
      // Navigation will be handled by the useEffect above
    } catch (error) {
      pendingNavigationRef.current = null;
      handleError(error, {
        feature: 'auth.guest_login',
        fallbackMessage: translate('auth.login.guest_login_failed'),
      });
    } finally {
      setIsGuestLoading(false);
    }
  };

  return (
    <>
      <FocusAwareStatusBar />
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: theme.colors.background }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 8,
        }}
      >
        <View className="flex-1 justify-center px-2 py-12">
          <LoginHeader />
          <LoginForm
            control={control}
            onSubmit={handleSubmit(onSubmit)}
            onGuestLogin={handleGuestLogin}
            isLoading={isLoading}
            isGuestLoading={isGuestLoading}
          />
          <SocialLoginButtons disabled={isLoading || isGuestLoading} />
          <LoginFooter />
        </View>
      </KeyboardAwareScrollView>
    </>
  );
}
