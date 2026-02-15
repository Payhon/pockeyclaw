import {
  FocusAwareStatusBar,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export default function AccordionDemoScreen() {
  return (
    <>
      <FocusAwareStatusBar />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 px-4">
          <View className="py-6">
            <Accordion type="single" collapsible>
              <AccordionItem value="item-1">
                <AccordionTrigger>What is React Native?</AccordionTrigger>
                <AccordionContent>
                  <Text>
                    React Native is a framework for building native mobile
                    applications using React. It allows you to create mobile
                    apps for iOS and Android using JavaScript and React
                    components.
                  </Text>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>What is Expo?</AccordionTrigger>
                <AccordionContent>
                  <Text>
                    Expo is a platform for making universal native apps that run
                    on Android, iOS, and the web. It provides a set of tools and
                    services built around React Native.
                  </Text>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>What is TypeScript?</AccordionTrigger>
                <AccordionContent>
                  <Text>
                    TypeScript is a programming language developed by Microsoft.
                    It is a strict syntactical superset of JavaScript and adds
                    optional static type checking to the language.
                  </Text>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
