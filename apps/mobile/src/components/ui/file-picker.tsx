import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

import { Text } from './core/text';

export type SelectedFile = {
  uri: string;
  name: string;
  size?: number;
  mimeType?: string;
};

export type FilePickerProps = {
  onFilesSelected: (files: SelectedFile[]) => void;
  onError?: (e: unknown) => void;
  fileType?: 'images' | 'all';
  multiple?: boolean;
  maxFiles?: number;
  maxSizeBytes?: number;
  placeholder?: string;
  showFileInfo?: boolean;
};

export function FilePicker({
  onFilesSelected,
  onError,
  multiple = true,
  maxFiles = 10,
  maxSizeBytes,
  placeholder = 'Select files',
  showFileInfo = false,
}: FilePickerProps) {
  const theme = useThemeConfig();
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [isPressed, setIsPressed] = useState(false);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const openPicker = async () => {
    try {
      // request permission
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) throw new Error('Permission not granted');

      const res = await ImagePicker.launchImageLibraryAsync({
        allowsMultipleSelection: multiple,
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 1,
      });
      if (res.canceled) return;
      const assets = (res as any).assets || [];
      const files: SelectedFile[] = assets.slice(0, maxFiles).map((a: any) => ({
        uri: a.uri,
        name: a.fileName || a.uri.split('/').pop() || 'file',
        size: a.fileSize,
        mimeType: a.mimeType,
      }));
      const filtered = maxSizeBytes
        ? files.filter((f) => !f.size || f.size <= maxSizeBytes)
        : files;
      setSelectedFiles(filtered);
      onFilesSelected(filtered);
    } catch (e) {
      onError?.(e);
    }
  };

  const buildHintText = () => {
    const parts = [];
    parts.push('Tap to browse');
    if (multiple) {
      parts.push(`Up to ${maxFiles} files`);
    }
    if (maxSizeBytes) {
      parts.push(`Max ${formatFileSize(maxSizeBytes)} each`);
    }
    return parts.join(' • ');
  };

  return (
    <View style={{ gap: 12 }}>
      <Pressable
        onPress={openPicker}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        style={{
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: theme.colors.border,
          backgroundColor: isPressed ? theme.colors.muted : theme.colors.card,
          paddingHorizontal: 16,
          paddingVertical: 18,
          borderRadius: 12,
          minHeight: 120,
          alignItems: 'center',
          justifyContent: 'center',
        }}
        accessibilityRole="button"
      >
        <View style={{ alignItems: 'center', gap: 12 }}>
          <Text style={{ fontSize: 32, opacity: 0.6, paddingTop: 18 }}>📁</Text>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 16, fontWeight: '600' }}>
              {placeholder}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: theme.colors.mutedForeground,
                textAlign: 'center',
              }}
            >
              {buildHintText()}
            </Text>
          </View>
        </View>
      </Pressable>

      {showFileInfo && selectedFiles.length > 0 && (
        <View
          style={{
            padding: 16,
            backgroundColor: theme.colors.card,
            borderRadius: 8,
            gap: 6,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '600' }}>
            {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''}{' '}
            selected
          </Text>
          {selectedFiles.map((file, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  color: theme.colors.mutedForeground,
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {file.name}
              </Text>
              {file.size && (
                <Text
                  style={{
                    fontSize: 13,
                    color: theme.colors.mutedForeground,
                    marginLeft: 8,
                  }}
                >
                  {formatFileSize(file.size)}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default FilePicker;
