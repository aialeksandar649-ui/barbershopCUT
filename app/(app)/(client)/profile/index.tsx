import { useWindowDimensions } from 'react-native';
import { ImageBackground, ScrollView, View, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { Text } from '../../../../src/components/ui';
import { safePush, safeReplace } from '../../../../src/lib/navigation';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';

const HERO_HEIGHT_RATIO = 0.32;
const ROW_MIN_HEIGHT = 56;
const ICON_SIZE = 24;

function SettingsRow({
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
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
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

export default function ClientProfileScreen() {
  const { t } = useLocale();
  const { signOut, role } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const heroHeight = height * HERO_HEIGHT_RATIO;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../../assets/profile-settings-hero.png')}
        style={[styles.hero, { width, height: heroHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.heroOverlay]} />
        <View style={styles.heroContent}>
          <Text variant="h1" color="text" style={styles.heroTitle}>
            {t('profile.settingsTitle')}
          </Text>
        </View>
      </ImageBackground>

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
        <SettingsRow
          icon={<Ionicons name="person-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.userProfile')}
          onPress={() => safePush(router, '/profile/edit')}
        />
        <SettingsRow
          icon={<Ionicons name="settings-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.myAccount')}
          onPress={() => safePush(router, '/profile/account')}
        />
        <SettingsRow
          icon={<Ionicons name="notifications-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.notifications')}
          onPress={() => safePush(router, '/profile/notifications')}
        />
        <SettingsRow
          icon={<Ionicons name="language-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.language')}
          onPress={() => safePush(router, '/profile/language')}
        />
        <SettingsRow
          icon={<Ionicons name="log-out-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.logout')}
          onPress={async () => {
            await signOut();
            safeReplace(router, '/(auth)/sign-in');
          }}
        />

        {(role === 'admin' || role === 'barber') && (
          <View style={styles.devSection}>
            <Text variant="caption" color="textMuted" style={styles.devLabel}>
              {t('profile.devPreview')}
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.devBtnWrapper}
              onPress={() => safeReplace(router, '/(app)/(barber)')}
            >
              <Text style={styles.devBtnText}>{t('profile.viewAsBarber')}</Text>
            </TouchableOpacity>
            {role === 'admin' && (
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.devBtnWrapper}
                onPress={() => safeReplace(router, '/(app)/(admin)')}
              >
                <Text style={styles.devBtnText}>{t('profile.viewAsAdmin')}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  hero: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  heroOverlay: {
    backgroundColor: colors.heroOverlay,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.bold,
    color: colors.text,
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
  devSection: {
    marginTop: sectionGap,
    gap: spacing.sm,
  },
  devLabel: {
    marginBottom: spacing.xs,
  },
  devBtnWrapper: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 999,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  devBtnText: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
});
