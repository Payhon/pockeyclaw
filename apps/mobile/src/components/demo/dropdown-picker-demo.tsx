import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import {
  type ListRenderItem,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { SafeAreaView } from '@/components/ui';
import { useThemeConfig } from '@/lib/use-theme-config';

import type { DropdownPickerItem } from '../ui';
import DropdownPicker from '../ui/core/overlays/dropdown';

interface MyCustomItem extends DropdownPickerItem {
  description?: string;
}

const carMakesData: MyCustomItem[] = [
  {
    id: '1',
    label: 'Toyota',
    value: 'toyota',
    description: 'Reliable Japanese brand',
  },
  {
    id: '2',
    label: 'Honda',
    value: 'honda',
    description: 'Known for efficiency',
  },
  { id: '3', label: 'Ford', value: 'ford', description: 'American classic' },
  { id: '4', label: 'BMW', value: 'bmw', description: 'German luxury' },
  {
    id: '5',
    label: 'Tesla',
    value: 'tesla',
    description: 'Electric innovation',
  },
];

const carModelsData: MyCustomItem[] = [
  {
    id: 'm1',
    label: 'Corolla',
    value: 'corolla',
    description: 'Toyota - Compact sedan',
  },
  {
    id: 'm2',
    label: 'Civic',
    value: 'civic',
    description: 'Honda - Popular compact',
  },
  {
    id: 'm3',
    label: 'F-150',
    value: 'f150',
    description: 'Ford - Best-selling truck',
  },
  {
    id: 'm4',
    label: 'Model 3',
    value: 'model3',
    description: 'Tesla - Electric sedan',
  },
  {
    id: 'm5',
    label: '3 Series',
    value: '3series',
    description: 'BMW - Sport sedan',
  },
  {
    id: 'm6',
    label: 'Accord',
    value: 'accord',
    description: 'Honda - Mid-size sedan',
  },
  {
    id: 'm7',
    label: 'Camry',
    value: 'camry',
    description: 'Toyota - Family sedan',
  },
];

export default function DropdownPickerPage() {
  const theme = useThemeConfig();
  const colors = theme.colors;
  const { width: windowWidth } = useWindowDimensions();

  const [selectedMake, setSelectedMake] = useState<MyCustomItem | null>(null);
  const [isMakePickerOpen, setIsMakePickerOpen] = useState(false);

  const [selectedModel, setSelectedModel] = useState<MyCustomItem | null>(null);
  const [isModelPickerOpen, setIsModelPickerOpen] = useState(false);

  const handleMakeSelect = (item: MyCustomItem) => {
    setSelectedMake(item);
    setIsMakePickerOpen(false);
    setSelectedModel(null); // Reset model if make changes
  };

  const handleModelSelect = (item: MyCustomItem) => {
    setSelectedModel(item);
    setIsModelPickerOpen(false);
  };

  // Toggling functions to ensure only one picker is open at a time
  const toggleMakePicker = (open: boolean) => {
    setIsMakePickerOpen(open);
    if (open && isModelPickerOpen) {
      setIsModelPickerOpen(false);
    }
  };

  const toggleModelPicker = (open: boolean) => {
    setIsModelPickerOpen(open);
    if (open && isMakePickerOpen) {
      setIsMakePickerOpen(false);
    }
  };

  // width calculation
  const pickerWidth = useMemo(() => {
    const totalPadding = styles.container.paddingHorizontal * 2;
    const gapBetweenPickers = styles.pickersRow.gap | 10;
    return (windowWidth - totalPadding - gapBetweenPickers) / 2;
  }, [windowWidth]);

  const renderCustomDropdownItem: ListRenderItem<MyCustomItem> = ({ item }) => (
    <TouchableOpacity
      style={[styles.customItem, { backgroundColor: colors.background }]}
      onPress={() => {
        // Determine which picker this item belongs to or pass a specific handler
        if (carMakesData.find((d) => d.id === item.id)) {
          handleMakeSelect(item);
        } else {
          handleModelSelect(item);
        }
      }}
    >
      {item.iconName && (
        <Ionicons name={item.iconName} size={20} color={colors.primary} />
      )}
      <View style={{ marginLeft: item.iconName ? 10 : 0, flex: 1 }}>
        <Text style={[styles.customItemLabel, { color: colors.text }]}>
          {item.label}
        </Text>
        {item.description && (
          <Text
            style={[styles.customItemDesc, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {item.description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>
          Select Vehicle
        </Text>

        <View style={styles.pickersRow}>
          <DropdownPicker<MyCustomItem>
            data={carMakesData}
            isOpen={isMakePickerOpen}
            setIsOpen={toggleMakePicker}
            onItemSelected={handleMakeSelect}
            selectedValue={selectedMake}
            placeholder="Select Make"
            renderItem={renderCustomDropdownItem}
            triggerIcon={
              <Ionicons
                name="chevron-down-outline"
                size={22}
                color={colors.text}
              />
            }
            dropdownBackgroundColor={colors.background}
            dropdownItemTextStyle={{ color: colors.text }}
            triggerTextStyle={{ color: colors.text }}
            containerStyle={{
              width: pickerWidth,
            }}
            itemHeight={Platform.OS === 'ios' ? 55 : 60}
            reduceMotion="never"
          />
          <DropdownPicker<MyCustomItem>
            data={carModelsData.filter((model) =>
              selectedMake
                ? model.description?.startsWith(selectedMake.label)
                : true,
            )} // Example: Filter models by make
            isOpen={isModelPickerOpen}
            setIsOpen={toggleModelPicker}
            onItemSelected={handleModelSelect}
            selectedValue={selectedModel}
            placeholder="Select Model"
            renderItem={renderCustomDropdownItem}
            triggerIcon={
              <Ionicons
                name="chevron-down-outline"
                size={22}
                color={colors.text}
              />
            }
            dropdownBackgroundColor={colors.background}
            dropdownItemTextStyle={{ color: colors.text }}
            triggerTextStyle={{ color: colors.text }}
            triggerContainerStyle={{
              borderColor: colors.primary,
              backgroundColor: colors.background,
            }}
            reduceMotion="never"
            dropdownSeparatorColor={colors.text}
            containerStyle={{
              width: pickerWidth,
            }}
            itemHeight={Platform.OS === 'ios' ? 55 : 60} // Adjust if custom items are talle
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
  },
  pickersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 30,
    gap: 10,
  },
  customItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  customItemLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  customItemDesc: {
    fontSize: 13,
    marginTop: 2,
  },
});
