import React from 'react';
import { Modal, Pressable, View } from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

import { Text } from './core/text';

export type BottomSheetProps = {
  isVisible: boolean;
  onClose: () => void;
  title?: string;
  snapPoints?: number[]; // ignored in this simple impl
  children: React.ReactNode;
};

export function BottomSheet({
  isVisible,
  onClose,
  title,
  children,
}: BottomSheetProps) {
  const theme = useThemeConfig();
  return (
    <Modal
      transparent
      visible={isVisible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.25)' }}
        onPress={onClose}
      />
      <View
        style={{
          backgroundColor: theme.colors.card,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: 16,
          maxHeight: '80%',
        }}
      >
        {title ? (
          <Text className="mb-3 text-lg font-semibold">{title}</Text>
        ) : null}
        <View style={{ flex: 1 }}>{children}</View>
      </View>
    </Modal>
  );
}

export function useBottomSheet() {
  const [isVisible, setIsVisible] = React.useState(false);
  return {
    isVisible,
    open: () => setIsVisible(true),
    close: () => setIsVisible(false),
  };
}

export default BottomSheet;
