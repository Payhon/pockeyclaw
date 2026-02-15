import { Ionicons } from '@expo/vector-icons';
import { Platform, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useResponsiveSize } from '@/lib/hooks';
import { useThemeConfig } from '@/lib/use-theme-config';

import { Pressable } from '../pressable';
import { Text } from '../text';

type AnimatedHeaderProps = {
  onBack: () => void;
  title: string;
  scrollY?: SharedValue<number>;
  rightElement?: React.ReactNode;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  showBorder?: boolean;
  showBackButton?: boolean;
};

export function AnimatedHeader({
  onBack,
  title,
  scrollY,
  rightElement,
  leftIcon = 'chevron-back',
  showBorder = true,
  showBackButton = true,
}: AnimatedHeaderProps) {
  const theme = useThemeConfig();
  const isDarkMode = theme.dark;
  const { isTablet } = useResponsiveSize();
  const insets = useSafeAreaInsets();

  const headerAnimatedStyle = useAnimatedStyle(() => {
    if (!scrollY) return {};
    return {
      opacity: interpolate(scrollY.value, [0, 50], [1, 0], Extrapolation.CLAMP),
    };
  });

  const borderStyles = showBorder
    ? `border-b ${isDarkMode ? 'border-neutral-700/30' : 'border-neutral-200/50'}`
    : '';

  return (
    <Animated.View
      style={[
        { paddingTop: insets.top + (Platform.OS === 'android' ? 10 : 0) },
        scrollY ? headerAnimatedStyle : {},
      ]}
      className={`${scrollY ? 'absolute inset-x-0 top-0 z-10' : ''} flex-row items-center justify-between px-4 pb-2 ${borderStyles} ${isDarkMode ? 'bg-neutral-800/80' : 'bg-neutral-100/80'}`}
    >
      {showBackButton ? (
        <Pressable
          onPress={onBack}
          hitSlop={8}
          className={`items-center justify-center rounded-full ${isTablet ? 'size-12' : 'size-10'}`}
        >
          <Ionicons
            name={leftIcon}
            size={isTablet ? 30 : 24}
            color={isDarkMode ? '#FFFFFF' : '#000000'}
          />
        </Pressable>
      ) : (
        <View className={`${isTablet ? 'w-12' : 'w-10'}`} />
      )}
      <Text
        className={`font-semibold ${isTablet ? 'text-2xl' : 'text-xl'} ${isDarkMode ? 'text-white' : 'text-neutral-900'}`}
      >
        {title}
      </Text>
      {rightElement ? (
        rightElement
      ) : (
        <View className={`${isTablet ? 'w-12' : 'w-10'}`} />
      )}
    </Animated.View>
  );
}
