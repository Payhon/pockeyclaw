import { useEffect, useState } from 'react';
import { Dimensions, type ScaledSize } from 'react-native';

/**
 * Hook to determine if the device is a tablet based on screen width
 * @returns object with isTablet boolean
 */
export function useResponsiveSize() {
  const [windowSize, setWindowSize] = useState<ScaledSize>(
    Dimensions.get('window'),
  );

  useEffect(() => {
    const handleChange = ({ window }: { window: ScaledSize }) => {
      setWindowSize(window);
    };

    const subscription = Dimensions.addEventListener('change', handleChange);

    return () => {
      if (typeof subscription?.remove === 'function') {
        subscription.remove();
      }
      // Note: removeEventListener is deprecated but kept for compatibility
      // Legacy removeEventListener - kept for backward compatibility only
      // Note: This is deprecated but kept for older React Native versions
      if ((Dimensions as any).removeEventListener) {
        (Dimensions as any).removeEventListener('change', handleChange as any);
      }
    };
  }, []);

  // Consider devices with width >= 768 as tablets
  const isTablet = windowSize.width >= 768;

  return { isTablet };
}
