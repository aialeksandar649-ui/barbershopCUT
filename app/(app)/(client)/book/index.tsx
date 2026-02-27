import { useRouter } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { ScrollView, TouchableOpacity, View, ImageBackground, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBooking } from '../../../../src/contexts/BookingContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { useServices } from '../../../../src/hooks';
import { Text } from '../../../../src/components/ui';
import { safePush } from '../../../../src/lib/navigation';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';
import type { Service } from '../../../../src/types/database';

const HERO_HEIGHT_RATIO = 0.32;
const THUMB_SIZE = 56;

export default function BookServiceScreen() {
  const { t } = useLocale();
  const { setService } = useBooking();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HERO_HEIGHT_RATIO;
  const { data: services, loading, error } = useServices();

  const onSelect = (service: Service) => {
    setService(service);
    safePush(router, { pathname: '/book/barber', params: { serviceId: service.id } });
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../../assets/book-hero.png')}
        style={[styles.hero, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.heroOverlay]} />
      </ImageBackground>

      <Text variant="h2" color="text" style={[styles.sectionTitle, { marginTop: sectionGap, marginHorizontal: spacing.lg + insets.left }]}>
        {t('booking.selectService')}
      </Text>

      {loading && (
        <Text variant="body" color="textMuted" style={[styles.message, { marginHorizontal: spacing.lg + insets.left }]}>
          {t('common.loading')}
        </Text>
      )}
      {error && (
        <Text variant="body" color="error" style={[styles.message, { marginHorizontal: spacing.lg + insets.left }]}>
          {t('booking.errorCreate')}
        </Text>
      )}
      {!loading && !error && services.length === 0 && (
        <Text variant="body" color="textMuted" style={[styles.message, { marginHorizontal: spacing.lg + insets.left }]}>
          {t('booking.noServices')}
        </Text>
      )}
      {!loading && services.length > 0 && (
        <ScrollView
          style={styles.list}
          contentContainerStyle={[styles.listContent, { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}
          showsVerticalScrollIndicator={false}
        >
          {services.map((s) => (
            <TouchableOpacity
              key={s.id}
              onPress={() => onSelect(s)}
              activeOpacity={0.8}
              style={styles.listRow}
            >
              <View style={styles.thumb}>
                <Text style={styles.thumbText}>{s.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.rowContent}>
                <Text style={styles.serviceName}>{s.name}</Text>
                <Text variant="body" color="textSecondary" style={styles.meta}>
                  {s.duration_minutes} {t('booking.min')} · €{Number(s.price).toFixed(2)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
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
  sectionTitle: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    textAlign: 'center',
  },
  message: {
    marginTop: spacing.lg,
  },
  list: {
    flex: 1,
    marginTop: spacing.md,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: colors.listSeparator,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  thumbText: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  rowContent: {
    flex: 1,
  },
  serviceName: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: 2,
  },
  meta: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
});
