import React from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/core/toast';

/**
 * Demo component showing different toast types with Sonner Native
 * This component demonstrates the new toast functionality
 */
export const ToastDemo = () => {
  const toast = useToast();

  return (
    <View className="gap-4 p-4">
      <Button
        label="Success Toast"
        onPress={() => toast.success('Operation completed successfully!')}
        variant="default"
      />

      <Button
        label="Error Toast"
        onPress={() => toast.error('Something went wrong!')}
        variant="destructive"
      />

      <Button
        label="Warning Toast"
        onPress={() => toast.warning('Please check your input')}
        variant="secondary"
      />

      <Button
        label="Info Toast"
        onPress={() => toast.info('Here is some information')}
        variant="outline"
      />

      <Button
        label="Loading Toast"
        onPress={() => {
          const id = toast.loading('Processing...');
          setTimeout(() => {
            toast.dismiss(id);
            toast.success('Done!');
          }, 2000);
        }}
        variant="ghost"
      />

      <Button
        label="Promise Toast"
        onPress={() => {
          const mockPromise = new Promise((resolve, reject) => {
            setTimeout(() => {
              Math.random() > 0.5 ? resolve('Success!') : reject('Failed!');
            }, 2000);
          });

          toast.promise(mockPromise, {
            loading: 'Processing request...',
            success: 'Request completed!',
            error: 'Request failed!',
          });
        }}
        variant="secondary"
      />

      <Button
        label="Toast with Description"
        onPress={() =>
          toast.success('Success!', {
            description: 'This is a detailed description of what happened.',
          })
        }
        variant="default"
      />
    </View>
  );
};
