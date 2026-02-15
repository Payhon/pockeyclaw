import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { useToast } from '@/components/ui/utils';
import { useAuth } from '@/features/authentication/services';
import { translate } from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';

const signUpSchema = z
  .object({
    name: z.string().optional(),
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
    confirmPassword: z.string({
      required_error: translate('auth.validation.confirm_password_required'),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: translate('auth.validation.passwords_no_match'),
    path: ['confirmPassword'],
  });

type SignUpFormData = z.infer<typeof signUpSchema>;

const SignUpHeader = () => (
  <View className="mb-8 items-center justify-center">
    <Text testID="signup-title" className="pb-6 text-center text-4xl font-bold">
      {translate('auth.signup.title')}
    </Text>
    <Text className="mb-6 max-w-xs text-center text-neutral-500">
      {translate('auth.signup.subtitle')}
    </Text>
  </View>
);

const SignUpForm = ({
  control,
  onSubmit,
  isLoading,
}: {
  control: Control<SignUpFormData>;
  onSubmit: () => void;
  isLoading: boolean;
}) => (
  <>
    <ControlledFloatingInput
      testID="name-input"
      control={control}
      name="name"
      label={translate('auth.signup.name')}
      placeholder={translate('auth.signup.name_placeholder')}
      autoCapitalize="words"
    />

    <ControlledFloatingInput
      testID="email-input"
      control={control}
      name="email"
      label={translate('auth.signup.email')}
      placeholder={translate('auth.signup.email_placeholder')}
      keyboardType="email-address"
      autoCapitalize="none"
    />

    <ControlledFloatingInput
      testID="password-input"
      control={control}
      name="password"
      label={translate('auth.signup.password')}
      placeholder={translate('auth.signup.password_placeholder')}
      secureTextEntry={true}
    />

    <ControlledFloatingInput
      testID="confirm-password-input"
      control={control}
      name="confirmPassword"
      label={translate('auth.signup.confirm_password')}
      placeholder={translate('auth.signup.confirm_password_placeholder')}
      secureTextEntry={true}
    />

    <Button
      testID="signup-button"
      label={translate('auth.signup.signup_button')}
      onPress={onSubmit}
      loading={isLoading}
      disabled={isLoading}
    />
  </>
);

const EmailConfirmationSent = ({
  email,
  onResend,
  onBackToLogin,
  isResending,
}: {
  email: string;
  onResend: () => void;
  onBackToLogin: () => void;
  isResending: boolean;
}) => (
  <View className="flex-1 items-center justify-center px-6">
    <View className="mb-6 size-20 items-center justify-center rounded-full bg-primary/10">
      <Text className="text-4xl">✉️</Text>
    </View>
    <Text className="mb-4 text-center text-2xl font-bold">
      Check your email
    </Text>
    <Text className="mb-2 text-center text-neutral-600">
      We&apos;ve sent a confirmation link to:
    </Text>
    <Text className="mb-6 text-center font-semibold text-primary">{email}</Text>
    <Text className="mb-8 text-center text-neutral-500">
      Click the link in your email to confirm your account, then come back here
      to sign in.
    </Text>
    <Button
      testID="resend-email-button"
      variant="outline"
      label="Resend confirmation email"
      onPress={onResend}
      loading={isResending}
      disabled={isResending}
      className="mb-4 w-full"
    />
    <Button
      testID="back-to-login-button"
      variant="ghost"
      label="Back to sign in"
      onPress={onBackToLogin}
      className="w-full"
    />
  </View>
);

export default function SignUp() {
  const router = useRouter();
  const theme = useThemeConfig();
  const { signUpWithOtp, resendOtp } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [emailConfirmationSent, setEmailConfirmationSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const toast = useToast();

  const { handleSubmit, control } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    try {
      const result = await signUpWithOtp({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      if (result.error) {
        handleError(result.error, {
          feature: 'auth.signup',
          fallbackMessage: translate('auth.signup.signup_failed'),
        });
        return;
      }

      if (result.emailConfirmationRequired) {
        setSubmittedEmail(data.email);
        setEmailConfirmationSent(true);
        toast.success('Confirmation email sent!');
      } else {
        // User was created and signed in directly (no email confirmation required)
        toast.success('Account created successfully!');
        router.replace('/(protected)/(tabs)');
      }
    } catch (error) {
      handleError(error, {
        feature: 'auth.signup',
        fallbackMessage: translate('auth.signup.signup_failed'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = async () => {
    setIsResending(true);
    try {
      const result = await resendOtp(submittedEmail);
      if (result.success) {
        toast.success('Confirmation email resent!');
      } else if (result.error) {
        toast.error(result.error);
      }
    } catch (error) {
      handleError(error, {
        feature: 'auth.resendConfirmation',
        fallbackMessage: 'Failed to resend email',
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToLogin = () => {
    router.replace('/login');
  };

  // If email confirmation was sent, show confirmation screen
  if (emailConfirmationSent) {
    return (
      <>
        <FocusAwareStatusBar />
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
          <EmailConfirmationSent
            email={submittedEmail}
            onResend={handleResendEmail}
            onBackToLogin={handleBackToLogin}
            isResending={isResending}
          />
        </View>
      </>
    );
  }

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
          <SignUpHeader />
          <SignUpForm
            control={control}
            onSubmit={handleSubmit(onSubmit)}
            isLoading={isLoading}
          />
          <View className="mt-6 flex-row items-center justify-center">
            <Text className="-mr-4 text-lg">
              {translate('auth.signup.have_account')}{' '}
            </Text>
            <Link href="/login" asChild>
              <Button
                testID="login-link"
                variant="ghost"
                label={translate('auth.signup.login')}
              />
            </Link>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </>
  );
}
