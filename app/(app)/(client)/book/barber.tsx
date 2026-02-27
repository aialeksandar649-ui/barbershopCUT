import { useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScrollView, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useBooking } from '../../../../src/contexts/BookingContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { useBarbers, useServices } from '../../../../src/hooks';
import { safePush, safeReplace } from '../../../../src/lib/navigation';
import { ScreenContainer, Text, Button } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing, screenTitleTop, subtitleGap, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';
import type { Barber } from '../../../../src/types/database';

const LIST_ITEM_VERTICAL_PADDING = 20;
const CIRCLE_SIZE = 56;
const CIRCLE_BORDER_WIDTH = 1;

function normalizeParam(p: string | string[] | undefined): string | null {
  if (p == null) return null;
  return Array.isArray(p) ? (p[0] ?? null) : p;
}

export default function BookBarberScreen() {
  const { t } = useLocale();
  const params = useLocalSearchParams<{ serviceId?: string | string[] }>();
  const serviceId = normalizeParam(params.serviceId);
  const { service, setService, setBarber } = useBooking();
  const { data: services, loading: servicesLoading } = useServices();
  const router = useRouter();
  const { data: barbers, loading, error } = useBarbers();

  const selectedService = service ?? (serviceId && services?.length ? services.find((s) => s.id === serviceId) ?? null : null);

  useEffect(() => {
    if (!service && selectedService) setService(selectedService);
  }, [service, selectedService, setService]);

  const shouldRedirect = !selectedService && (!serviceId || (!servicesLoading && services.length > 0));
  useEffect(() => {
    if (shouldRedirect) safeReplace(router, '/book');
  }, [shouldRedirect]);

  const onSelect = (barber: Barber) => {
    setBarber(barber);
    safePush(router, { pathname: '/book/slots', params: { serviceId: selectedService?.id ?? undefined, barberId: barber.id } });
  };

  if (!selectedService) {
    if (serviceId && (servicesLoading || services.length === 0)) {
      return <ScreenContainer style={styles.screen}><Text variant="body" color="textMuted">{t('common.loading')}</Text></ScreenContainer>;
    }
    return null;
  }

  return (
    <ScreenContainer style={styles.screen}>
      <View style={styles.header}>
        <Text variant="h2" color="text" style={styles.title}>
          {t('booking.stepBarber')}
        </Text>
        <Text variant="body" color="textSecondary" style={styles.subtitle}>
          {t('booking.selectBarber')}
        </Text>
      </View>
      {loading && (
        <Text variant="body" color="textMuted" style={styles.message}>
          {t('common.loading')}
        </Text>
      )}
      {error && (
        <Text variant="body" color="error" style={styles.message}>
          {t('booking.errorCreate')}
        </Text>
      )}
      {!loading && !error && barbers.length === 0 && (
        <Text variant="body" color="textMuted" style={styles.message}>
          {t('booking.noBarbers')}
        </Text>
      )}
      {!loading && barbers.length > 0 && (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {barbers.map((b, index) => (
            <TouchableOpacity
              key={b.id}
              onPress={() => onSelect(b)}
              activeOpacity={0.8}
              style={styles.rowWrapper}
            >
              {index > 0 && <View style={styles.separator} />}
              <View style={styles.row}>
                <View style={styles.circle}>
                  <Text variant="h3" color="text" style={styles.circleText}>
                    {b.display_name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.textBlock}>
                  <Text variant="h3" color="text" style={styles.locationName}>
                    {b.display_name}
                  </Text>
                  <Text variant="body" color="listSubtext" style={styles.address}>
                    {t(`booking.profession${(b.profession ?? 'pocetnik').charAt(0).toUpperCase()}${(b.profession ?? 'pocetnik').slice(1)}`)}
                  </Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
      <Button
        variant="ghost"
        title={t('common.back')}
        onPress={() => router.back()}
        style={styles.backButton}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.backgroundPure,
  },
  header: {
    paddingTop: screenTitleTop,
    paddingHorizontal: spacing.lg,
    marginBottom: subtitleGap,
  },
  title: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSizes.base,
  },
  message: {
    marginTop: spacing.lg,
    marginHorizontal: spacing.lg,
  },
  list: {
    flex: 1,
    marginTop: sectionGap,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  rowWrapper: {
    paddingVertical: LIST_ITEM_VERTICAL_PADDING,
  },
  separator: {
    height: 1,
    backgroundColor: colors.listSeparator,
    marginBottom: LIST_ITEM_VERTICAL_PADDING,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: colors.surface,
    borderWidth: CIRCLE_BORDER_WIDTH,
    borderColor: colors.text,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  circleText: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
  },
  textBlock: {
    flex: 1,
  },
  locationName: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    marginBottom: 4,
  },
  address: {
    fontSize: fontSizes.sm,
  },
  arrow: {
    fontSize: 28,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  backButton: {
    marginTop: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
});
