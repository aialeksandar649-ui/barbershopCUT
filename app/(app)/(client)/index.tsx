import { useCallback } from 'react';
import { useWindowDimensions } from 'react-native';
import { ImageBackground, View, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text, Button } from '../../../src/components/ui';
import { useLocale } from '../../../src/contexts/LocaleContext';
import { useShopSettings, useReviews } from '../../../src/hooks';
import { safePush } from '../../../src/lib/navigation';
import { colors } from '../../../src/theme/colors';
import { spacing, sectionGap } from '../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../src/theme/typography';

const HERO_HEIGHT_RATIO = 0.58;
const REVIEW_CARD_MIN_HEIGHT = 260;
const HOURS_CARD_BORDER_RADIUS = 16;

export default function ClientHomeScreen() {
  const { t } = useLocale();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { data: shopSettings } = useShopSettings();
  const { data: reviews, refetch: refetchReviews } = useReviews();
  useFocusEffect(useCallback(() => { refetchReviews(); }, [refetchReviews]));
  const heroHeight = height * HERO_HEIGHT_RATIO;
  const openTime = shopSettings?.open_time ?? '09:00';
  const closeTime = shopSettings?.close_time ?? '21:00';
  const hoursRange = `${openTime} - ${closeTime}`;

  const reviewCount = reviews.length;
  const averageRating = reviewCount > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviewCount
    : 0;
  const fullStars = Math.round(averageRating);
  const displayRating = reviewCount > 0 ? `${averageRating.toFixed(1)} (${reviewCount})` : null;

  const dayCards = [
    { label: t('home.dayPon'), isWeekend: false },
    { label: t('home.dayUto'), isWeekend: false },
    { label: t('home.daySre'), isWeekend: false },
    { label: t('home.dayCet'), isWeekend: false },
    { label: t('home.dayPet'), isWeekend: false },
    { label: t('home.daySub'), isWeekend: true },
    { label: t('home.dayNed'), isWeekend: true },
  ];

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground
          source={require('../../../assets/hero-barbershop.png')}
          style={[styles.hero, { width, height: heroHeight, paddingTop: insets.top }]}
          resizeMode="cover"
        >
          <View style={[StyleSheet.absoluteFill, styles.heroOverlay]} />
          <View style={styles.heroContent}>
            <Text variant="h1" color="text" style={styles.heroTitle}>
              {t('app.name')}
            </Text>
            <Text variant="h2" color="text" style={styles.heroSubtitle}>
              {t('home.title')}
            </Text>
          </View>
          <View style={styles.heroFooter}>
            <Button
              variant="cta"
              title={t('home.bookCta')}
              onPress={() => safePush(router, '/book')}
              style={styles.bookBtn}
            />
          </View>
        </ImageBackground>

        <View style={[styles.contentInner, { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}>
          {/* Ko smo mi? + Kontakt (prvi) */}
          <Text variant="h2" color="text" style={styles.sectionTitle}>
            {t('home.aboutTitle')}
          </Text>
          <Text variant="body" color="textSecondary" style={styles.aboutText}>
            {t('home.aboutText')}
          </Text>
          <Text variant="h2" color="text" style={styles.sectionTitle}>
            {t('home.contactTitle')}
          </Text>
          <View style={styles.contactRow}>
            <TouchableOpacity style={styles.contactItem} onPress={() => Linking.openURL('tel:00000')}>
              <Ionicons name="call-outline" size={28} color={colors.textMuted} />
              <Text variant="body" color="text" style={styles.contactLabel}>{t('home.contactPhoneNumber')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactItem} onPress={() => Linking.openURL(t('home.contactInstagramUrl'))}>
              <Ionicons name="logo-instagram" size={28} color={colors.textMuted} />
              <Text variant="body" color="text" style={styles.contactLabel}>{t('home.contactInstagram')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactItem} onPress={() => Linking.openURL(t('home.contactFacebookUrl'))}>
              <Ionicons name="logo-facebook" size={28} color={colors.textMuted} />
              <Text variant="body" color="text" style={styles.contactLabel}>{t('home.contactFacebook')}</Text>
            </TouchableOpacity>
          </View>

          {/* Recenzije */}
          <Text variant="body" color="text" style={styles.sectionSubtitle}>
            {t('home.reviewsTitle')}
          </Text>
          <Text variant="h1" color="text" style={styles.sectionHeading}>
            {t('home.reviewsSubtitle')}
          </Text>
          <View style={[styles.reviewCardWrap, { width: width - (spacing.lg + insets.left) * 2 }]}>
            <ImageBackground
              source={require('../../../assets/hero-barbershop.png')}
              style={styles.reviewCardBg}
              resizeMode="cover"
            >
              <View style={[StyleSheet.absoluteFill, styles.reviewCardOverlay]} />
              <View style={styles.reviewCardInner}>
                <View style={styles.starsAndNumberRow}>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Ionicons
                        key={i}
                        name={i <= fullStars ? 'star' : 'star-outline'}
                        size={28}
                        color={colors.gold}
                      />
                    ))}
                  </View>
                  {displayRating != null && (
                    <Text style={styles.ratingNumber}>{displayRating}</Text>
                  )}
                </View>
                {reviewCount > 0 ? (
                  <Text variant="body" color="text" style={styles.reviewText} numberOfLines={3}>
                    {reviews[0].body}
                  </Text>
                ) : (
                  <Text variant="body" color="text" style={styles.reviewText}>
                    {t('home.reviewsTestimonial')}
                  </Text>
                )}
                <Button
                  variant="cta"
                  title={t('home.reviewsButton')}
                  onPress={() => safePush(router, '/reviews')}
                  style={styles.reviewsBtn}
                />
              </View>
            </ImageBackground>
          </View>

          {/* Poseti nas / Radno vreme */}
          <Text variant="body" color="text" style={styles.sectionSubtitle}>
            {t('home.visitUs')}
          </Text>
          <Text variant="h1" color="text" style={styles.sectionHeading}>
            {t('home.findUsToday')}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hoursScrollContent}
            style={styles.hoursScroll}
          >
            {dayCards.map(({ label, isWeekend }) => (
              <View key={label} style={styles.hoursCard}>
                <Text style={styles.hoursCardDay}>{label}</Text>
                <Text style={styles.hoursCardTime}>{isWeekend ? t('home.hoursClosed') : hoursRange}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  hero: {
    width: '100%',
    justifyContent: 'space-between',
  },
  heroFooter: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
  heroOverlay: {
    backgroundColor: colors.heroOverlay,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  heroTitle: {
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.bold,
    textAlign: 'center',
    color: colors.text,
  },
  heroSubtitle: {
    marginTop: spacing.sm,
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    textAlign: 'center',
    color: colors.text,
  },
  scroll: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flexGrow: 1,
    backgroundColor: '#000000',
  },
  contentInner: {
    paddingTop: sectionGap,
    paddingBottom: spacing['2xl'],
    alignItems: 'center',
  },
  bookBtn: {
    alignSelf: 'center',
  },
  sectionTitle: {
    marginBottom: spacing.sm,
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    textAlign: 'center',
  },
  aboutText: {
    marginBottom: sectionGap,
    lineHeight: 24,
    textAlign: 'center',
  },
  contactRow: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: spacing.xl,
    marginBottom: sectionGap,
  },
  contactItem: {
    alignItems: 'center',
    minWidth: 90,
  },
  contactLabel: {
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.normal,
    textAlign: 'center',
    color: '#FFFFFF',
    marginBottom: spacing.xs,
  },
  sectionHeading: {
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.bold,
    textAlign: 'center',
    color: '#FFFFFF',
    marginBottom: spacing.lg,
  },
  reviewCardWrap: {
    minHeight: REVIEW_CARD_MIN_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: sectionGap,
    alignSelf: 'center',
  },
  reviewCardBg: {
    minHeight: REVIEW_CARD_MIN_HEIGHT,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  reviewCardOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  reviewCardInner: {
    alignItems: 'center',
    zIndex: 1,
  },
  starsAndNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  ratingNumber: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.gold,
  },
  reviewText: {
    textAlign: 'center',
    lineHeight: 22,
    color: '#FFFFFF',
    fontSize: fontSizes.sm,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  reviewsBtn: {
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
  },
  hoursScroll: {
    alignSelf: 'stretch',
    marginHorizontal: -(spacing.lg),
  },
  hoursScrollContent: {
    paddingHorizontal: spacing.lg,
    paddingRight: spacing.lg,
  },
  hoursCard: {
    width: 96,
    marginRight: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: HOURS_CARD_BORDER_RADIUS,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hoursCardDay: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: '#000000',
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  hoursCardTime: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.normal,
    color: '#000000',
  },
});
