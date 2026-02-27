import { useWindowDimensions } from 'react-native';
import { ImageBackground, ScrollView, View, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { Text } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';

const HERO_HEIGHT_RATIO = 0.32;
const ROW_MIN_HEIGHT = 56;
const ICON_SIZE = 24;

const CONTACT_NUMBER = '+38766280062';
const INSTAGRAM_HANDLE = '@nexaiweb';
const APP_VERSION = '1.1';

function InfoRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  const content = (
    <View style={styles.row}>
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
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

export default function AboutScreen() {
  const { t } = useLocale();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const heroHeight = height * HERO_HEIGHT_RATIO;

  const openWhatsApp = () => Linking.openURL(`https://wa.me/${CONTACT_NUMBER.replace(/\D/g, '')}`);
  const openInstagram = () => Linking.openURL('https://www.instagram.com/nexaiweb');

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
        {t('profile.aboutTitle')}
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
        <InfoRow
          icon={<Ionicons name="logo-whatsapp" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.contact')}
          value={CONTACT_NUMBER}
          onPress={openWhatsApp}
        />
        <InfoRow
          icon={<Ionicons name="logo-instagram" size={ICON_SIZE} color={colors.text} />}
          label="Instagram"
          value={INSTAGRAM_HANDLE}
          onPress={openInstagram}
        />
        <InfoRow
          icon={<Ionicons name="information-circle-outline" size={ICON_SIZE} color={colors.text} />}
          label={t('profile.appVersion')}
          value={APP_VERSION}
        />

        <Text variant="body" color="textSecondary" style={styles.footer}>
          {t('profile.aboutFooter')}
        </Text>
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
  rowValue: {
    fontSize: fontSizes.lg,
    color: colors.text,
  },
  footer: {
    marginTop: sectionGap,
    textAlign: 'center',
    lineHeight: 22,
  },
});
