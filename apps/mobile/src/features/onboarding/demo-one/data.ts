import type { OnboardingItem } from '../components/onboarding';

export const AppOnboardingData: OnboardingItem[] = [
  {
    id: '1',
    title: 'Welcome to VibeFast',
    description:
      'Build and ship your React Native apps faster with our production-ready starter kit. Save weeks of development time with our proven architecture.',
    lottieAnim: require('@assets/lottie-animations/onboarding-1.json'),
  },
  {
    id: '2',
    title: 'AI-Powered Development',
    description:
      'Leverage cutting-edge AI features built right into your app. From chatbots to image analysis, everything is ready to use out of the box.',
    lottieAnim: require('@assets/lottie-animations/onboarding-2.json'),
  },
  {
    id: '3',
    title: 'Production Ready',
    description:
      'Complete with authentication, payments, push notifications, and more. Deploy to the App Store and Google Play with confidence.',
    lottieAnim: require('@assets/lottie-animations/onboarding-3.json'),
  },
  {
    id: '4',
    title: 'Developer Experience',
    description:
      'TypeScript, Testing, Linting, and CI/CD all configured. Focus on building features, not setting up tooling.',
    lottieAnim: require('@assets/lottie-animations/onboarding-4.json'),
  },
];
