import { useWindowDimensions } from 'react-native';
import { View, ImageBackground, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { Text } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';

const HERO_HEIGHT_RATIO = 0.28;

export default function PrivacyScreen() {
  const { t } = useLocale();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const heroHeight = height * HERO_HEIGHT_RATIO;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}
      showsVerticalScrollIndicator={false}
    >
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
        {t('profile.privacyPolicy')}
      </Text>

      <View style={[styles.content, { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}>
        <Text variant="body" color="textSecondary" style={styles.body}>
          {t('profile.privacyPolicyText')}
        </Text>
      </View>
    </ScrollView>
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
  content: {
    paddingTop: spacing.sm,
  },
  body: {
    lineHeight: 24,
  },
});
