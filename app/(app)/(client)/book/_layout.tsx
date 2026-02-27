import { Stack } from 'expo-router';
import { BookingProvider } from '../../../../src/contexts/BookingContext';
import { colors } from '../../../../src/theme/colors';

export default function BookLayout() {
  return (
    <BookingProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.backgroundPure },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="barber" />
        <Stack.Screen name="slots" />
        <Stack.Screen name="confirm" />
      </Stack>
    </BookingProvider>
  );
}
