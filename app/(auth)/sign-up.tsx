import { useState } from 'react';
import { View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';
import { useLocale } from '../../src/contexts/LocaleContext';
import { ScreenContainer, Text, Button, Input } from '../../src/components/ui';
import { safeReplace } from '../../src/lib/navigation';
import { colors } from '../../src/theme/colors';
import { spacing, screenTitleTop, sectionGap } from '../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../src/theme/typography';

export default function SignUpScreen() {
  const { t } = useLocale();
  const { signUp } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    setError('');
    if (!email.trim() || !password || !fullName.trim()) {
      setError(t('auth.errorSignUp'));
      return;
    }
    setLoading(true);
    const { error: err } = await signUp(email.trim(), password, fullName.trim());
    setLoading(false);
    if (err) {
      setError(t('auth.errorSignUp'));
      return;
    }
    safeReplace(router, '/');
  };

  return (
    <ScreenContainer style={{ backgroundColor: colors.backgroundPure }}>
      <Text variant="h1" color="text" style={{ marginTop: screenTitleTop, fontSize: fontSizes['3xl'], fontWeight: fontWeights.bold }}>
        {t('app.name')}
      </Text>
      <Text variant="h3" color="textSecondary" style={{ marginTop: spacing.md }}>
        {t('auth.signUp')}
      </Text>
      <View style={{ marginTop: sectionGap }}>
        <Input
          label={t('auth.fullName')}
          value={fullName}
          onChangeText={setFullName}
          placeholder={t('auth.fullName')}
          autoComplete="name"
          large
        />
        <Input
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          placeholder={t('auth.placeholderEmail')}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          large
        />
        <Input
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          placeholder={t('auth.placeholderPassword')}
          secureTextEntry
          autoComplete="password-new"
          large
        />
        {error ? (
          <Text variant="caption" color="error" style={{ marginBottom: spacing.md }}>
            {error}
          </Text>
        ) : null}
        <Button
          variant="cta"
          title={t('auth.signUp')}
          onPress={handleSignUp}
          loading={loading}
          fullWidth
        />
      </View>
      <View style={{ marginTop: spacing.lg }}>
        <Link href="/(auth)/sign-in" asChild>
          <Button variant="outline" title={t('auth.signIn')} fullWidth />
        </Link>
      </View>
    </ScreenContainer>
  );
}
