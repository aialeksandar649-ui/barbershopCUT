import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../../src/contexts/LocaleContext';
import { colors } from '../../../src/theme/colors';
import { fontSizes } from '../../../src/theme/typography';

export default function AdminTabLayout() {
  const { t } = useLocale();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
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
          title: t('tabs.admin.dashboard'),
          tabBarLabel: t('tabs.admin.dashboard'),
          tabBarIcon: ({ color }) => <Ionicons name="grid-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="barbers"
        options={{
          title: t('tabs.admin.barbers'),
          tabBarLabel: t('tabs.admin.barbers'),
          tabBarIcon: ({ color }) => <Ionicons name="people-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          title: t('tabs.admin.appointments'),
          tabBarLabel: t('tabs.admin.appointments'),
          tabBarIcon: ({ color }) => <Ionicons name="calendar-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: t('tabs.admin.services'),
          tabBarLabel: t('tabs.admin.services'),
          tabBarIcon: ({ color }) => <Ionicons name="list-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabs.admin.settings'),
          tabBarLabel: t('tabs.admin.settings'),
          tabBarIcon: ({ color }) => <Ionicons name="settings-outline" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
