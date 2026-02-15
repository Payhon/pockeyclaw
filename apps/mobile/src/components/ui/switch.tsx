import React from 'react';
import {
  Switch as RNSwitch,
  type SwitchProps as RNSwitchProps,
} from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

export type SwitchProps = RNSwitchProps;

export const Switch = React.forwardRef<
  React.ComponentRef<typeof RNSwitch>,
  SwitchProps
>(({ trackColor, thumbColor, ios_backgroundColor, ...props }, ref) => {
  const theme = useThemeConfig();
  const track = trackColor ?? {
    false: theme.colors.neutral?.[300] ?? '#CBD5E1',
    true: theme.colors.primary ?? '#64748B',
  };
  const thumb = thumbColor ?? theme.colors.white ?? '#fff';

  return (
    <RNSwitch
      {...props}
      ref={ref}
      trackColor={track}
      thumbColor={thumb}
      ios_backgroundColor={
        ios_backgroundColor ?? theme.colors.neutral?.[300] ?? '#CBD5E1'
      }
    />
  );
});

Switch.displayName = 'Switch';

export default Switch;
