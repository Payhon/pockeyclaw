import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  Button,
  FocusAwareStatusBar,
  SafeAreaView,
  Text,
  View,
} from '@/components/ui';
import { info } from '@/core/logging';
import { translate, useIsFirstTime } from '@/lib';

export default function Onboarding() {
  const router = useRouter();
  const params = useLocalSearchParams<{ returnTo?: string }>();
  const [, completeOnboarding] = useIsFirstTime();

  return (
    <View className="flex h-full items-center justify-center">
      <FocusAwareStatusBar />
      <View className="justify-end">
        <Text className="my-3 text-center text-5xl font-bold">
          {translate('onboarding.app_title')}
        </Text>
        <Text className="mb-2 text-center text-lg text-neutral-600">
          {translate('onboarding.app_subtitle')}
        </Text>

        <Text className="my-1 pt-6 text-left text-lg">
          {translate('onboarding.feature_production_ready')}
        </Text>
        <Text className="my-1 text-left text-lg">
          {translate('onboarding.feature_developer_experience')}
        </Text>
        <Text className="my-1 text-left text-lg">
          {translate('onboarding.feature_minimal_code')}
        </Text>
        <Text className="my-1 text-left text-lg">
          {translate('onboarding.feature_maintained_libraries')}
        </Text>
      </View>
      <SafeAreaView className="mt-6">
        <Button
          label={translate('onboarding.lets_get_started')}
          onPress={() => {
            info('Completing onboarding', { feature: 'onboarding.complete' });
            completeOnboarding();
            info('Navigating to login', { feature: 'onboarding.complete' });
            const returnTo = params.returnTo as string | undefined;
            if (returnTo) {
              router.replace(returnTo as any);
            } else {
              router.replace('/login');
            }
          }}
        />
      </SafeAreaView>
    </View>
  );
}
