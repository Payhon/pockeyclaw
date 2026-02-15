import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { FocusAwareStatusBar } from '@/components/ui';
import { NavItem } from '@/components/ui/nav-item';

const styleItems = [
  { id: 'accordion', label: 'Accordion', route: '/style/accordion' },
  { id: 'advanced', label: 'Advanced', route: '/style/advanced' },
  { id: 'avatar', label: 'Avatar', route: '/style/avatar' },
  {
    id: 'badge-chips-toggle',
    label: 'Badge & Chips & Toggle',
    route: '/style/badge-chips-toggle',
  },
  { id: 'buttons', label: 'Buttons', route: '/style/buttons' },
  { id: 'charts', label: 'Charts', route: '/style/charts' },
  { id: 'date-picker', label: 'Date Picker', route: '/style/date-picker' },
  { id: 'file-picker', label: 'File Picker', route: '/style/file-picker' },
  {
    id: 'gallery-video',
    label: 'Gallery & Video',
    route: '/style/gallery-video',
  },
  {
    id: 'inputs-stepper',
    label: 'Inputs & Stepper',
    route: '/style/inputs-stepper',
  },
  {
    id: 'picker-dropdown',
    label: 'Picker & Dropdown',
    route: '/style/picker-dropdown',
  },
  {
    id: 'popover-bottomsheet',
    label: 'Popover & Bottom Sheet',
    route: '/style/popover-bottomsheet',
  },
  { id: 'progress', label: 'Progress', route: '/style/progress' },
  { id: 'searchbar', label: 'Searchbar', route: '/style/searchbar' },
  { id: 'spinner', label: 'Spinner', route: '/style/spinner' },
  { id: 'switch', label: 'Switch', route: '/style/switch' },
  { id: 'table', label: 'Table', route: '/style/table' },
  {
    id: 'tabs-timeline',
    label: 'Tabs & Timeline',
    route: '/style/tabs-timeline',
  },
];

export default function StyleIndex() {
  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView className="flex-1 p-4">
        <View>
          {styleItems.map((item) => (
            <NavItem
              key={item.id}
              label={item.label}
              onPress={() => router.push(item.route)}
            />
          ))}
        </View>
      </ScrollView>
    </>
  );
}
