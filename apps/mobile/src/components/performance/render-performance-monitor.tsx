import type React from 'react';
import { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';

interface RenderPerformanceMonitorProps {
  componentName: string;
  enabled?: boolean;
}

export const RenderPerformanceMonitor: React.FC<
  RenderPerformanceMonitorProps
> = ({ componentName, enabled = __DEV__ }) => {
  const renderCount = useRef(0);
  const startTime = useRef(Date.now());

  useEffect(() => {
    renderCount.current += 1;

    if (enabled) {
      const renderTime = Date.now() - startTime.current;
      console.log(
        `[Performance] ${componentName} rendered ${renderCount.current} times, took ${renderTime}ms`,
      );
    }
  });

  if (!enabled) return null;

  return (
    <View className="absolute right-0 top-0 rounded-bl-md bg-black/50 px-2 py-1">
      <Text className="text-xs text-white">
        {componentName}: {renderCount.current}
      </Text>
    </View>
  );
};
