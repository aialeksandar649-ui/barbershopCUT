import { useCallback, useMemo, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { Image, ScrollView, View, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { useAppointments, cancelAppointmentClient } from '../../../../src/hooks';
import { formatTimeInSarajevo, formatDateInSarajevo, TZ_SARAJEVO } from '../../../../src/lib/slots';
import { toZonedTime } from 'date-fns-tz';
import { format } from 'date-fns';
import { ScreenContainer, Text, Button } from '../../../../src/components/ui';
import { safePush } from '../../../../src/lib/navigation';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';
import { type AppointmentWithDetails, serviceName, barberName } from '../../../../src/hooks/useAppointments';

const THIRTY_MIN_MS = 30 * 60 * 1000;
const HEADER_HEIGHT_RATIO = 0.28;
const DATE_BLOCK_WIDTH = 88;
const ACCENT_LINE_WIDTH = 4;
const CARD_MARGIN_BOTTOM = 20;

function canCancelOrReschedule(startTime: string): boolean {
  return new Date(startTime).getTime() >= Date.now() + THIRTY_MIN_MS;
}

type TabKey = 'upcoming' | 'past';

export default function ClientAppointmentsScreen() {
  const { t } = useLocale();
  const router = useRouter();
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;

  const { data: appointments, loading, error, refetch } = useAppointments(session?.user?.id);
  const [activeTab, setActiveTab] = useState<TabKey>('upcoming');
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState('');
  const params = useLocalSearchParams<{ justBooked?: string }>();
  const justBooked = params.justBooked === '1';

  useFocusEffect(
    useCallback(() => {
      // Refetch appointments whenever this screen gains focus
      refetch();
    }, [refetch])
  );

  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const up: AppointmentWithDetails[] = [];
    const pa: AppointmentWithDetails[] = [];
    (appointments ?? []).forEach((a) => {
      const endMs = new Date(a.end_time).getTime();
      const status = a.status ?? 'upcoming';
      const isUpcoming = status === 'upcoming' && endMs >= now;
      if (isUpcoming) up.push(a as AppointmentWithDetails);
      else pa.push(a as AppointmentWithDetails);
    });
    return { upcoming: up, past: pa };
  }, [appointments]);

  const list = activeTab === 'upcoming' ? upcoming : past;

  const handleCancel = useCallback(async (a: AppointmentWithDetails) => {
    if (!canCancelOrReschedule(a.start_time)) return;
    setCancelError('');
    setCancelingId(a.id);
    const { error: err } = await cancelAppointmentClient(a.id, a.notification_ids);
    setCancelingId(null);
    if (err) setCancelError(t('booking.errorCreate'));
    else await refetch();
  }, [refetch, t]);

  const dateStr = useCallback((iso: string) => {
    const d = new Date(iso);
    const zoned = toZonedTime(d, TZ_SARAJEVO);
    return format(zoned, 'yyyy-MM-dd');
  }, []);

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <View style={[styles.header, { height: headerHeight, paddingTop: insets.top }]}>
        <Image
          source={require('../../../../assets/appointments-logo.png')}
          style={styles.headerImage}
          resizeMode="contain"
        />
      </View>

      <View style={[styles.tabsRow, { paddingLeft: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}>
        <TouchableOpacity onPress={() => setActiveTab('upcoming')} activeOpacity={0.8} style={styles.tab}>
          <Text
            variant="h2"
            color={activeTab === 'upcoming' ? 'text' : 'textMuted'}
            style={[styles.tabLabel, activeTab === 'upcoming' && styles.tabLabelActive]}
          >
            {t('booking.appointmentsTabUpcoming')}
          </Text>
          {activeTab === 'upcoming' && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setActiveTab('past')} activeOpacity={0.8} style={styles.tab}>
          <Text
            variant="h2"
            color={activeTab === 'past' ? 'text' : 'textMuted'}
            style={[styles.tabLabel, activeTab === 'past' && styles.tabLabelActive]}
          >
            {t('booking.appointmentsTabPast')}
          </Text>
          {activeTab === 'past' && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      <View style={[styles.content, { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}>
        {justBooked && !loading && (
          <Text variant="body" color="success" style={styles.successMessage}>
            {t('booking.success')}
          </Text>
        )}
        {loading && (
          <Text variant="body" color="textMuted" style={styles.message}>
            {t('common.loading')}
          </Text>
        )}
        {error && (
          <Text variant="body" color="error" style={styles.message}>
            {error.message}
          </Text>
        )}
        {!loading && !error && list.length === 0 && (
          <Text variant="body" color="textMuted" style={styles.message}>
            {t('booking.noAppointmentsYet')}
          </Text>
        )}
        {cancelError ? (
          <Text variant="caption" color="error" style={styles.cancelError}>
            {cancelError}
          </Text>
        ) : null}
        {!loading && list.length > 0 && (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {list.map((a) => {
              const details = a as AppointmentWithDetails;
              const showActions = a.status === 'upcoming' && canCancelOrReschedule(a.start_time);
              const monthStr = format(toZonedTime(new Date(a.start_time), TZ_SARAJEVO), 'MMM');
              const dayStr = format(toZonedTime(new Date(a.start_time), TZ_SARAJEVO), 'd');
              const timeStr = formatTimeInSarajevo(new Date(a.start_time));
              const timeRangeStr = `${formatTimeInSarajevo(new Date(a.start_time))} – ${formatTimeInSarajevo(new Date(a.end_time))}`;
              return (
                <View key={a.id} style={styles.card}>
                  <View style={styles.cardInner}>
                    <View style={styles.dateBlock}>
                      <View style={styles.accentLine} />
                      <View style={styles.dateBlockContent}>
                        <Text style={styles.dateMonth}>{monthStr}</Text>
                        <Text style={styles.dateDay}>{dayStr}</Text>
                        <Text style={styles.dateTime}>{timeStr}</Text>
                      </View>
                    </View>
                    <View style={styles.detailsBlock}>
                      <Text style={styles.serviceName}>{serviceName(details.services)}</Text>
                      <Text variant="body" color="textSecondary" style={styles.timeRange}>
                        {timeRangeStr}
                      </Text>
                      <Text variant="body" color="listSubtext" style={styles.location}>
                        {barberName(details.barbers)}
                      </Text>
                      {showActions && (
                        <View style={styles.actions}>
                          <TouchableOpacity
                          onPress={() => safePush(router, `/appointments/reschedule/${a.id}`)}
                            disabled={cancelingId === a.id}
                            style={[styles.actionBtn, styles.actionBtnOutline]}
                            activeOpacity={0.8}
                          >
                            <Text variant="caption" color="gold" style={styles.actionBtnText}>
                              {t('booking.rescheduleAppointment')}
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleCancel(details)}
                            disabled={cancelingId === a.id}
                            style={[styles.actionBtn, styles.actionBtnGhost]}
                            activeOpacity={0.8}
                          >
                            <Text variant="caption" color="gold" style={styles.actionBtnText}>
                              {t('booking.cancelAppointment')}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>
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
    backgroundColor: colors.backgroundPure,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  tab: {
    paddingBottom: spacing.sm,
  },
  tabLabel: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
  },
  tabLabelActive: {
    color: colors.text,
  },
  tabUnderline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 4,
    backgroundColor: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.listSeparator,
    marginHorizontal: spacing.lg,
  },
  content: {
    flex: 1,
    paddingTop: sectionGap,
  },
  message: {
    marginTop: spacing.lg,
  },
  cancelError: {
    marginTop: spacing.md,
  },
  successMessage: {
    marginBottom: spacing.md,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardInner: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundPure,
    minHeight: 64,
  },
  dateBlock: {
    width: DATE_BLOCK_WIDTH,
    position: 'relative',
  },
  accentLine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: ACCENT_LINE_WIDTH,
    backgroundColor: colors.gold,
  },
  dateBlockContent: {
    flex: 1,
    paddingLeft: ACCENT_LINE_WIDTH + spacing.sm,
    paddingVertical: spacing.sm,
    justifyContent: 'space-between',
  },
  dateMonth: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
  dateDay: {
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  dateTime: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  detailsBlock: {
    flex: 1,
    paddingLeft: spacing.sm,
    paddingVertical: spacing.xs,
    justifyContent: 'center',
  },
  serviceName: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: 2,
  },
  timeRange: {
    fontSize: fontSizes.xs,
    marginBottom: 2,
  },
  location: {
    fontSize: fontSizes.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    flexWrap: 'wrap',
  },
  actionBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
  },
  actionBtnOutline: {
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: 'transparent',
  },
  actionBtnGhost: {
    backgroundColor: 'transparent',
  },
  actionBtnText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
  },
});
