import { useState } from 'react';
import { useWindowDimensions, Alert } from 'react-native';
import { ImageBackground, ScrollView, View, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { Text } from '../../../../src/components/ui';
import { supabase } from '../../../../src/lib/supabase';
import { safePush, safeReplace } from '../../../../src/lib/navigation';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';

const HERO_HEIGHT_RATIO = 0.32;
const ROW_MIN_HEIGHT = 56;
const ICON_SIZE = 24;

function AccountRow({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
}) {
  const content = (
    <View style={styles.row}>
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.text} />
    </View>
  );
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.rowTouchable}>
        {content}
      </TouchableOpacity>
    );
  }
  return <View style={styles.rowTouchable}>{content}</View>;
}

export default function AccountScreen() {
  const { t } = useLocale();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { session, signOut } = useAuth();
  const heroHeight = height * HERO_HEIGHT_RATIO;
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = () => {
    if (!session?.user?.id || deleting) return;

    Alert.alert(
      t('profile.deleteMyAccount'),
      t('booking.cancelConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.ok'),
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleting(true);

              const {
                data: { session: currentSession },
                error: sessionError,
              } = await supabase.auth.getSession();

              if (sessionError || !currentSession?.access_token) {
                Alert.alert(t('profile.deleteMyAccount'), 'Nije moguće učitati sesiju.');
                setDeleting(false);
                return;
              }

              const fnUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/delete-account`;
              const resp = await fetch(fnUrl, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  apikey: String(process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''),
                  Authorization: `Bearer ${currentSession.access_token}`,
                },
                body: '{}',
              });
              let data: any = null;
              try {
                data = await resp.json();
              } catch {
                data = null;
              }
              const error = resp.ok ? null : new Error((data && (data.error || data.message)) || `HTTP ${resp.status}`);

              if (error) {
                Alert.alert(t('profile.deleteMyAccount'), error.message ?? 'Delete failed');
                setDeleting(false);
                return;
              }
              if (!data?.ok) {
                Alert.alert(t('profile.deleteMyAccount'), 'Delete failed');
                setDeleting(false);
                return;
              }
              // Ako je sve prošlo, odjavi korisnika i vrati ga na login
              await signOut();
              safeReplace(router, '/(auth)/sign-in');
            } catch (e) {
              const msg = e instanceof Error ? e.message : String(e);
              Alert.alert(t('profile.deleteMyAccount'), msg);
              setDeleting(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <TouchableOpacity
        style={[styles.backBtn, { top: insets.top + spacing.sm }]}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={28} color={colors.text} />
      </TouchableOpacity>

      <ImageBackground
        source={require('../../../../assets/profile-settings-hero.png')}
        style={[styles.hero, { width, height: heroHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.heroOverlay]} />
      </ImageBackground>

      <Text variant="h1" color="text" style={[styles.title, { marginHorizontal: spacing.lg + insets.left }]}>
        {t('profile.myAccount')}
      </Text>

      <View style={styles.divider} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: spacing.lg + insets.left,
            paddingRight: spacing.lg + insets.right,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <AccountRow
          icon={<Ionicons name="lock-closed-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.privacyPolicy')}
          onPress={() => safePush(router, '/profile/privacy')}
        />
        <AccountRow
          icon={<Ionicons name="document-text-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.termsOfUse')}
          onPress={() => safePush(router, '/profile/terms')}
        />
        <AccountRow
          icon={<Ionicons name="information-circle-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.aboutApp')}
          onPress={() => safePush(router, '/profile/about')}
        />
        <AccountRow
          icon={<Ionicons name="trash-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.deleteMyAccount')}
          onPress={handleDeleteAccount}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  backBtn: {
    position: 'absolute',
    left: spacing.lg,
    zIndex: 10,
  },
  hero: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  heroOverlay: {
    backgroundColor: colors.heroOverlay,
  },
  title: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    textAlign: 'center',
    marginTop: sectionGap,
    marginBottom: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.listSeparator,
    marginHorizontal: spacing.lg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: sectionGap,
    paddingBottom: spacing.xl,
  },
  rowTouchable: {
    minHeight: ROW_MIN_HEIGHT,
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.listSeparator,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    marginRight: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowLabel: {
    flex: 1,
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
});
