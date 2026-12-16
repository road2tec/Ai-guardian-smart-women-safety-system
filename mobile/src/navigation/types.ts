import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type PendingFeature =
  | 'contacts'
  | 'location'
  | 'assistant'
  | 'journey'
  | 'history'
  | 'notifications'
  | 'risk'
  | 'forgotPassword';

export type MainTabParamList = {
  Home: undefined;
  Contacts: undefined;
  Location: undefined;
  Assistant: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  SafeJourney: undefined;
  EmergencyHistory: undefined;
  SOSActive: undefined;
  FeaturePending: { feature: PendingFeature };
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

export type TabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
