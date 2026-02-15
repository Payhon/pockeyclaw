import React from 'react';

import {
  FilePicker,
  FocusAwareStatusBar,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import { useToast } from '@/components/ui/core/toast';
import { useThemeConfig } from '@/lib/use-theme-config';

export default function FilePickerDemoScreen() {
  const [files, setFiles] = React.useState<any[]>([]);
  const [progress, setProgress] = React.useState<Record<number, number>>({});
  const theme = useThemeConfig();
  const { error: showErrorToast } = useToast();

  const onFilesSelected = (selected: any[]) => {
    setFiles(selected);
    selected.forEach((_, idx) => {
      let p = 0;
      const t = setInterval(() => {
        p += Math.random() * 20;
        if (p >= 100) {
          p = 100;
          clearInterval(t);
        }
        setProgress((prev) => ({ ...prev, [idx]: Math.min(p, 100) }));
      }, 200);
    });
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="flex-1 px-4">
        <View className="gap-6 py-6">
          <FilePicker
            onFilesSelected={onFilesSelected}
            onError={(e) => showErrorToast('Failed to select files')}
            fileType="all"
            multiple
            maxFiles={4}
            maxSizeBytes={5 * 1024 * 1024}
            placeholder="Select files for detailed preview"
            showFileInfo
          />

          {files.length > 0 && (
            <View>
              <Text className="mb-3 text-base font-semibold">File Details</Text>
              {files.map((f, idx) => (
                <View
                  key={idx}
                  className="mb-3 rounded-xl p-4"
                  style={{ backgroundColor: theme.colors.card }}
                >
                  <View className="flex-row items-start" style={{ gap: 12 }}>
                    <View className="flex-1 p-1">
                      <Text className="mb-1 text-base font-medium">
                        {f.name}
                      </Text>
                      <View style={{ gap: 2 }}>
                        <Text className="text-sm">
                          Size: {formatSize(f.size)}
                        </Text>
                        <Text className="text-sm">
                          Type: {f.mimeType || '—'}
                        </Text>
                        <Text className="text-sm">
                          Status:{' '}
                          {progress[idx] >= 100 ? 'Uploaded' : 'Uploading...'}
                        </Text>
                      </View>
                      {progress[idx] !== undefined && (
                        <View style={{ marginTop: 8 }}>
                          <View
                            style={{
                              height: 4,
                              backgroundColor: theme.colors.muted,
                              borderRadius: 2,
                            }}
                          >
                            <View
                              style={{
                                height: '100%',
                                width: `${progress[idx] || 0}%`,
                                backgroundColor:
                                  progress[idx] >= 100
                                    ? theme.colors.success
                                    : theme.colors.primary,
                                borderRadius: 2,
                              }}
                            />
                          </View>
                          <Text className="mt-1 text-xs">
                            {Math.round(progress[idx] || 0)}%
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              ))}

              <View
                className="rounded-lg p-3"
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.muted,
                }}
              >
                <Text style={{ color: theme.colors.primary }}>
                  {files.length} file{files.length > 1 ? 's' : ''} • Total size:{' '}
                  {formatSize(files.reduce((s, f) => s + (f.size || 0), 0))}
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </>
  );
}
