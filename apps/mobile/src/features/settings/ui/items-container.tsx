import type React from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import type { TxKeyPath } from '@/lib';

type Props = {
  children: React.ReactNode;
  title?: TxKeyPath;
};

export const ItemsContainer = ({ children, title }: Props) => {
  return (
    <>
      {title && <Text className="pb-2 pt-4 text-lg" tx={title} />}
      {
        <View className="rounded-md border border-neutral-200 dark:border-neutral-700 dark:bg-neutral-900">
          {children}
        </View>
      }
    </>
  );
};
