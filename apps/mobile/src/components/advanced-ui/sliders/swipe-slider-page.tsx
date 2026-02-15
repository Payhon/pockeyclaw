import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from '@/components/ui';
import { useThemeConfig } from '@/lib/use-theme-config';

import SwipeSlider from './swipe-slider';

export default function SwipeSliderPage() {
  const theme = useThemeConfig();
  const { colors } = theme;
  const { width: screenWidth } = Dimensions.get('window');

  const handlePaymentComplete = () => {
    Alert.alert('Payment Slider', 'Payment swipe complete! Navigating...');
    // Example navigation after a delay
    setTimeout(() => {
      // router.replace('/some-payment-success-route');
      console.log('Navigating after payment...');
    }, 1000);
  };

  const handleActionConfirm = () => {
    Alert.alert('Action Slider', 'Action confirmed!');
  };

  const handleUnlockComplete = () => {
    Alert.alert('Unlock Slider', 'Device Unlocked!');
  };

  const handleMinimalTaskComplete = () => {
    Alert.alert('Minimal Slider', 'Task marked as done.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.screenContainer}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Swipe Slider Examples
        </Text>
        {/* Example 1: Payment Slider */}
        <View style={styles.sliderSection}>
          <Text style={[styles.sliderLabel, { color: colors.mutedForeground }]}>
            1. Payment Confirmation
          </Text>
          <SwipeSlider
            onSwipeComplete={handlePaymentComplete}
            initialTrackColor={colors.border} // A light grey for initial state
            completeTrackColor={colors.success} // Green for success
            sliderBackgroundColor={colors.primaryForeground} // White handle
            textColor={colors.foreground} // Dark text on light handle, or white text on dark track
            initialText="Slide to Pay $50.00"
            completeText="Processing..."
            endIcon={
              <MaterialIcons name="payment" size={24} color={colors.success} />
            }
            startIcon={
              <MaterialIcons
                name="double-arrow"
                size={24}
                color={colors.success}
              />
            }
            borderRadius={25} // More rounded
            sliderTrackWidth={screenWidth * 0.9}
            sliderSize={60}
            sliderTrackHeight={70}
            enableHaptics
            reduceMotion="never"
          />
        </View>

        {/* Example 2: General Action Confirmation */}
        <View style={styles.sliderSection}>
          <Text style={[styles.sliderLabel, { color: colors.mutedForeground }]}>
            2. Confirm Action
          </Text>
          <SwipeSlider
            onSwipeComplete={handleActionConfirm}
            initialTrackColor={colors.muted}
            completeTrackColor={colors.primary}
            sliderBackgroundColor={colors.primaryForeground}
            textColor={colors.mutedForeground} // Text color that contrasts with PrimaryNormal
            initialText="Slide to Confirm"
            completeText="Confirmed!"
            startIcon={
              <AntDesign name="double-right" size={24} color={colors.accent} />
            }
            endIcon={
              <AntDesign name="check-circle" size={24} color={colors.success} />
            }
            borderRadius={12}
            sliderSize={50}
            sliderTrackWidth={screenWidth * 0.85}
            sliderTrackHeight={60}
            reduceMotion="never"
          />
        </View>

        {/* Example 3: Unlock Slider */}
        <View style={styles.sliderSection}>
          <Text style={[styles.sliderLabel, { color: colors.mutedForeground }]}>
            3. Slide to Unlock
          </Text>
          <SwipeSlider
            onSwipeComplete={handleUnlockComplete}
            initialTrackColor={colors.border}
            completeTrackColor={colors.accent} // A vibrant accent color
            sliderBackgroundColor={colors.muted} // Dark handle
            textColor={colors.foreground} // White text for dark handle/accent track
            initialText="Slide to Unlock"
            completeText="Unlocked"
            endIcon={
              <AntDesign
                name="unlock"
                size={26}
                color={colors.primaryForeground}
              />
            }
            startIcon={
              <AntDesign
                name="lock"
                size={24}
                color={colors.primaryForeground}
              />
            }
            borderRadius={50} // Fully circular handle and track ends
            sliderSize={55}
            sliderTrackWidth={screenWidth * 0.75}
            sliderTrackHeight={65}
            reduceMotion="never"
          />
        </View>

        {/* Example 4: Minimalistic Task Completion */}
        <View style={styles.sliderSection}>
          <Text style={[styles.sliderLabel, { color: colors.mutedForeground }]}>
            4. Mark as Done (Minimal)
          </Text>
          <SwipeSlider
            onSwipeComplete={handleMinimalTaskComplete}
            initialTrackColor={colors.muted}
            completeTrackColor={colors.border}
            sliderBackgroundColor={colors.primaryForeground}
            textColor={colors.foreground}
            initialText="Slide if done"
            completeText="Done"
            startIcon={
              <AntDesign name="double-right" size={24} color={colors.accent} />
            }
            endIcon={
              <MaterialIcons
                name="done"
                size={20}
                color={colors.mutedForeground}
              />
            }
            borderRadius={8}
            sliderSize={40}
            sliderTrackWidth={screenWidth * 0.6}
            sliderTrackHeight={50}
            textStyle={{ fontSize: 14 }} // Custom text style
            reduceMotion="never"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  sliderSection: {
    marginBottom: 40,
    width: '100%',
    alignItems: 'center',
  },
  sliderLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
  },
});
