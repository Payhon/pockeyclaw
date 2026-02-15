import { Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  FocusAwareStatusBar,
  Text,
} from '@/components/ui';
import { vibefastFeatures } from '@/features/vibefast-features';
import { translate } from '@/lib';
import { useScreenOptions } from '@/lib/hooks/use-navigation-options';
import { useThemeConfig } from '@/lib/use-theme-config';

export default function Home() {
  const scrollY = useSharedValue(0);
  const theme = useThemeConfig();
  const router = useRouter();

  const screenOptions = useScreenOptions(
    {
      title: translate('home.title'),
      headerShown: false,
    },
    'scrollable',
  );

  return (
    <>
      <FocusAwareStatusBar />
      <Stack.Screen options={screenOptions} />
      <ScrollView
        style={{ backgroundColor: theme.colors.background }}
        className="flex-1"
        onScroll={(event) => {
          scrollY.value = event.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pb-20 pt-14">
          {/* Hero Section */}
          <View className="mb-8">
            <Text className="mb-3 text-4xl font-bold">VibeFast</Text>
            <Text className="text-lg text-neutral-600 dark:text-neutral-400">
              Build production-ready React Native apps with modular features
            </Text>
          </View>

          {/* Installed Features Section */}
          {vibefastFeatures.length > 0 && (
            <View className="mb-6">
              <Text className="mb-4 text-xl font-semibold">
                ⚡ Installed Features
              </Text>
              <View className="flex-row flex-wrap gap-3">
                {vibefastFeatures.map((feature) => (
                  <Pressable
                    key={feature.id}
                    testID={feature.testID}
                    onPress={() => router.push(feature.route as any)}
                    className="min-w-[45%] flex-1 rounded-2xl p-4 active:opacity-80"
                    style={{ backgroundColor: feature.color + '20' }}
                  >
                    <Text className="mb-2 text-3xl">{feature.icon}</Text>
                    <Text
                      className="font-semibold"
                      style={{ color: feature.color }}
                    >
                      {feature.title}
                    </Text>
                    <Text className="mt-1 text-xs text-neutral-500">
                      {feature.description}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* CLI Info Card */}
          <View className="mb-6 rounded-2xl bg-neutral-100 p-6 dark:bg-neutral-800">
            <Text className="mb-3 text-xl font-semibold">
              🚀 Powered by VibeFast CLI
            </Text>
            <Text className="mb-4 leading-6 text-neutral-600 dark:text-neutral-400">
              Add features on-demand with a single command. No bloat, just what
              you need.
            </Text>

            <View className="mb-3 rounded-xl bg-neutral-900 p-4 dark:bg-neutral-950">
              <Text className="mb-2 font-mono text-xs text-green-400">
                $ npm install -g vibefast-cli
              </Text>
              <Text className="font-mono text-xs text-blue-400">$ vf add</Text>
            </View>

            <Text className="text-sm text-neutral-500 dark:text-neutral-500">
              Choose from 15+ production-ready features
            </Text>
          </View>

          {/* What's Included Accordion */}
          <View className="mb-6">
            <Text className="mb-4 text-xl font-semibold">
              📦 What&apos;s in This Clean Baseline?
            </Text>

            <Accordion type="multiple" collapsible>
              <AccordionItem value="core">
                <AccordionTrigger>Core Features</AccordionTrigger>
                <AccordionContent>
                  <View className="gap-y-2">
                    <BulletPoint text="Authentication (Email, OAuth, OTP)" />
                    <BulletPoint text="Onboarding flow with demos" />
                    <BulletPoint text="Settings & Profile management" />
                    <BulletPoint text="Quick Actions (iOS/Android)" />
                    <BulletPoint text="Dark/Light theme support" />
                    <BulletPoint text="Multi-language (i18n)" />
                  </View>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="ui">
                <AccordionTrigger>UI Components</AccordionTrigger>
                <AccordionContent>
                  <View className="gap-y-2">
                    <BulletPoint text="30+ pre-built components" />
                    <BulletPoint text="Buttons, Inputs, Modals" />
                    <BulletPoint text="Cards, Lists, Accordions" />
                    <BulletPoint text="Form validation" />
                    <BulletPoint text="Responsive layouts" />
                    <BulletPoint text="Accessibility compliant" />
                  </View>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="backend">
                <AccordionTrigger>Backend & Services</AccordionTrigger>
                <AccordionContent>
                  <View className="gap-y-2">
                    <BulletPoint text="Supabase backend integration" />
                    <BulletPoint text="Real-time data sync" />
                    <BulletPoint text="Secure storage" />
                    <BulletPoint text="API client setup" />
                    <BulletPoint text="Error handling & logging" />
                    <BulletPoint text="Analytics ready (PostHog, Sentry)" />
                  </View>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="dx">
                <AccordionTrigger>Developer Experience</AccordionTrigger>
                <AccordionContent>
                  <View className="gap-y-2">
                    <BulletPoint text="TypeScript configured" />
                    <BulletPoint text="ESLint & Prettier setup" />
                    <BulletPoint text="Expo Router (file-based routing)" />
                    <BulletPoint text="TailwindCSS (Uniwind)" />
                    <BulletPoint text="Environment variables" />
                    <BulletPoint text="EAS Build ready" />
                  </View>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </View>

          {/* Features Overview */}
          <View className="mb-6">
            <Text className="mb-4 text-xl font-semibold">
              Available Features in CLI
            </Text>

            <View className="gap-y-3">
              <FeatureItem
                emoji="🤖"
                title="AI Voice Bot"
                description="Real-time voice conversations"
              />
              <FeatureItem
                emoji="🎨"
                title="Image Generator"
                description="AI-powered image creation"
              />
              <FeatureItem
                emoji="💬"
                title="AI Chatbot"
                description="Intelligent chat interface"
              />
              <FeatureItem
                emoji="💳"
                title="Payments"
                description="RevenueCat integration"
              />
              <FeatureItem
                emoji="📱"
                title="iOS Widget"
                description="Home screen widgets"
              />
              <FeatureItem
                emoji="🎙️"
                title="Wake Word"
                description="Voice activation"
              />
            </View>
          </View>

          {/* Getting Started */}
          <View className="mb-6 rounded-2xl bg-blue-50 p-6 dark:bg-blue-950/30">
            <Text className="mb-3 text-lg font-semibold">
              ✨ Getting Started
            </Text>
            <View className="gap-y-2">
              <Text className="text-neutral-700 dark:text-neutral-300">
                1. Initialize your project
              </Text>
              <Text className="text-neutral-700 dark:text-neutral-300">
                2. Add features you need
              </Text>
              <Text className="text-neutral-700 dark:text-neutral-300">
                3. Configure & customize
              </Text>
              <Text className="text-neutral-700 dark:text-neutral-300">
                4. Ship to production
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View className="items-center py-8">
            <Text className="text-sm text-neutral-500 dark:text-neutral-500">
              Built with ❤️ for React Native developers
            </Text>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

function FeatureItem({
  emoji,
  title,
  description,
}: {
  emoji: string;
  title: string;
  description: string;
}) {
  return (
    <View className="flex-row items-start rounded-xl bg-neutral-100 p-4 dark:bg-neutral-800">
      <Text className="mr-3 text-2xl">{emoji}</Text>
      <View className="flex-1">
        <Text className="mb-1 font-semibold">{title}</Text>
        <Text className="text-sm text-neutral-600 dark:text-neutral-400">
          {description}
        </Text>
      </View>
    </View>
  );
}

function BulletPoint({ text }: { text: string }) {
  return (
    <View className="flex-row items-start">
      <Text className="mr-2 text-neutral-600 dark:text-neutral-400">•</Text>
      <Text className="flex-1 text-neutral-700 dark:text-neutral-300">
        {text}
      </Text>
    </View>
  );
}
