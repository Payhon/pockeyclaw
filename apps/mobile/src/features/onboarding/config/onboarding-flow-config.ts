type OnboardingStepConfig = {
  id: string;
  name: string;
  index: number;
  isOptional?: boolean;
  category?: string;
};

type OnboardingFlowConfig = {
  flowId: string;
  flowName: string;
  version?: string;
  steps: OnboardingStepConfig[];
  variant?: string;
};

/**
 * Demo One: Multi-step animated onboarding flow
 * A comprehensive onboarding with multiple screens and Lottie animations
 */
export const DEMO_ONE_ONBOARDING_FLOW: OnboardingFlowConfig = {
  flowId: 'demo_one_flow',
  flowName: 'Multi-Step Animated Onboarding',
  version: '1.0',
  steps: [
    {
      id: 'welcome_screen',
      name: 'Welcome to VibeFast',
      index: 0,
      category: 'intro',
      isOptional: false,
    },
    {
      id: 'ai_features',
      name: 'AI-Powered Development',
      index: 1,
      category: 'features',
      isOptional: false,
    },
    {
      id: 'production_ready',
      name: 'Production Ready',
      index: 2,
      category: 'features',
      isOptional: false,
    },
    {
      id: 'developer_experience',
      name: 'Developer Experience',
      index: 3,
      category: 'features',
      isOptional: false,
    },
  ],
};

/**
 * Demo Two: Simple single-screen onboarding
 * A minimal onboarding with feature highlights and direct CTA
 */
export const DEMO_TWO_ONBOARDING_FLOW: OnboardingFlowConfig = {
  flowId: 'demo_two_flow',
  flowName: 'Simple Feature Highlights Onboarding',
  version: '1.0',
  steps: [
    {
      id: 'feature_overview',
      name: 'Feature Overview Screen',
      index: 0,
      category: 'overview',
      isOptional: false,
    },
  ],
};

/**
 * Feature-specific onboarding flows for different parts of your app
 */
export const FEATURE_ONBOARDING_FLOWS = {
  imageAnalyzer: {
    flowId: 'image_analyzer_onboarding',
    flowName: 'Image Analyzer Onboarding',
    version: '1.0',
    steps: [
      {
        id: 'camera_permission',
        name: 'Camera Permission Request',
        index: 0,
        category: 'permissions',
        isOptional: false,
      },
      {
        id: 'first_analysis',
        name: 'First Image Analysis',
        index: 1,
        category: 'tutorial',
        isOptional: false,
      },
      {
        id: 'results_explanation',
        name: 'Understanding Results',
        index: 2,
        category: 'tutorial',
        isOptional: true,
      },
    ],
  },
  payments: {
    flowId: 'payments_onboarding',
    flowName: 'Premium Features Onboarding',
    version: '1.0',
    steps: [
      {
        id: 'paywall_intro',
        name: 'Premium Features Introduction',
        index: 0,
        category: 'monetization',
        isOptional: false,
      },
      {
        id: 'subscription_selection',
        name: 'Subscription Plan Selection',
        index: 1,
        category: 'monetization',
        isOptional: false,
      },
      {
        id: 'payment_completion',
        name: 'Payment Completion',
        index: 2,
        category: 'monetization',
        isOptional: false,
      },
    ],
  },
} as const satisfies Record<string, OnboardingFlowConfig>;

/**
 * A/B test variants for different onboarding approaches
 */
export const ONBOARDING_VARIANTS = {
  demoOneControl: {
    ...DEMO_ONE_ONBOARDING_FLOW,
    variant: 'control',
  },
  demoOneExperimental: {
    ...DEMO_ONE_ONBOARDING_FLOW,
    flowId: 'demo_one_flow_experimental',
    variant: 'experimental',
    // Add experimental steps or modify existing ones
    steps: [
      ...DEMO_ONE_ONBOARDING_FLOW.steps,
      {
        id: 'personalization_survey',
        name: 'Quick Personalization Survey',
        index: 4,
        category: 'personalization',
        isOptional: true,
      },
    ],
  },
  demoTwoControl: {
    ...DEMO_TWO_ONBOARDING_FLOW,
    variant: 'control',
  },
  demoTwoExperimental: {
    ...DEMO_TWO_ONBOARDING_FLOW,
    flowId: 'demo_two_flow_experimental',
    variant: 'experimental',
    // Could add more steps to test if single-screen vs multi-screen performs better
  },
};

/**
 * Helper function to get onboarding flow config based on choice and variant
 */
export function getOnboardingFlowConfig(
  flowType: 'demoOne' | 'demoTwo' | 'imageAnalyzer' | 'payments' = 'demoOne',
  variant?: 'control' | 'experimental',
): OnboardingFlowConfig {
  if (flowType === 'demoOne') {
    if (variant === 'experimental') {
      return ONBOARDING_VARIANTS.demoOneExperimental;
    }
    return variant
      ? ONBOARDING_VARIANTS.demoOneControl
      : DEMO_ONE_ONBOARDING_FLOW;
  }

  if (flowType === 'demoTwo') {
    if (variant === 'experimental') {
      return ONBOARDING_VARIANTS.demoTwoExperimental;
    }
    return variant
      ? ONBOARDING_VARIANTS.demoTwoControl
      : DEMO_TWO_ONBOARDING_FLOW;
  }

  return FEATURE_ONBOARDING_FLOWS[flowType];
}

// Export the main flows for easy access
export const MAIN_ONBOARDING_FLOW = DEMO_ONE_ONBOARDING_FLOW; // Default export for backward compatibility
