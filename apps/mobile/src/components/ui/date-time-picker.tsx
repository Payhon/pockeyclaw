import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import React, { useMemo, useState } from 'react';
import {
  Platform,
  Text,
  type TextStyle,
  TouchableOpacity,
  View,
  type ViewStyle,
} from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

import { Icon } from './extras/icon';

type Mode = 'date' | 'time' | 'datetime';

export type DateTimePickerProps = {
  label?: string;
  error?: boolean | string;
  placeholder?: string;
  disabled?: boolean;
  style?: ViewStyle;
  minimumDate?: Date;
  maximumDate?: Date;
  timeFormat?: '12' | '24';
  variant?: 'filled' | 'outline' | 'group';
  labelStyle?: TextStyle;
  errorStyle?: TextStyle;
  mode?: Mode;
  value?: Date | null;
  onChange: (date: Date) => void;
};

export const DateTimePickerComponent = ({
  label,
  error,
  placeholder = 'Select date',
  disabled = false,
  style,
  minimumDate,
  maximumDate,
  timeFormat = '24',
  variant = 'filled',
  labelStyle,
  // errorStyle is not used
  mode = 'date',
  value,
  onChange,
}: DateTimePickerProps) => {
  const theme = useThemeConfig();
  const cardColor = theme.colors.card;
  const borderColor = theme.colors.border;
  const textColor = theme.colors.text;
  const textMutedColor = theme.colors.mutedForeground;
  const errorColor = theme.colors.destructive;

  const [showPicker, setShowPicker] = useState(false);
  const [iosDate, setIosDate] = useState(value ?? new Date());

  const handlePress = () => {
    if (disabled) return;

    if (Platform.OS === 'android') {
      const base = value ?? new Date();
      const common = {
        value: base,
        minimumDate,
        maximumDate,
        is24Hour: timeFormat === '24',
      } as const;

      if (mode === 'datetime') {
        DateTimePickerAndroid.open({
          ...common,
          mode: 'date',
          onChange: (e1, d1) => {
            if (e1.type !== 'set' || !d1) return;
            DateTimePickerAndroid.open({
              ...common,
              value: d1,
              mode: 'time',
              onChange: (e2, d2) => {
                if (e2.type !== 'set' || !d2) return;
                const combined = new Date(d1);
                combined.setHours(d2.getHours(), d2.getMinutes(), 0, 0);
                onChange(combined);
              },
            });
          },
        });
      } else {
        DateTimePickerAndroid.open({
          ...common,
          mode,
          onChange: (e, d) => {
            if (e.type === 'set' && d) onChange(d);
          },
        });
      }
      return;
    }

    // For iOS
    setIosDate(value ?? new Date());
    setShowPicker(true);
  };

  const displayText = useMemo(() => {
    if (!value) return placeholder;
    switch (mode) {
      case 'time':
        return value.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: timeFormat === '12',
        });
      case 'datetime': {
        const d = value.toLocaleDateString();
        const t = value.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: timeFormat === '12',
        });
        return `${d} ${t}`;
      }
      default:
        return value.toLocaleDateString();
    }
  }, [mode, placeholder, timeFormat, value]);

  const triggerStyle: ViewStyle = {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: variant === 'group' ? 0 : 16,
    borderWidth: variant === 'group' ? 0 : 1,
    borderColor: variant === 'outline' ? borderColor : cardColor,
    borderRadius: 8,
    backgroundColor: variant === 'filled' ? cardColor : 'transparent',
    minHeight: 44,
  };

  return (
    <>
      <TouchableOpacity
        style={[triggerStyle, disabled && { opacity: 0.5 }, style]}
        onPress={handlePress}
        disabled={disabled}
      >
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <View
            style={{
              width: label ? 120 : 'auto',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {mode === 'time' ? (
              <Icon name="time" size={20} />
            ) : (
              <Icon name="calendar" size={20} />
            )}
            {label ? (
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[
                    {
                      color: error ? errorColor : textMutedColor,
                      fontSize: 12,
                      fontWeight: '500',
                    },
                    labelStyle,
                  ]}
                >
                  {label}
                </Text>
              </View>
            ) : null}
          </View>
          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                color: value ? textColor : textMutedColor,
                fontSize: 14,
              }}
            >
              {displayText}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {Platform.OS === 'ios' && showPicker && (
        <View
          style={{
            backgroundColor: cardColor,
            borderWidth: 1,
            borderColor: borderColor,
            borderRadius: 8,
            marginTop: 8,
            padding: 16,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <TouchableOpacity
              onPress={() => setShowPicker(false)}
              style={{ padding: 4 }}
            >
              <Text style={{ color: textColor, fontSize: 16 }}>Cancel</Text>
            </TouchableOpacity>
            <Text style={{ color: textColor, fontWeight: '600', fontSize: 16 }}>
              Select
            </Text>
            <TouchableOpacity
              onPress={() => {
                onChange(iosDate);
                setShowPicker(false);
              }}
              style={{ padding: 4 }}
            >
              <Text style={{ color: textColor, fontSize: 16 }}>Done</Text>
            </TouchableOpacity>
          </View>

          <DateTimePicker
            testID="dateTimePicker-ios"
            value={iosDate}
            mode={mode}
            is24Hour={timeFormat === '24'}
            display="spinner"
            onChange={(e, d) => {
              if (d) setIosDate(d);
            }}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            style={{ height: 216 }}
            textColor={textColor}
            themeVariant={theme.dark ? 'dark' : 'light'}
          />
        </View>
      )}
    </>
  );
};

export default DateTimePickerComponent;
