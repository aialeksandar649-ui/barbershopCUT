import { Link, Stack } from 'expo-router';
import { ScreenContainer, Text, Button } from '../src/components/ui';
import { useLocale } from '../src/contexts/LocaleContext';
import { screenTitleTop, sectionGap } from '../src/theme/spacing';

export default function NotFoundScreen() {
  const { t } = useLocale();
  return (
    <>
      <Stack.Screen options={{ title: t('notFound.title'), headerShown: false }} />
      <ScreenContainer>
        <Text variant="h2" style={{ marginTop: screenTitleTop }}>
          {t('notFound.title')}
        </Text>
        <Link href="/(app)/(client)" asChild>
          <Button title={t('notFound.goHome')} variant="primary" style={{ marginTop: sectionGap }} />
        </Link>
      </ScreenContainer>
    </>
  );
}
