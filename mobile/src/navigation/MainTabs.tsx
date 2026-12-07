import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../components';
import { HomeScreen } from '../screens/home/HomeScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { PendingTab } from '../screens/common/FeaturePendingScreen';
import { useAppTheme } from '../theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const ICONS: Record<keyof MainTabParamList, [IconName, IconName]> = {
  Home: ['home-variant', 'home-variant-outline'],
  Contacts: ['account-group', 'account-group-outline'],
  Location: ['map-marker-radius', 'map-marker-radius-outline'],
  Assistant: ['robot-happy', 'robot-happy-outline'],
  Profile: ['account-circle', 'account-circle-outline'],
};

function renderTabIcon(name: keyof MainTabParamList, activeBg: string) {
  function TabIcon({ focused, color }: { focused: boolean; color: string }) {
    return (
      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 4,
          borderRadius: 999,
          backgroundColor: focused ? activeBg : 'transparent',
        }}>
        <Icon name={ICONS[name][focused ? 0 : 1]} size={22} color={color} />
      </View>
    );
  }
  return TabIcon;
}

const ContactsTab = () => <PendingTab feature="contacts" />;
const LocationTab = () => <PendingTab feature="location" />;
const AssistantTab = () => <PendingTab feature="assistant" />;

export function MainTabs() {
  const { colors, typography } = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { ...typography.label, letterSpacing: 0, fontSize: 11, marginTop: 2 },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
          height: 60 + bottomPad,
          paddingTop: 6,
          paddingBottom: bottomPad,
        },
        tabBarIcon: renderTabIcon(route.name, colors.primaryContainer),
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Contacts" component={ContactsTab} />
      <Tab.Screen name="Location" component={LocationTab} />
      <Tab.Screen name="Assistant" component={AssistantTab} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
