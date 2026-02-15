import { Stack } from 'expo-router';
import { useMemo } from 'react';

import { translate } from '@/lib';

export default function StyleLayout() {
  const styleTitle = translate('style.title');
  const screens = useMemo(
    () => [
      {
        name: 'index',
        options: {
          title: styleTitle,
          headerShown: false,
          headerBlurEffect: 'regular' as const,
          headerTransparent: true,
          headerLargeTitle: true,
          headerLargeTitleShadowVisible: false,
          headerLargeTitleStyle: {
            fontSize: 24,
          },
        },
      },
      {
        name: 'buttons',
        options: {
          title: 'Buttons',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'inputs',
        options: {
          title: 'Inputs',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'avatar',
        options: {
          title: 'Avatar',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'badge',
        options: {
          title: 'Badge',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'chips',
        options: {
          title: 'Chips',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'progress',
        options: {
          title: 'Progress',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'spinner',
        options: {
          title: 'Spinner',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'stepper',
        options: {
          title: 'Stepper',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'switch',
        options: {
          title: 'Switch',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'sliders',
        options: {
          title: 'Sliders',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'dropdown-picker',
        options: {
          title: 'Dropdown Picker',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'searchbar',
        options: {
          title: 'Searchbar',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'tabs',
        options: {
          title: 'Tabs',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'popover',
        options: {
          title: 'Popover',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'accordion',
        options: {
          title: 'Accordion',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'table',
        options: {
          title: 'Table',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'timeline',
        options: {
          title: 'Timeline',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'bottom-sheet',
        options: {
          title: 'Bottom Sheet',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
      {
        name: 'advanced',
        options: {
          title: 'Advanced Components',
          headerShown: false,
        },
      },
      {
        name: 'charts',
        options: {
          title: 'Charts',
          headerShown: false,
          presentation: 'card' as const,
        },
      },
    ],
    [styleTitle],
  );

  return (
    <Stack>
      {screens.map((screen) => (
        <Stack.Screen
          key={screen.name}
          name={screen.name}
          options={screen.options}
        />
      ))}
    </Stack>
  );
}
