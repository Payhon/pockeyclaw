import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import * as z from 'zod';

import {
  useResetPassword,
  useVerifyPasswordResetToken,
} from '@/api-client/supabase/auth';
import {
  ActivityIndicator,
  Button,
  ControlledInput,
  FocusAwareStatusBar,
  handleError,
  Text,
  View,
} from '@/components/ui';
import { useToast } from '@/components/ui/utils';
import { translate } from '@/lib';

const resetPasswordSchema = z
  .object({
    password: z
      .string({
        required_error: translate('auth.validation.new_password_required'),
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

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

const ResetPasswordHeader = () => (
  <View className="mb-8 items-center justify-center">
    <Text
      testID="reset-password-title"
      className="pb-6 text-center text-4xl font-bold"
    >
      {translate('auth.reset_password.title')}
    </Text>
    <Text className="mb-6 max-w-xs text-center text-neutral-500">
      Enter your new password below.
    </Text>
  </View>
);

const ResetPasswordForm = ({
  control,
  onSubmit,
  isLoading,
}: {
  control: Control<ResetPasswordFormData>;
  onSubmit: () => void;
  isLoading: boolean;
}) => (
  <>
    <ControlledInput
      testID="new-password-input"
      control={control}
      name="password"
      label={translate('auth.reset_password.new_password')}
      placeholder={translate('auth.reset_password.new_password_placeholder')}
      secureTextEntry={true}
    />

    <ControlledInput
      testID="confirm-password-input"
      control={control}
      name="confirmPassword"
      label={translate('auth.reset_password.confirm_new_password')}
      placeholder={translate(
        'auth.reset_password.confirm_password_placeholder',
      )}
      secureTextEntry={true}
    />

    <Button
      testID="reset-password-button"
      label={translate('auth.reset_password.reset_password_button')}
      onPress={onSubmit}
      loading={isLoading}
      disabled={isLoading}
    />
  </>
);

const TokenVerificationError = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) => (
  <View className="flex-1 justify-center p-4">
    <View className="items-center justify-center">
      <Text
        testID="error-title"
        className="pb-6 text-center text-4xl font-bold text-red-600"
      >
        {translate('auth.reset_password.invalid_token')}
      </Text>
      <Text className="mb-6 max-w-xs text-center text-neutral-500">
        {message}
      </Text>
      <Text className="mb-8 max-w-xs text-center text-neutral-500">
        Please request a new password reset link.
      </Text>

      <View className="w-full gap-y-4">
        <Button
          testID="go-to-forgot-password"
          label={translate('auth.reset_password.request_new_link')}
          onPress={onRetry}
        />
      </View>
    </View>
  </View>
);

export default function ResetPassword() {
  const router = useRouter();
  const { token } = useLocalSearchParams<{ token: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [tokenVerified, setTokenVerified] = useState<boolean | null>(null);
  const toast = useToast();

  const verifyTokenMutation = useVerifyPasswordResetToken();
  const resetPasswordMutation = useResetPassword();

  const { handleSubmit, control } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  // Verify the token on load
  useEffect(() => {
    if (token && tokenVerified === null) {
      verifyTokenMutation.mutate(
        { token },
        {
          onSuccess: () => {
            setTokenVerified(true);
            setTokenError(null);
          },
          onError: (error) => {
            setTokenVerified(false);
            setTokenError(
              error.message || translate('auth.reset_password.invalid_token'),
            );
          },
        },
      );
    }
  }, [token, tokenVerified, verifyTokenMutation]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      toast.error('No reset token found. Please use the link from your email.');
      return;
    }

    setIsLoading(true);
    try {
      await resetPasswordMutation.mutateAsync({
        token,
        newPassword: data.password,
      });

      toast.success(translate('auth.reset_password.password_reset_success'), {
        duration: 6000,
      });
      router.replace('/login');
    } catch (error) {
      handleError(error, {
        feature: 'auth.reset_password',
        fallbackMessage: translate('auth.reset_password.password_reset_failed'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    router.replace('/forgot-password');
  };

  // Show loading state while verifying token
  if (tokenVerified === null) {
    return (
      <>
        <FocusAwareStatusBar />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="mt-4 text-center text-neutral-600">
            {translate('common.loading')}...
          </Text>
        </View>
      </>
    );
  }

  // Show error if token is invalid
  if (tokenError) {
    return (
      <>
        <FocusAwareStatusBar />
        <TokenVerificationError message={tokenError} onRetry={handleRetry} />
      </>
    );
  }

  return (
    <>
      <FocusAwareStatusBar />
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 16,
        }}
      >
        <View className="flex-1 justify-center p-4">
          <ResetPasswordHeader />
          <ResetPasswordForm
            control={control}
            onSubmit={handleSubmit(onSubmit)}
            isLoading={isLoading}
          />
        </View>
      </KeyboardAwareScrollView>
    </>
  );
}
