import type { ImageProps, ImageSource } from 'expo-image';
import type React from 'react';
import type { TextStyle, ViewStyle } from 'react-native';
import { View } from 'react-native';

import { Image } from './core/image';
import { Text } from './core/text';

export type AvatarProps = {
  children: React.ReactNode;
  size?: number;
  style?: ViewStyle;
};

export function Avatar({ children, size = 40, style }: AvatarProps) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export type AvatarImageProps = {
  source: ImageSource;
  style?: ImageProps['style'];
};
export function AvatarImage({ source, style }: AvatarImageProps) {
  return <Image source={source} style={style} />;
}

export type AvatarFallbackProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
};
export function AvatarFallback({
  children,
  style,
  textStyle,
}: AvatarFallbackProps) {
  return (
    <View
      className="size-full items-center justify-center bg-neutral-200 dark:bg-neutral-800"
      style={style}
    >
      <Text
        className="text-base font-medium text-neutral-700 dark:text-neutral-200"
        style={textStyle}
      >
        {children}
      </Text>
    </View>
  );
}

export default Avatar;
