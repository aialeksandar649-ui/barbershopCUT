import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../src/contexts/AuthContext';
import { useLocale } from '../src/contexts/LocaleContext';
import { ScreenContainer, Text } from '../src/components/ui';
import { colors } from '../src/theme/colors';
import { spacing } from '../src/theme/spacing';

/**
 * Auth gate: no session → sign-in; session + profile → role-based app; loading → spinner.
 */
export default function Index() {
  const { t } = useLocale();
  const { session, profile, role, loading } = useAuth();

  if (loading) {
    return (
      <ScreenContainer padded>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md }}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text variant="body" color="textSecondary">{t('common.loading')}</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  if (!profile) {
    return (
      <ScreenContainer padded>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md }}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text variant="body" color="textSecondary">{t('common.loading')}</Text>
        </View>
      </ScreenContainer>
    );
  }

  switch (role) {
    case 'barber':
      return <Redirect href="/(app)/(barber)" />;
    case 'admin':
      return <Redirect href="/(app)/(admin)" />;
    case 'client':
    default:
      return <Redirect href="/(app)/(client)" />;
  }
}
