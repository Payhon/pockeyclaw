import type React from 'react';
import { Image, Pressable, useWindowDimensions, View } from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

export type GalleryItem = {
  id: string;
  uri: string;
  title?: string;
  description?: string;
  thumbnail?: string;
};

export type GalleryProps = {
  items: GalleryItem[];
  columns?: number;
  columnsTablet?: number;
  spacing?: number;
  borderRadius?: number;
  aspectRatio?: number; // width/height
  renderCustomOverlay?: (item: GalleryItem) => React.ReactNode;
  onPressItem?: (item: GalleryItem) => void;
  onLongPressItem?: (item: GalleryItem) => void;
};

export function Gallery({
  items,
  columns = 2,
  columnsTablet = 4,
  spacing = 8,
  borderRadius = 8,
  aspectRatio = 1,
  renderCustomOverlay,
  onPressItem,
  onLongPressItem,
}: GalleryProps) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const activeColumns = isTablet ? columnsTablet : columns;
  const widthPct = 100 / activeColumns;
  const theme = useThemeConfig();

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -spacing / 2,
      }}
    >
      {items.map((item) => (
        <View
          key={item.id}
          style={{ width: `${widthPct}%`, padding: spacing / 2 }}
        >
          <Pressable
            onPress={() => onPressItem?.(item)}
            onLongPress={() => onLongPressItem?.(item)}
          >
            <View style={{ position: 'relative' }}>
              <Image
                source={{ uri: item.thumbnail || item.uri }}
                style={{
                  width: '100%',
                  aspectRatio,
                  borderRadius,
                  backgroundColor: theme.colors.card,
                }}
              />
              {renderCustomOverlay ? renderCustomOverlay(item) : null}
            </View>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

export default Gallery;
