import { Redirect } from 'expo-router';
import { Stack } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { colors } from '../../src/theme/colors';

/**
 * App shell (post-auth). Redirects to sign-in if no session; otherwise renders client/barber/admin by route.
 */
export default function AppLayout() {
  const { session, loading } = useAuth();

  if (!loading && !session) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.backgroundPure },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="(client)" />
      <Stack.Screen name="(barber)" />
      <Stack.Screen name="(admin)" />
    </Stack>
  );
}
