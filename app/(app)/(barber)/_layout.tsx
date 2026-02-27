import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../../src/contexts/LocaleContext';
import { colors } from '../../../src/theme/colors';
import { fontSizes } from '../../../src/theme/typography';

export default function BarberTabLayout() {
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
          title: t('tabs.barber.schedule'),
          tabBarLabel: t('tabs.barber.schedule'),
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          title: t('tabs.barber.appointments'),
          tabBarLabel: t('tabs.barber.appointments'),
          tabBarIcon: ({ color, size }) => <Ionicons name="list-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.barber.profile'),
          tabBarLabel: t('tabs.barber.profile'),
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="breaks" options={{ href: null }} />
    </Tabs>
  );
}
