import React, { memo } from 'react';
import { View } from 'react-native';

import ChipDemo from '../advanced-ui/chip/demo';
import TransitioningProgressCirclePage from '../advanced-ui/progress-bars/progress-circle-page';
import SwipeSliderPage from '../advanced-ui/sliders/swipe-slider-page';
import StepperDemo from '../advanced-ui/stepper/demo';
import AnimatedSwitchShowcase from '../advanced-ui/switch/demo';
import TimelineDemo from '../advanced-ui/timeline/demo';
import { List, Text } from '../ui';
import DropdownPickerPage from './dropdown-picker-demo';

// import { RenderPerformanceMonitor } from '../performance/render-performance-monitor';

// Regular imports (lazy loading doesn't work well with Metro bundler in React Native)

export const AdvancedUIComponents = memo(() => {
  const sections = [
    {
      id: 'progress-circle',
      render: () => <TransitioningProgressCirclePage />,
    },
    { id: 'swipe-slider', render: () => <SwipeSliderPage /> },
    { id: 'chip', render: () => <ChipDemo /> },
    { id: 'stepper', render: () => <StepperDemo /> },
    { id: 'dropdown-picker', render: () => <DropdownPickerPage /> },
    { id: 'animated-switch', render: () => <AnimatedSwitchShowcase /> },
    { id: 'timeline', render: () => <TimelineDemo /> },
  ];

  return (
    <>
      <Text className="mb-4 px-6 text-sm text-neutral-600">
        Advanced UI components (virtualized)
      </Text>
      <List
        data={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="relative mb-4 px-4">{item.render()}</View>
        )}
        removeClippedSubviews
      />
    </>
  );
});
