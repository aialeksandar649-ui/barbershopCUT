import { useMemo, useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScrollView, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameMonth,
  isBefore,
  startOfDay,
  addMonths,
  subMonths,
  isEqual,
} from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { useBooking } from '../../../../src/contexts/BookingContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { useShopSettings, useServices, useBarbers } from '../../../../src/hooks';
import { useBarberAvailability } from '../../../../src/hooks/useBarberAvailability';
import { getAvailableSlots, formatTimeInSarajevo, formatDateInSarajevo, TZ_SARAJEVO } from '../../../../src/lib/slots';
import { ScreenContainer, Text, Card, Button } from '../../../../src/components/ui';
import { safePush, safeReplace } from '../../../../src/lib/navigation';
import { colors } from '../../../../src/theme/colors';
import { spacing, screenTitleTop, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';

const WEEKDAY_KEYS = ['daySun', 'dayMon', 'dayTue', 'dayWed', 'dayThu', 'dayFri', 'daySat'] as const;
const MONDAY_FIRST_ORDER = [1, 2, 3, 4, 5, 6, 0]; // index 0 = Monday

function normalizeParam(p: string | string[] | undefined): string | null {
  if (p == null) return null;
  return Array.isArray(p) ? (p[0] ?? null) : p;
}

export default function BookSlotsScreen() {
  const { t, locale } = useLocale();
  const params = useLocalSearchParams<{ serviceId?: string | string[]; barberId?: string | string[] }>();
  const serviceId = normalizeParam(params.serviceId);
  const barberId = normalizeParam(params.barberId);
  const { service, barber, setService, setBarber, setSlot } = useBooking();
  const router = useRouter();
  const { data: shopSettings } = useShopSettings();
  const { data: services, loading: servicesLoading } = useServices();
  const { data: barbers, loading: barbersLoading } = useBarbers();

  const resolvedService = service ?? (serviceId && services?.length ? services.find((s) => s.id === serviceId) ?? null : null);
  const resolvedBarber = barber ?? (barberId && barbers?.length ? barbers.find((b) => b.id === barberId) ?? null : null);

  useEffect(() => {
    if (!service && resolvedService) setService(resolvedService);
    if (!barber && resolvedBarber) setBarber(resolvedBarber);
  }, [service, barber, resolvedService, resolvedBarber, setService, setBarber]);

  const today = useMemo(() => startOfDay(toZonedTime(new Date(), TZ_SARAJEVO)), []);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(today));
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => format(today, 'yyyy-MM-dd'));

  const { appointments, breaks, loading } = useBarberAvailability(
    resolvedBarber?.id ?? null,
    selectedDateStr
  );

  const slots = useMemo(() => {
    if (!selectedDateStr || !resolvedService || !resolvedBarber || !shopSettings) return [];
    const allSlots = getAvailableSlots(
      selectedDateStr,
      shopSettings.open_time,
      shopSettings.close_time,
      resolvedService.duration_minutes,
      appointments,
      breaks
    );

    // Filter out slots that have already passed if selected date is "today" in Sarajevo
    const nowSarajevo = toZonedTime(new Date(), TZ_SARAJEVO);
    const selectedDate = startOfDay(new Date(selectedDateStr));
    const isTodayInSarajevo = isEqual(selectedDate, today);

    const futureSlots = isTodayInSarajevo
      ? allSlots.filter((s) => s.start.getTime() > nowSarajevo.getTime())
      : allSlots;

    return futureSlots.slice(0, 20);
  }, [selectedDateStr, resolvedService, resolvedBarber, shopSettings, appointments, breaks, today]);

  const onSelectSlot = (start: Date, end: Date) => {
    setSlot({ start, end });
    safePush(router, '/book/confirm');
  };

  const calendarGrid = useMemo(() => {
    const start = startOfMonth(viewMonth);
    const end = endOfMonth(viewMonth);
    const days = eachDayOfInterval({ start, end });
    const dayOfWeek = getDay(start);
    const mondayFirstIndex = MONDAY_FIRST_ORDER.indexOf(dayOfWeek);
    const pad = Array(mondayFirstIndex).fill(null) as (Date | null)[];
    const row1 = [...pad, ...days.slice(0, 7 - mondayFirstIndex)];
    const rest = days.slice(7 - mondayFirstIndex);
    const rows: (Date | null)[][] = [row1];
    for (let i = 0; i < rest.length; i += 7) rows.push(rest.slice(i, i + 7));
    const lastRow = rows[rows.length - 1];
    if (lastRow.length < 7) rows[rows.length - 1] = [...lastRow, ...Array(7 - lastRow.length).fill(null)];
    return rows;
  }, [viewMonth]);

  const shouldRedirect = (!resolvedService || !resolvedBarber) && (
    (!serviceId && !barberId) || (!servicesLoading && !barbersLoading)
  );
  useEffect(() => {
    if (shouldRedirect) safeReplace(router, '/book');
  }, [shouldRedirect]);

  if (!resolvedService || !resolvedBarber) {
    if (serviceId != null || barberId != null) {
      if (servicesLoading || barbersLoading) {
        return (
          <ScreenContainer style={styles.screen}>
            <Text variant="body" color="textMuted" style={{ marginTop: spacing.xl }}>{t('common.loading')}</Text>
          </ScreenContainer>
        );
      }
    }
    return null;
  }

  const monthLabel = t(`booking.month${viewMonth.getMonth() + 1}`);
  const yearLabel = viewMonth.getFullYear();

  return (
    <ScreenContainer style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <Button variant="ghost" title={t('common.back')} onPress={() => router.back()} style={styles.backBtn} />

      <View style={styles.titleRow}>
        <TouchableOpacity onPress={() => setViewMonth((m) => subMonths(m, 1))} style={styles.monthNav} hitSlop={12}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text variant="h2" style={styles.title}>
          {monthLabel}, {yearLabel}
        </Text>
        <TouchableOpacity onPress={() => setViewMonth((m) => addMonths(m, 1))} style={styles.monthNav} hitSlop={12}>
          <Ionicons name="chevron-forward" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.weekdayRow}>
        {MONDAY_FIRST_ORDER.map((d) => (
          <Text key={d} variant="caption" color="textMuted" style={styles.weekdayCell}>
            {t(`booking.${WEEKDAY_KEYS[d]}`)}
          </Text>
        ))}
      </View>

      <View style={styles.calendarGrid}>
        {calendarGrid.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.calendarRow}>
            {row.map((day, colIndex) => {
              if (!day) return <View key={`e-${rowIndex}-${colIndex}`} style={styles.dayCell} />;
              const dateStr = format(day, 'yyyy-MM-dd');
              const isCurrentMonth = isSameMonth(day, viewMonth);
              const isPast = isBefore(day, today);
              const isSelected = selectedDateStr === dateStr;
              const canSelect = isCurrentMonth && !isPast;
              return (
                <TouchableOpacity
                  key={dateStr}
                  style={[styles.dayCell, !canSelect && styles.dayCellMuted]}
                  onPress={() => canSelect && setSelectedDateStr(dateStr)}
                  disabled={!canSelect}
                  activeOpacity={0.8}
                >
                  <View style={[isSelected && styles.dayCellSelected]}>
                    <Text
                      variant="body"
                      color={!isCurrentMonth || isPast ? 'textMuted' : isSelected ? 'background' : 'text'}
                      style={[styles.dayNum, isSelected && styles.dayNumSelected]}
                    >
                      {day.getDate()}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {selectedDateStr && (
        <View style={styles.slotsSection}>
          {loading && (
            <Text variant="body" color="textMuted" style={styles.slotsMsg}>
              {t('common.loading')}
            </Text>
          )}
          {!loading && slots.length === 0 && (
            <Text variant="body" color="text" style={styles.slotsMsg}>
              {t('booking.noSlotsForDate')}
            </Text>
          )}
          {!loading && slots.length > 0 && (
            <>
              <Text variant="label" color="textSecondary" style={styles.availableLabel}>
                {t('booking.availableTime')}
              </Text>
              <View style={styles.slotChips}>
                {slots.map((s) => (
                  <TouchableOpacity
                    key={s.start.toISOString()}
                    onPress={() => onSelectSlot(s.start, s.end)}
                    activeOpacity={0.8}
                    style={styles.slotChip}
                  >
                    <Text variant="label" style={styles.slotChipText}>
                      {formatTimeInSarajevo(s.start)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>
      )}

      <Card style={styles.serviceCard}>
        <View style={styles.serviceRow}>
          <View>
            <Text variant="body" style={styles.serviceName}>{resolvedService.name}</Text>
            <View style={styles.barberRow}>
              <View style={styles.barberThumb} />
              <Text variant="caption" color="textSecondary">{resolvedBarber.display_name}</Text>
            </View>
          </View>
          <View style={styles.serviceRight}>
            <Text variant="body" style={styles.servicePrice}>
              €{Number(resolvedService.price).toFixed(2)}
            </Text>
            {selectedDateStr && !loading && (
              <Text variant="caption" color={slots.length > 0 ? 'textSecondary' : 'error'} style={styles.availability}>
                {slots.length > 0 ? formatDateInSarajevo(selectedDateStr) : t('booking.unavailable')}
              </Text>
            )}
          </View>
        </View>
      </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing['3xl'],
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
    marginLeft: -spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: screenTitleTop,
    marginBottom: spacing.md,
  },
  monthNav: {
    padding: spacing.xs,
  },
  title: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  weekdayCell: {
    flex: 1,
    textAlign: 'center',
    fontSize: fontSizes.xs,
  },
  calendarGrid: {
    marginBottom: sectionGap,
  },
  calendarRow: {
    flexDirection: 'row',
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 2,
  },
  dayCellMuted: {
    opacity: 0.5,
  },
  dayCellSelected: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayNum: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
  },
  dayNumSelected: {
    color: colors.backgroundPure,
  },
  slotsSection: {
    marginBottom: sectionGap,
  },
  slotsMsg: {
    marginBottom: spacing.sm,
  },
  availableLabel: {
    marginBottom: spacing.sm,
  },
  slotChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  slotChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    backgroundColor: colors.surface,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotChipText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
  serviceCard: {
    padding: spacing.lg,
  },
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  serviceName: {
    fontWeight: fontWeights.medium,
    marginBottom: spacing.xs,
  },
  barberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  barberThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.listSeparator,
  },
  serviceRight: {
    alignItems: 'flex-end',
  },
  servicePrice: {
    fontWeight: fontWeights.medium,
    marginBottom: 2,
  },
  availability: {
    fontSize: fontSizes.xs,
  },
});
