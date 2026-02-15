import * as React from 'react';
import { ScrollView } from 'react-native';

import { AdvancedUIComponents } from '@/components/demo/advanced-ui-components';
import { FocusAwareStatusBar, SafeAreaView } from '@/components/ui';

export default function Advanced() {
  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        nestedScrollEnabled={false}
        keyboardShouldPersistTaps="handled"
      >
        <SafeAreaView className="flex-1">
          <AdvancedUIComponents />
        </SafeAreaView>
      </ScrollView>
    </>
  );
}
