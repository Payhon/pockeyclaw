import TransitioningProgressCirclePage from '@/components/advanced-ui/progress-bars/progress-circle-page';
import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';

// const LoadingComponent = () => (
//   <View className="flex-1 items-center justify-center py-8">
//     <ActivityIndicator size="small" />
//     <Text className="mt-2 text-sm text-neutral-500">Loading component...</Text>
//   </View>
// );

export default function ProgressComponents() {
  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SafeAreaView className="flex-1">
          <View className="px-4 py-6">
            <Text className="mb-4 text-sm text-neutral-600">
              Progress indicators and loading components
            </Text>

            {/* Direct import avoids Metro async-require */}
            <TransitioningProgressCirclePage />
          </View>
        </SafeAreaView>
      </ScrollView>
    </>
  );
}
