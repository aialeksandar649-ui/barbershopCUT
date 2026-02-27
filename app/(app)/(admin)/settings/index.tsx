import { useWindowDimensions, ImageBackground, ScrollView, View, TouchableOpacity, StyleSheet } from 'react-native';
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

const HEADER_HEIGHT_RATIO = 0.32;
const ROW_MIN_HEIGHT = 56;
const ICON_SIZE = 24;

function SettingsRow({
  icon,
  label,
  onPress,
  last,
}: {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  last?: boolean;
}) {
  const rowStyle = [styles.rowTouchable, last && styles.rowTouchableLast];
  const content = (
    <View style={styles.row}>
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </View>
  );
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={rowStyle}>
        {content}
      </TouchableOpacity>
    );
  }
  return <View style={rowStyle}>{content}</View>;
}

export default function AdminSettingsScreen() {
  const { t } = useLocale();
  const { signOut, role } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../../assets/profile-settings-hero.png')}
        style={[styles.header, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.headerOverlay]} />
        <View style={styles.headerContent}>
          <Text variant="h1" color="text" style={styles.headerTitle}>
            {t('app.name')}
          </Text>
          <Text variant="h2" color="text" style={styles.headerSubtitle}>
            {t('tabs.admin.settings')}
          </Text>
        </View>
      </ImageBackground>

      <View style={[styles.divider, { marginHorizontal: spacing.lg + insets.left }]} />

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
        <View style={styles.listBlock}>
          <SettingsRow
            icon={<Ionicons name="time-outline" size={ICON_SIZE} color={colors.text} />}
            label={t('admin.shopHours')}
            onPress={() => safePush(router, '/settings/hours')}
          />
          <SettingsRow
            icon={<Ionicons name="language-outline" size={ICON_SIZE} color={colors.text} />}
            label={t('settings.defaultLanguage')}
            onPress={() => safePush(router, '/settings/language')}
          />
          <SettingsRow
            icon={<Ionicons name="log-out-outline" size={ICON_SIZE} color={colors.text} />}
            label={t('profile.logout')}
            onPress={async () => {
              await signOut();
              safeReplace(router, '/(auth)/sign-in');
            }}
          />
          {role === 'admin' && (
            <>
              <SettingsRow
                icon={<Ionicons name="swap-horizontal-outline" size={ICON_SIZE} color={colors.text} />}
                label={t('profile.devBackToClient')}
                onPress={() => safeReplace(router, '/(app)/(client)')}
              />
              <SettingsRow
                icon={<Ionicons name="cut-outline" size={ICON_SIZE} color={colors.text} />}
                label={t('profile.viewAsBarber')}
                onPress={() => safeReplace(router, '/(app)/(barber)')}
                last
              />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  header: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  headerOverlay: {
    backgroundColor: colors.heroOverlay,
  },
  headerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  headerSubtitle: {
    marginTop: spacing.xs,
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.listSeparator,
    marginTop: 0,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: sectionGap,
    paddingBottom: spacing['2xl'],
  },
  listBlock: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  rowTouchable: {
    minHeight: ROW_MIN_HEIGHT,
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.listSeparator,
  },
  rowTouchableLast: {
    borderBottomWidth: 0,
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
    fontSize: fontSizes.base,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
});
