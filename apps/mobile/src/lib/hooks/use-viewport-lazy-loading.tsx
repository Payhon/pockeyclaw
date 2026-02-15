import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  InteractionManager,
  type LayoutChangeEvent,
  View,
  type ViewProps,
} from 'react-native';

interface UseViewportLazyLoadingProps {
  threshold?: number;
  delay?: number;
}

export const useViewportLazyLoading = ({
  threshold = 0.1,
  delay = 200,
}: UseViewportLazyLoadingProps = {}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasBeenVisible, setHasBeenVisible] = useState(false);
  const ref = useRef<View>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interactionHandle = useRef<ReturnType<
    typeof InteractionManager.runAfterInteractions
  > | null>(null);

  const revealContent = useCallback(() => {
    const node = ref.current;
    if (!node) {
      setIsVisible(true);
      setHasBeenVisible(true);
      return;
    }

    if (typeof node.measureInWindow === 'function') {
      node.measureInWindow((_x, y, _width, height) => {
        const windowHeight = Dimensions.get('window').height;
        const thresholdPx = windowHeight * threshold;
        const isWithinViewport = y < windowHeight + thresholdPx;
        const isPartiallyVisible =
          y + height > -thresholdPx && y < windowHeight + thresholdPx;

        if (isWithinViewport || isPartiallyVisible) {
          setIsVisible(true);
          setHasBeenVisible(true);
        }
      });
    } else {
      setIsVisible(true);
      setHasBeenVisible(true);
    }
  }, [threshold]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      if (hasBeenVisible) return;
      // Defer work until after interactions to reduce jank
      interactionHandle.current = InteractionManager.runAfterInteractions(
        () => {
          if (delay && delay > 0) {
            timeoutRef.current = setTimeout(() => {
              if (!hasBeenVisible) {
                revealContent();
              }
            }, delay);
          } else {
            revealContent();
          }
        },
      );
    },
    [delay, hasBeenVisible, revealContent],
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (interactionHandle.current) {
        // No direct cancel API; set flag via hasBeenVisible guard handles it
        interactionHandle.current = null;
      }
    };
  }, []);

  return {
    ref,
    isVisible: isVisible || hasBeenVisible,
    hasBeenVisible,
    onLayout,
  };
};

interface LazyViewProps extends ViewProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  threshold?: number;
  delay?: number;
}

export const LazyView: React.FC<LazyViewProps> = ({
  children,
  fallback,
  threshold,
  delay,
  ...viewProps
}) => {
  const { ref, isVisible, onLayout } = useViewportLazyLoading({
    threshold,
    delay,
  });

  return (
    <View ref={ref} onLayout={onLayout} {...viewProps}>
      {isVisible ? children : fallback}
    </View>
  );
};
