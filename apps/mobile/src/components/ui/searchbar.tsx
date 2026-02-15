import React from 'react';
import { TextInput, View } from 'react-native';

import { Pressable } from './core/pressable';
import { Text } from './core/text';
import { Icon } from './extras/icon';

export type SearchbarProps = {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  onClear?: () => void;
  onSubmit?: (query: string) => void;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  showClearButton?: boolean;
  keepFocusOnChange?: boolean;
};

export function Searchbar({
  value,
  onChangeText,
  placeholder = 'Search',
  onClear,
  onSubmit,
  leftIcon,
  rightIcon,
  showClearButton = true,
  keepFocusOnChange = false,
}: SearchbarProps) {
  const inputRef = React.useRef<TextInput>(null);
  const handleSubmit = () => onSubmit?.(value);
  const handleClear = () => {
    if (onClear) onClear();
    else onChangeText('');
  };
  const handleChange = (t: string) => {
    onChangeText(t);
    if (keepFocusOnChange) {
      // Defer to next tick to avoid focus conflicts during re-render
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  return (
    <View className="h-14 flex-row items-center gap-2 rounded-2xl border border-neutral-300 bg-muted px-3 dark:border-neutral-700">
      {leftIcon ?? <Icon name="search-outline" size={20} />}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        placeholder={placeholder}
        onSubmitEditing={handleSubmit}
        blurOnSubmit={false}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        className="h-full flex-1 py-0 text-base text-black dark:text-white"
        multiline={false}
        numberOfLines={1}
        placeholderTextColor={undefined}
        style={{
          paddingVertical: 0,
          textAlignVertical: 'center' as any,
          includeFontPadding: false as any,
          // Keep lineHeight equal to font size to align with icons
          fontSize: 16,
          lineHeight: 18,
        }}
      />
      {rightIcon}
      {showClearButton && value?.length > 0 && (
        <Pressable
          onPress={handleClear}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Text className="text-neutral-500">Clear</Text>
        </Pressable>
      )}
    </View>
  );
}

export type SearchBarWithSuggestionsProps = Omit<SearchbarProps, 'onSubmit'> & {
  suggestions: string[];
  onSuggestionPress?: (s: string) => void;
  maxSuggestions?: number;
};

export function SearchBarWithSuggestions({
  suggestions,
  onSuggestionPress,
  maxSuggestions = 6,
  ...props
}: SearchBarWithSuggestionsProps) {
  const list = suggestions.slice(0, maxSuggestions);
  return (
    <View className="gap-2">
      <Searchbar {...props} />
      {props.value?.length > 0 && (
        <View className="rounded-xl border border-neutral-200 bg-white p-2 dark:border-neutral-700 dark:bg-neutral-900">
          {list.map((s) => (
            <Pressable
              key={s}
              className="p-2"
              onPress={() => onSuggestionPress?.(s)}
            >
              <Text className="text-base">{s}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

export default Searchbar;
