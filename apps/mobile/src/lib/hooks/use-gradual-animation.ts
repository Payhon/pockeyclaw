import { useKeyboardHandler } from 'react-native-keyboard-controller';
import { useSharedValue } from 'react-native-reanimated';

const DEFAULT_OFFSET = 0;

/**
 * Hook for gradual keyboard animation using react-native-keyboard-controller
 * @param offset - The offset to add to the keyboard height (default: 42)
 * @returns An object with the animated height value
 */
export const useGradualAnimation = (offset: number = DEFAULT_OFFSET) => {
  const totalOffset = offset;

  const height = useSharedValue(totalOffset);

  useKeyboardHandler(
    {
      onMove: (e) => {
        'worklet';
        height.value =
          e.height > 0 ? Math.max(e.height + offset, totalOffset) : totalOffset;
      },
    },
    [offset],
  );

  return { height };
};
