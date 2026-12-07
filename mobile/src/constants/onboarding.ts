import type { IconName } from '../components/Icon';

export interface OnboardingSlide {
  key: string;
  icon: IconName;
  title: string;
  body: string;
}

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    key: 'sos',
    icon: 'shield-alert',
    title: 'Help is one tap away',
    body: 'A large SOS button is always on your home screen. It can call emergency services and alert the people you trust.',
  },
  {
    key: 'location',
    icon: 'map-marker-radius',
    title: 'Share your location only when you choose',
    body: 'Live location goes only to trusted contacts you approve. It stops when you end sharing. We never track you in secret.',
  },
  {
    key: 'ai',
    icon: 'brain',
    title: 'Safety insights you can understand',
    body: 'AI Guardian points out unusual journey patterns and explains each one. You decide what to do. It never delays your SOS.',
  },
];
