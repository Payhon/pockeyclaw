import Feather from '@expo/vector-icons/Feather';
import React, { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

import { SafeAreaView } from '@/components/ui';
import { useThemeConfig } from '@/lib/use-theme-config';

import TransitioningProgressCircle from './progress-circle';

const PROGRESS_STEP = 0.2; // Increment/decrement by 20%
const SIZE = 150;

export default function TransitioningProgressCirclePage() {
  const theme = useThemeConfig();
  const [progress, setProgress] = useState(0.2); // Initial progress

  const incrementProgress = () => {
    setProgress((prevProgress) => Math.min(1, prevProgress + PROGRESS_STEP));
  };

  const decrementProgress = () => {
    setProgress((prevProgress) => Math.max(0, prevProgress - PROGRESS_STEP));
  };

  const resetProgress = () => {
    setProgress(0);
  };

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    screenContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
      backgroundColor: theme.colors.background,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 30,
      color: theme.colors.foreground,
    },
    progressText: {
      fontSize: 24,
      fontWeight: '600',
      color: theme.colors.foreground,
    },
    controlsContainer: {
      marginTop: 40,
      alignItems: 'center',
    },
    spacer: {
      height: 15,
    },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <Text style={styles.title}>Transitioning Circle Progress</Text>

        <TransitioningProgressCircle
          progress={progress} // Value between 0 and 1
          progressColor={theme.colors.primary}
          trackColor={theme.colors.muted}
          size={150}
          strokeWidth={8}
          animationDuration={1000}
          reduceMotion="never"
          endIcon={
            <Feather
              name="check-circle"
              size={SIZE * 0.8}
              color={theme.colors.primary}
            />
          }
        >
          <Text
            style={styles.progressText}
          >{`${Math.round(progress * 100)}%`}</Text>
        </TransitioningProgressCircle>

        <View style={styles.controlsContainer}>
          <Button
            title="Increase (+20%)"
            onPress={incrementProgress}
            disabled={progress >= 1}
            color={theme.colors.primary}
          />
          <View style={styles.spacer} />
          <Button
            title="Decrease (-20%)"
            onPress={decrementProgress}
            disabled={progress <= 0}
            color={theme.colors.primary}
          />
          <View style={styles.spacer} />
          <Button
            title="Reset"
            onPress={resetProgress}
            color={theme.colors.primary}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
