import { Link, Stack } from 'expo-router';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import { translate } from '@/lib';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: translate('common.oops') }} />
      <View className="flex-1 items-center justify-center p-5">
        <Text className="text-xl font-bold">
          {translate('common.not_found_title')}
        </Text>

        <Link href="/" className="mt-4 py-4">
          <Text className="text-sm text-blue-500">
            {translate('common.go_home')}
          </Text>
        </Link>
      </View>
    </>
  );
}
