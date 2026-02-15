import { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useThemeConfig } from '@/lib/use-theme-config';

const options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];

const DropdownPickerPage = () => {
  const theme = useThemeConfig();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const height = useSharedValue(0);
  const [dropdownWidth, setDropdownWidth] = useState(0);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: height.value,
    };
  });

  const onLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setDropdownWidth(width);
  };

  const toggleDropdown = () => {
    if (isOpen) {
      height.value = withTiming(0);
    } else {
      height.value = withTiming(options.length * 40);
    }
    setIsOpen(!isOpen);
  };

  const selectItem = (item: string) => {
    setSelectedItem(item);
    toggleDropdown();
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      justifyContent: 'center',
    },
    dropdownContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    dropdownHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 10,
      backgroundColor: theme.colors.muted,
      borderRadius: 8,
      width: '80%',
    },
    dropdownHeaderText: {
      color: theme.colors.foreground,
      fontWeight: '600',
      fontSize: 16,
    },
    animatedContainer: {
      overflow: 'hidden',
      width: '80%',
      borderRadius: 8,
      backgroundColor: theme.colors.muted,
    },
    dropdownItem: {
      padding: 10,
      color: theme.colors.foreground,
    },
    selectedItemContainer: {
      position: 'absolute',
      top: '42%',
      left: '10%',
      backgroundColor: theme.colors.primary,
      padding: 10,
      borderRadius: 8,
      alignSelf: 'flex-start',
    },
    selectedItemText: {
      color: theme.colors.primaryForeground,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.dropdownContainer}>
        <View onLayout={onLayout} style={styles.dropdownHeader}>
          <Text style={styles.dropdownHeaderText}>
            {selectedItem || 'Select an item'}
          </Text>
          <Text onPress={toggleDropdown}>{isOpen ? '▲' : '▼'}</Text>
        </View>
        <Animated.View style={[styles.animatedContainer, animatedStyle]}>
          {options.map((item) => (
            <Text
              key={item}
              onPress={() => selectItem(item)}
              style={styles.dropdownItem}
            >
              {item}
            </Text>
          ))}
        </Animated.View>
      </View>
      {selectedItem && (
        <View style={[styles.selectedItemContainer, { width: dropdownWidth }]}>
          <Text style={styles.selectedItemText}>{selectedItem}</Text>
        </View>
      )}
    </View>
  );
};

export default DropdownPickerPage;
