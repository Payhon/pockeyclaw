import React from 'react';

import {
  FocusAwareStatusBar,
  Icon,
  SafeAreaView,
  ScrollView,
  View,
} from '@/components/ui';
import { Searchbar, SearchBarWithSuggestions } from '@/components/ui/searchbar';

export default function SearchbarDemoScreen() {
  const [query, setQuery] = React.useState('');
  const [locationQuery, setLocationQuery] = React.useState('');
  const [userQuery, setUserQuery] = React.useState('');
  const suggestions = [
    'React Native',
    'React Navigation',
    'React Hook Form',
    'Redux Toolkit',
    'Expo Router',
    'TypeScript',
    'JavaScript',
    'Node.js',
    'Next.js',
    'Tailwind CSS',
  ];
  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView
          className="flex-1 px-4"
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
        >
          <View className="gap-6 py-6">
            <Searchbar
              placeholder="Search locations..."
              value={locationQuery}
              onChangeText={setLocationQuery}
              leftIcon={<Icon name="location-outline" size={20} />}
              onSubmit={() => {}}
            />

            <Searchbar
              placeholder="Search users..."
              value={userQuery}
              onChangeText={setUserQuery}
              leftIcon={<Icon name="person-outline" size={20} />}
              rightIcon={<Icon name="filter-outline" size={20} />}
              showClearButton={false}
              onSubmit={() => {}}
            />

            <SearchBarWithSuggestions
              placeholder="Type to see suggestions..."
              value={query}
              onChangeText={setQuery}
              // onSearch={() => {}}
              suggestions={suggestions}
              onSuggestionPress={(s) => setQuery(s)}
              maxSuggestions={8}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
