import React from 'react';

import {
  Stepper,
  StepperButton,
  StepperContent,
  StepperValue,
} from '@/components/advanced-ui/stepper';
import { Inputs } from '@/components/demo/inputs-demo';
import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';

export default function InputsStepperScreen() {
  const [qty, setQty] = React.useState(1);
  const [temp, setTemp] = React.useState(20);

  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-8 py-6">
            <View className="gap-3">
              <Text className="text-lg font-semibold">Inputs</Text>
              <Inputs />
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Stepper - Quantity</Text>
              <Stepper
                value={qty}
                onChange={setQty}
                min={1}
                max={99}
                step={1}
                variant="dark"
              >
                <StepperContent>
                  <StepperButton type="decrement" />
                  <StepperValue />
                  <StepperButton type="increment" />
                </StepperContent>
              </Stepper>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">
                Stepper - Temperature
              </Text>
              <Stepper
                value={temp}
                onChange={setTemp}
                min={10}
                max={35}
                step={1}
                variant="dark"
              >
                <StepperContent>
                  <StepperButton type="decrement" />
                  <View className="flex-row items-end">
                    <StepperValue />
                    <Text className="ml-1 opacity-70">°C</Text>
                  </View>
                  <StepperButton type="increment" />
                </StepperContent>
              </Stepper>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
