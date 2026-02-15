import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { twMerge } from 'tailwind-merge';

import { type CustomPressableProps, Pressable } from './pressable';
import { Text } from './text';

export type FeatureButtonProps = CustomPressableProps & {
  title: string;
  icon: string;
  color: string; // Hex color value like '#3B82F6'
  description?: string;
  disabled?: boolean;
  testID?: string;
};

/**
 * Adjusts color brightness for gradient effect
 */
function adjustColorBrightness(hex: string, percent: number): string {
  // Remove # if present
  const cleanHex = hex.replace('#', '');

  // Parse RGB values
  const r = Number.parseInt(cleanHex.substr(0, 2), 16);
  const g = Number.parseInt(cleanHex.substr(2, 2), 16);
  const b = Number.parseInt(cleanHex.substr(4, 2), 16);

  // Adjust brightness
  const adjustedR = Math.round(Math.min(255, r + (r * percent) / 100));
  const adjustedG = Math.round(Math.min(255, g + (g * percent) / 100));
  const adjustedB = Math.round(Math.min(255, b + (b * percent) / 100));

  // Convert back to hex
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(adjustedR)}${toHex(adjustedG)}${toHex(adjustedB)}`;
}

export function FeatureButton({
  title,
  icon,
  color,
  description,
  disabled = false,
  className,
  testID,
  ...props
}: FeatureButtonProps) {
  // Create gradient colors with more dramatic variation
  const lighterColor = adjustColorBrightness(color, 30);
  const darkerColor = adjustColorBrightness(color, -20);
  const shadowColor = adjustColorBrightness(color, -40);

  // Handle disabled state - ensure we always have at least 2 colors for LinearGradient
  const gradientColors: [string, string, ...string[]] = disabled
    ? [`${color}50`, `${darkerColor}50`]
    : [lighterColor, color, darkerColor];

  return (
    <View
      className={twMerge(
        // More rounded corners and enhanced depth
        'aspect-square overflow-hidden rounded-3xl',
        className,
      )}
      style={{
        // Enhanced shadow with color-matched shadow
        shadowColor: shadowColor,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: disabled ? 0.15 : 0.3,
        shadowRadius: 16,
        elevation: disabled ? 4 : 12, // Android shadow
      }}
    >
      {/* Outer glow/border effect */}
      <View
        className="absolute inset-0 rounded-3xl"
        style={{
          backgroundColor: lighterColor,
          opacity: disabled ? 0.3 : 0.6,
        }}
      />

      {/* Main gradient container with inset for depth */}
      <View className="m-0.5 flex-1 overflow-hidden rounded-3xl">
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ flex: 1 }}
        >
          <Pressable
            className={twMerge(
              // Fill the gradient container and add press effects
              'flex-1 items-center justify-center p-5',
              // Enhanced press animation
              'transition-transform duration-200 active:scale-95',
            )}
            disabled={disabled}
            testID={testID}
            accessibilityRole="button"
            accessibilityLabel={title}
            accessibilityHint={description}
            {...props}
          >
            {/* Icon container with background glow */}
            <View
              className="mb-4 items-center justify-center rounded-2xl p-2"
              style={{
                backgroundColor: 'rgba(255,255,255,0.15)',
                shadowColor: 'rgba(0,0,0,0.2)',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 1,
                shadowRadius: 4,
              }}
            >
              <Text
                className="text-4xl"
                style={{
                  textShadowColor: 'rgba(0,0,0,0.4)',
                  textShadowOffset: { width: 0, height: 2 },
                  textShadowRadius: 4,
                }}
              >
                {icon}
              </Text>
            </View>

            {/* Title with enhanced styling */}
            <Text
              className="text-center text-sm font-bold tracking-wide text-white"
              numberOfLines={2}
              style={{
                textShadowColor: 'rgba(0,0,0,0.6)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 3,
                letterSpacing: 0.5,
              }}
            >
              {title}
            </Text>

            {/* Description with better contrast */}
            {description && (
              <Text
                className="mt-2 text-center text-xs font-medium text-white/95"
                numberOfLines={2}
                style={{
                  textShadowColor: 'rgba(0,0,0,0.4)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                }}
              >
                {description}
              </Text>
            )}
          </Pressable>
        </LinearGradient>
      </View>
    </View>
  );
}
