import React from 'react';

import { Timeline } from '@/components/advanced-ui/timeline/timeline-view';
import type { TimelineItem } from '@/components/advanced-ui/timeline/types';
import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useThemeConfig } from '@/lib/use-theme-config';

export default function TabsTimelineScreen() {
  const [tab, setTab] = React.useState('account');
  const [vt, setVt] = React.useState('general');
  const { colors } = useThemeConfig();

  const timelineItems: TimelineItem[] = [
    {
      id: 1,
      title: 'Order Placed',
      description: "We've received your order and will begin processing it.",
      timestamp: 'May 7, 10:23 AM',
      icon: 'shopping-bag',
      status: 'complete',
      meta: 'Order #38492',
    },
    {
      id: 2,
      title: 'Shipped',
      description: 'The package left our facility and is on its way.',
      timestamp: 'May 8, 9:15 AM',
      icon: 'package',
      status: 'current',
      meta: 'In Transit',
    },
    {
      id: 3,
      title: 'Delivered',
      timestamp: 'Est. May 10, by 6:00 PM',
      icon: 'home',
      status: 'upcoming',
      meta: 'Pending delivery',
    },
  ];

  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="gap-8 py-6">
            <View className="gap-3">
              <Text className="text-lg font-semibold">Tabs - Horizontal</Text>
              <Tabs value={tab} onValueChange={setTab}>
                <TabsList>
                  <TabsTrigger value="account">Account</TabsTrigger>
                  <TabsTrigger value="password">Password</TabsTrigger>
                  <TabsTrigger value="security">Security</TabsTrigger>
                </TabsList>
                <TabsContent value="account">
                  <Text className="text-base">
                    Make changes to your account here.
                  </Text>
                </TabsContent>
                <TabsContent value="password">
                  <Text className="text-base">Change your password here.</Text>
                </TabsContent>
                <TabsContent value="security">
                  <Text className="text-base">
                    Update security preferences here.
                  </Text>
                </TabsContent>
              </Tabs>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Tabs - Vertical</Text>
              <Tabs value={vt} onValueChange={setVt}>
                <View className="flex-row gap-3">
                  <TabsList orientation="vertical" className="w-40">
                    <TabsTrigger value="general">General</TabsTrigger>
                    <TabsTrigger value="billing" disabled>
                      Billing
                    </TabsTrigger>
                    <TabsTrigger value="advanced">Advanced</TabsTrigger>
                  </TabsList>
                  <View className="flex-1">
                    <TabsContent value="general">
                      <Text className="text-base">General settings here.</Text>
                    </TabsContent>
                    <TabsContent value="advanced">
                      <Text className="text-base">Advanced settings here.</Text>
                    </TabsContent>
                  </View>
                </View>
              </Tabs>
            </View>

            <View className="gap-3">
              <Text className="text-lg font-semibold">Timeline</Text>
              <View className="rounded-xl border border-neutral-200 dark:border-neutral-700">
                <Timeline
                  items={timelineItems}
                  animated
                  animationType="rotate"
                  activeColor={colors.primary}
                  titleStyle={{ color: colors.foreground }}
                  descriptionStyle={{ color: colors.mutedForeground }}
                  timestampStyle={{ color: colors.mutedForeground }}
                  metaTextStyle={{ color: colors.mutedForeground }}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
