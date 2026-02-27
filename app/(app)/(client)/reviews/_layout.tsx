import { Stack } from 'expo-router';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { colors } from '../../../../src/theme/colors';
import { fontSizes } from '../../../../src/theme/typography';

export default function ReviewsLayout() {
  const { t } = useLocale();

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.backgroundPure },
        headerTintColor: colors.text,
        headerTitleStyle: { fontSize: fontSizes.lg, fontWeight: '600' },
        headerBackTitle: t('common.back'),
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: t('reviewsPage.title') }} />
    </Stack>
  );
}
