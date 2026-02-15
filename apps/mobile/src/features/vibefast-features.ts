/**
 * VibeFast Features Navigation
 * This file is automatically managed by the VibeFast CLI
 *
 * Core features (authentication, onboarding, settings, quick-actions) are always present
 * Additional features can be added via: vf add <feature-name>
 */

export interface VibeFastFeature {
  id: string;
  title: string;
  icon: string;
  color: string;
  description: string;
  route: string;
  testID: string;
}

// dont remove these two comments below unless you don't want to add features from CLI anymore
export const vibefastFeatures: VibeFastFeature[] = [
  // --- @vibefast:features:start ---
  // --- @vibefast:features:end ---
];
