import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import React from 'react';
import { type ListRenderItemInfo, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeConfig } from '@/lib/use-theme-config';

import { Text } from './core/text';

export type PickerOption = { label: string; value: string };

export type PickerProps = {
  options: PickerOption[];
  value: string;
  onValueChange: (v: string) => void;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  modalTitle?: string;
};

export function Picker({
  options,
  value,
  onValueChange,
  placeholder = 'Select…',
  searchable = true,
  searchPlaceholder = 'Search…',
  modalTitle = 'Select an option',
}: PickerProps) {
  const theme = useThemeConfig();
  const insets = useSafeAreaInsets();

  const sheetRef = React.useRef<BottomSheetModal>(null);
  const inputRef = React.useRef<any>(null);

  const [query, setQuery] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false); // guard against accidental re-renders

  const open = React.useCallback(() => {
    if (isOpen) return;
    setIsOpen(true);
    sheetRef.current?.present();
  }, [isOpen]);

  const close = React.useCallback(() => {
    if (!isOpen) return;
    // clear query after closing to avoid remount-flicker on some keyboards
    sheetRef.current?.dismiss();
  }, [isOpen]);

  const label = React.useMemo(
    () => options.find((o) => o.value === value)?.label ?? placeholder,
    [options, value, placeholder],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  // Snap points: short by default, tall when pulled up / typing
  const snapPoints = React.useMemo(() => ['35%', '80%'], []);

  const renderBackdrop = React.useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
        opacity={0.25}
      />
    ),
    [],
  );

  // Focus search when the sheet is opened (after animation)
  const handleSheetChange = React.useCallback(
    (index: number) => {
      if (index === -1) {
        // closed
        setIsOpen(false);
        setQuery('');
        return;
      }
      if (index >= 0 && searchable) {
        requestAnimationFrame(() => {
          inputRef.current?.focus?.();
        });
      }
    },
    [searchable],
  );

  // Commit selection immediately; dismiss next frame (prevents press-cancel during layout)
  const handleSelect = React.useCallback(
    (val: string) => {
      onValueChange(val);
      requestAnimationFrame(close);
    },
    [close, onValueChange],
  );

  const renderItem = React.useCallback(
    ({ item }: ListRenderItemInfo<PickerOption>) => {
      const selected = item.value === value;
      return (
        <Pressable
          accessibilityRole="button"
          onPressIn={() => handleSelect(item.value)}
          hitSlop={8}
          pressRetentionOffset={{ top: 20, left: 20, bottom: 20, right: 20 }}
          style={{
            paddingVertical: 12,
            paddingHorizontal: 8,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
            backgroundColor: selected ? theme.colors.secondary : 'transparent',
            borderRadius: 8,
          }}
        >
          <Text style={{ fontWeight: selected ? '600' : '400' }}>
            {item.label}
          </Text>
        </Pressable>
      );
    },
    [handleSelect, theme.colors.border, theme.colors.secondary, value],
  );

  return (
    <>
      {/* Trigger */}
      <Pressable
        accessibilityRole="button"
        onPress={open}
        style={{
          borderWidth: 1,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.card,
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 12,
        }}
      >
        <Text
          style={{
            color:
              label === placeholder
                ? theme.colors.mutedForeground
                : theme.colors.foreground,
          }}
        >
          {label}
        </Text>
      </Pressable>

      {/* Bottom Sheet Picker (uncontrolled via present/dismiss) */}
      <BottomSheetModal
        ref={sheetRef}
        index={0}
        snapPoints={snapPoints}
        enablePanDownToClose
        // Keyboard handling that "just works"
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustPan"
        bottomInset={insets.bottom}
        backdropComponent={renderBackdrop}
        onChange={handleSheetChange}
        // THEMING: make it match your design
        backgroundStyle={{ backgroundColor: theme.colors.card }}
        handleStyle={{ backgroundColor: theme.colors.card }}
        handleIndicatorStyle={{ backgroundColor: theme.colors.mutedForeground }}
        // Stability: don't auto size while typing/filtering
        enableDynamicSizing={false}
      >
        <BottomSheetFlatList
          data={filtered}
          keyExtractor={(item) => item.value}
          renderItem={renderItem}
          keyboardShouldPersistTaps="always"
          ListHeaderComponent={
            <View
              style={{
                padding: 12,
                backgroundColor: theme.colors.card,
              }}
            >
              {modalTitle ? (
                <Text
                  className="text-lg font-semibold"
                  style={{ marginBottom: 8 }}
                >
                  {modalTitle}
                </Text>
              ) : null}

              {searchable ? (
                <BottomSheetTextInput
                  ref={inputRef}
                  value={query}
                  onChangeText={setQuery}
                  placeholder={searchPlaceholder}
                  placeholderTextColor={theme.colors.mutedForeground}
                  returnKeyType="search"
                  clearButtonMode="while-editing"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.background,
                    color: theme.colors.foreground,
                    paddingHorizontal: 10,
                    paddingVertical: 8,
                    borderRadius: 10,
                  }}
                />
              ) : null}
            </View>
          }
          stickyHeaderIndices={searchable ? [0] : []}
          contentContainerStyle={{
            paddingHorizontal: 12,
            paddingBottom: insets.bottom,
            backgroundColor: theme.colors.card, // keep list background themed
          }}
          scrollIndicatorInsets={{ bottom: insets.bottom }}
          removeClippedSubviews={false}
        />
      </BottomSheetModal>
    </>
  );
}

export default Picker;
