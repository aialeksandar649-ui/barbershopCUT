import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../../src/contexts/LocaleContext';
import { colors } from '../../../src/theme/colors';
import { fontSizes } from '../../../src/theme/typography';

export default function ClientTabLayout() {
  const { t } = useLocale();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.backgroundPure },
        tabBarStyle: {
          backgroundColor: colors.backgroundPure,
          borderTopColor: colors.listSeparator,
          borderTopWidth: 1,
          elevation: 0,
          shadowOpacity: 0,
          shadowOffset: { width: 0, height: 0 },
          shadowRadius: 0,
        },
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: fontSizes.xs },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.client.home'),
          tabBarLabel: t('tabs.client.home'),
          tabBarIcon: ({ focused, color }) => <Ionicons name="home-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: t('tabs.client.book'),
          tabBarLabel: t('tabs.client.book'),
          tabBarIcon: ({ focused, color }) => <Ionicons name="cut-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          title: t('tabs.client.appointments'),
          tabBarLabel: t('tabs.client.appointments'),
          tabBarIcon: ({ focused, color }) => <Ionicons name="calendar-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="notifications/index"
        options={{
          title: t('tabs.client.notifications'),
          tabBarLabel: t('tabs.client.notifications'),
          tabBarIcon: ({ focused, color }) => <Ionicons name="notifications-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.client.profile'),
          tabBarLabel: t('tabs.client.profile'),
          tabBarIcon: ({ focused, color }) => <Ionicons name="settings-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="reviews"
        options={{
          href: null,
          title: t('reviewsPage.title'),
        }}
      />
    </Tabs>
  );
}
