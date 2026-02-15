import type * as React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { SafeAreaView } from '@/components/ui';

import { useThemeConfig } from '../../../lib/use-theme-config';
import { ChipGroup } from './chip';

const ChipDemo: React.FunctionComponent = (_$_): React.ReactNode => {
  const { colors } = useThemeConfig();
  const [index, setIndex] = useState<number>(0);
  const [displayedLabel, setDisplayedLabel] = useState<string>('Primary');
  const [displayedCount, setDisplayedCount] = useState<number>(42);

  const fadeAnim = useSharedValue<number>(1);
  const chipData = useMemo(
    () => [
      {
        label: 'Primary',
        icon: 'person',
        activeIcon: 'person.fill',
        activeColor: colors.primary,
      },
      {
        label: 'Notification',
        icon: 'cart',
        activeIcon: 'cart.fill',
        activeColor: colors.destructive,
      },
      {
        label: 'Messages',
        icon: 'bubble.left',
        activeIcon: 'bubble.left.fill',
        activeColor: colors.warning,
      },
      {
        label: 'Promotions',
        icon: 'megaphone',
        activeIcon: 'megaphone.fill',
        activeColor: colors.success,
      },
    ],
    [colors],
  );

  const updateDisplayedContent = useCallback(
    (newIndex: number) => {
      setDisplayedLabel(chipData[newIndex].label);
      setDisplayedCount(Math.floor(Math.random() * 100) + 1);
    },
    [chipData],
  );

  const handleChipChange = (newIndex: number) => {
    // 1) update index immediately so only one re-render
    setIndex(newIndex);

    // 2) fire off a single sequence on the UI thread
    fadeAnim.value = withSequence(
      withTiming(0, { duration: 80 }),
      withTiming(1, { duration: 80 }),
    );

    // 3) after the whole sequence, update your label/count in one go
    fadeAnim.value = withTiming(1, { duration: 160 }, (finished) => {
      if (finished) runOnJS(updateDisplayedContent)(newIndex);
    });
  };

  const animatedStyle = useAnimatedStyle<ViewStyle>(() => {
    return {
      opacity: fadeAnim.value,
      transform: [
        {
          translateY: interpolate(fadeAnim.value, [0, 1], [4, 0]),
        },
      ],
    };
  });

  useEffect(() => {
    updateDisplayedContent(0);
  }, [updateDisplayedContent]);

  const styles = StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    header: {
      alignItems: 'center',
      marginBottom: 48,
    },
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: colors.foreground,
      letterSpacing: -0.5,
      marginBottom: 6,
    },
    subtitle: {
      fontSize: 15,
      color: colors.mutedForeground,
      fontWeight: '400',
    },
    chipContainer: {
      width: '100%',
      alignItems: 'center',
      marginBottom: 32,
    },
    chipGroupContainer: {
      paddingHorizontal: 4,
    },
    selectedInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    selectedText: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.foreground,
    },
    dot: {
      width: 3,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: colors.muted,
      marginHorizontal: 8,
    },
    selectedCount: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontWeight: '400',
    },
  });

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Filter</Text>
            <Text style={styles.subtitle}>Choose your view</Text>
          </View>

          <View style={styles.chipContainer}>
            <ChipGroup
              chips={chipData as any}
              selectedIndex={index}
              onChange={handleChipChange}
              containerStyle={styles.chipGroupContainer}
            />
          </View>

          <Animated.View style={[styles.selectedInfo, animatedStyle]}>
            <Text style={styles.selectedText}>{displayedLabel}</Text>
            <View style={styles.dot} />
            <Text style={styles.selectedCount}>{displayedCount} items</Text>
          </Animated.View>
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default ChipDemo;
