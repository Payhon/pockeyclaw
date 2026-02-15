/**
 * Uniwind-wrapped SafeAreaView
 *
 * SafeAreaView from react-native-safe-area-context is a third-party component
 * that doesn't natively support Uniwind's className processing.
 *
 * This wrapper enables className support using withUniwind.
 *
 * Usage:
 * ```tsx
 * import { SafeAreaView } from '@/components/ui/safe-area';
 *
 * <SafeAreaView className="flex-1 bg-background">
 *   {children}
 * </SafeAreaView>
 * ```
 */
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

export const SafeAreaView = withUniwind(RNSafeAreaView);

// Re-export other useful components from the same package
export {
  SafeAreaProvider,
  useSafeAreaFrame,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
