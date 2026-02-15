import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

type Props = { hidden?: boolean };
export const FocusAwareStatusBar = ({ hidden = false }: Props) => {
  const theme = useThemeConfig();
  if (Platform.OS === 'web') return null;

  // Always render at root without relying on navigation focus,
  // avoiding intermittent "couldn't find navigation context" errors
  return (
    <StatusBar
      style={theme.dark === true ? 'light' : 'dark'}
      translucent={false}
      backgroundColor={theme.colors.background}
      hidden={hidden}
    />
  );
};
