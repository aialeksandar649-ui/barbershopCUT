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

export default function SignInScreen() {
  const { t } = useLocale();
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError(t('auth.errorInvalidCredentials'));
      return;
    }
    setLoading(true);
    const { error: err } = await signIn(email.trim(), password);
    setLoading(false);
    if (err) {
      setError(t('auth.errorInvalidCredentials'));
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
        {t('auth.signIn')}
      </Text>
      <View style={{ marginTop: sectionGap }}>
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
          autoComplete="password"
          large
        />
        {error ? (
          <Text variant="caption" color="error" style={{ marginBottom: spacing.md }}>
            {error}
          </Text>
        ) : null}
        <Button
          variant="cta"
          title={t('auth.signIn')}
          onPress={handleSignIn}
          loading={loading}
          fullWidth
        />
      </View>
      <View style={{ marginTop: spacing.lg }}>
        <Link href="/(auth)/sign-up" asChild>
          <Button variant="outline" title={t('auth.signUp')} fullWidth />
        </Link>
      </View>
      <View style={{ marginTop: spacing.md }}>
        <Text
          variant="caption"
          color="textMuted"
          style={{ textAlign: 'center' }}
        >
          Želite da vidite admin panel? Prijavite se sa:
        </Text>
        <Text
          variant="caption"
          color="textMuted"
          style={{ textAlign: 'center', marginTop: 4 }}
        >
          Email: admin@gmail.com
        </Text>
        <Text
          variant="caption"
          color="textMuted"
          style={{ textAlign: 'center' }}
        >
          Lozinka: 123456
        </Text>
      </View>
    </ScreenContainer>
  );
}
