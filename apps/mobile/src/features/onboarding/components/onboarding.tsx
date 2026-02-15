import LottieView from 'lottie-react-native';
import React, { useRef, useState } from 'react';
import { Dimensions, View, type ViewToken } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { Button, Text } from '@/components/ui';
import ScrollingPaginationDots from '@/components/ui/core/pagination-dots';
import { translate } from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export type OnboardingItem = {
  id: string;
  title: string;
  description: string;
  lottieAnim: any; // Lottie animation source
};

export type OnboardingProps = {
  data: OnboardingItem[];
  onComplete: () => void;
  testID?: string;
};

/**
 * Reusable Onboarding component with horizontal swipeable screens,
 * Lottie animations, and progress dots
 */
export function Onboarding({ data, onComplete, testID }: OnboardingProps) {
  const theme = useThemeConfig();
  const scrollX = useSharedValue(0);
  const flatListRef = useRef<Animated.FlatList<OnboardingItem>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  const onViewableItemsChanged = ({
    viewableItems,
  }: {
    viewableItems: ViewToken[];
  }) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index || 0;
      setCurrentIndex(index);
    }
  };

  const handleNext = () => {
    if (currentIndex < data.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const renderItem = ({ item }: { item: OnboardingItem }) => (
    <View
      style={{ width: SCREEN_WIDTH }}
      className="flex-1 items-center justify-center px-8"
    >
      {/* Lottie Animation */}
      <View className="h-80 w-full items-center justify-center">
        <LottieView
          source={item.lottieAnim}
          autoPlay
          loop
          style={{
            width: 250,
            height: 250,
          }}
          testID={`${testID}-lottie-${item.id}`}
        />
      </View>

      {/* Title */}
      <Text
        className="my-4 text-center text-4xl font-bold"
        testID={`${testID}-title-${item.id}`}
      >
        {item.title}
      </Text>

      {/* Description */}
      <Text
        className="text-center text-lg leading-6"
        style={{ color: theme.colors.mutedForeground }}
        testID={`${testID}-description-${item.id}`}
      >
        {item.description}
      </Text>
    </View>
  );

  const isLastSlide = currentIndex === data.length - 1;

  return (
    <View className="flex-1" testID={testID}>
      {/* Main Content */}
      <View className="flex-1">
        <Animated.FlatList
          ref={flatListRef}
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={{
            itemVisiblePercentThreshold: 50,
          }}
          scrollEventThrottle={16}
          testID={`${testID}-flatlist`}
        />
      </View>

      {/* Progress Dots */}
      <View className="items-center py-6">
        <ScrollingPaginationDots
          count={data.length}
          scrollX={scrollX}
          slideWidth={SCREEN_WIDTH}
          dotColor={theme.colors.primary}
          inactiveDotColor={theme.colors.mutedForeground}
          dotSize={10}
          spacing={12}
          inactiveDotOpacity={0.3}
          maxVisibleDots={5}
        />
      </View>

      {/* Action Buttons */}
      <View className="flex-row items-center justify-between px-8 pb-8">
        <Button
          variant="ghost"
          label={translate('onboarding.skip')}
          onPress={handleSkip}
          testID={`${testID}-skip-button`}
          className="flex-1"
        />

        <View className="w-4" />

        <Button
          label={
            isLastSlide
              ? translate('onboarding.get_started')
              : translate('onboarding.next')
          }
          onPress={handleNext}
          testID={`${testID}-${isLastSlide ? 'complete' : 'next'}-button`}
          className="flex-1"
        />
      </View>
    </View>
  );
}

export default Onboarding;
