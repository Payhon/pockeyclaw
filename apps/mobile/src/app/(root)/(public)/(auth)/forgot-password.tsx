import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import * as z from 'zod';

import {
  Button,
  ControlledInput,
  FocusAwareStatusBar,
  handleError,
  Text,
  View,
} from '@/components/ui';
import { useToast } from '@/components/ui/utils';
import { useAuth } from '@/features/authentication/services';
import { translate } from '@/lib';

const forgotPasswordSchema = z.object({
  email: z
    .string({
      required_error: translate('auth.validation.email_required'),
    })
    .email(translate('auth.validation.email_invalid')),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

const ForgotPasswordHeader = () => (
  <View className="mb-8 items-center justify-center">
    <Text
      testID="forgot-password-title"
      className="pb-6 text-center text-4xl font-bold"
    >
      {translate('auth.forgot_password.title')}
    </Text>
    <Text className="mb-6 max-w-xs text-center text-neutral-500">
      {translate('auth.forgot_password.subtitle')}
    </Text>
  </View>
);

const ForgotPasswordForm = ({
  control,
  onSubmit,
  isLoading,
}: {
  control: Control<ForgotPasswordFormData>;
  onSubmit: () => void;
  isLoading: boolean;
}) => (
  <>
    <ControlledInput
      testID="email-input"
      control={control}
      name="email"
      label={translate('auth.forgot_password.email')}
      placeholder={translate('auth.forgot_password.email_placeholder')}
      keyboardType="email-address"
      autoCapitalize="none"
    />

    <Button
      testID="send-reset-link-button"
      label={translate('auth.forgot_password.send_reset_link')}
      onPress={onSubmit}
      loading={isLoading}
      disabled={isLoading}
    />
  </>
);

const ForgotPasswordFooter = () => (
  <View className="mt-6 items-center">
    <Link href="/login" asChild>
      <Button
        testID="back-to-login"
        variant="ghost"
        label={translate('auth.forgot_password.back_to_login')}
      />
    </Link>
  </View>
);

export default function ForgotPassword() {
  const { requestPasswordReset } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const toast = useToast();

  const { handleSubmit, control } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    try {
      const result = await requestPasswordReset(data.email);
      if (result.success) {
        setIsSubmitted(true);
        toast.success(translate('auth.forgot_password.link_sent_success'), {
          duration: 6000,
        });
      } else {
        handleError(result.error, {
          feature: 'auth.forgot_password',
          fallbackMessage: translate('auth.forgot_password.reset_failed'),
        });
      }
    } catch (error) {
      handleError(error, {
        feature: 'auth.forgot_password',
        fallbackMessage: translate('auth.forgot_password.network_error'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <>
        <FocusAwareStatusBar />
        <View className="flex-1 justify-center p-4">
          <View className="items-center justify-center">
            <Text
              testID="success-title"
              className="pb-6 text-center text-4xl font-bold"
            >
              {translate('auth.forgot_password.check_email_title')}
            </Text>
            <Text className="mb-6 max-w-xs text-center text-neutral-500">
              {translate('auth.forgot_password.email_sent_message')}
            </Text>
            <Text className="mb-8 max-w-xs text-center text-neutral-500">
              {translate('auth.forgot_password.email_instructions')}
            </Text>

            <View className="w-full gap-y-4">
              <Button
                testID="try-again-button"
                variant="outline"
                label={translate('auth.forgot_password.try_again')}
                onPress={() => setIsSubmitted(false)}
              />
              <Link href="/login" asChild>
                <Button
                  testID="back-to-login-success"
                  variant="ghost"
                  label={translate('auth.forgot_password.back_to_login')}
                />
              </Link>
            </View>
          </View>
        </View>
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
          <ForgotPasswordHeader />
          <ForgotPasswordForm
            control={control}
            onSubmit={handleSubmit(onSubmit)}
            isLoading={isLoading}
          />
          <ForgotPasswordFooter />
        </View>
      </KeyboardAwareScrollView>
    </>
  );
}
