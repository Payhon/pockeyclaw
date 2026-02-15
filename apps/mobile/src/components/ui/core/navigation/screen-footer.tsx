import type { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/core/button';

type FooterButton = {
  text: string;
  onPress: () => void;
  variant?: 'default' | 'secondary' | 'outline' | 'destructive' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
};

type ScreenFooterProps = {
  buttons: FooterButton[];
  backgroundColor?: string;
};

export const ScreenFooter = memo(function ScreenFooter({
  buttons,
  backgroundColor,
}: ScreenFooterProps) {
  const insets = useSafeAreaInsets();

  if (buttons.length === 0) return null;

  return (
    <View
      className={`absolute inset-x-0 bottom-0 z-50 gap-3 px-4 pt-3 ${backgroundColor || 'bg-neutral-50/95 dark:bg-neutral-900/95'}`}
      style={{
        paddingBottom: insets.bottom + 12,
        elevation: 50, // Android shadow/elevation
        shadowColor: '#000', // iOS shadow
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      }}
    >
      {buttons.length === 1 ? (
        <Button
          label={buttons[0].text}
          onPress={buttons[0].onPress}
          variant={buttons[0].variant || 'default'}
          loading={buttons[0].loading}
          disabled={buttons[0].disabled}
        />
      ) : (
        <View className="flex-row gap-3">
          {buttons.map((button, index) => (
            <Button
              key={index}
              label={button.text}
              onPress={button.onPress}
              variant={button.variant || (index === 0 ? 'outline' : 'default')}
              loading={button.loading}
              disabled={button.disabled}
              className="flex-1"
            />
          ))}
        </View>
      )}
    </View>
  );
});
