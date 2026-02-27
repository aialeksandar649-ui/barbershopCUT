import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { addDays, format, startOfDay, isEqual } from 'date-fns';
import { useAuth } from '../../../../../src/contexts/AuthContext';
import { useLocale } from '../../../../../src/contexts/LocaleContext';
import {
  fetchAppointmentForClient,
  updateAppointmentReschedule,
  useShopSettings,
  serviceName,
  barberName,
} from '../../../../../src/hooks';
import { useBarberAvailability } from '../../../../../src/hooks/useBarberAvailability';
import { getAvailableSlots, formatTimeInSarajevo, formatDateInSarajevo, TZ_SARAJEVO } from '../../../../../src/lib/slots';
import { toZonedTime } from 'date-fns-tz';
import { ScreenContainer, Text, Card, Button } from '../../../../../src/components/ui';
import { spacing, screenTitleTop, subtitleGap, sectionGap } from '../../../../../src/theme/spacing';
import type { AppointmentWithDetails } from '../../../../../src/hooks/useAppointments';

const DAYS_AHEAD = 14;

function getDuration(appointment: AppointmentWithDetails): number {
  const s = appointment.services;
  if (!s) return 30;
  const one = Array.isArray(s) ? s[0] : s;
  const d = one?.duration_minutes;
  return typeof d === 'number' && d >= 0 ? d : 30;
}

export default function RescheduleAppointmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLocale();
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const clientId = session?.user?.id;

  const [appointment, setAppointment] = useState<AppointmentWithDetails | null>(null);
  const [loadingAppointment, setLoadingAppointment] = useState(true);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);

  const { data: shopSettings } = useShopSettings();
  const { appointments, breaks, loading: loadingAvailability } = useBarberAvailability(
    appointment?.barber_id ?? null,
    selectedDateStr,
    id ? { excludeAppointmentId: id } : {}
  );

  const slots = useMemo(() => {
    if (!selectedDateStr || !appointment || !shopSettings) return [];
    const duration = getDuration(appointment);
    const allSlots = getAvailableSlots(
      selectedDateStr,
      shopSettings.open_time,
      shopSettings.close_time,
      duration,
      appointments,
      breaks
    );

    // Ako je izabrani datum danas (po Sarajevu), ukloni slotove u prošlosti
    const nowSarajevo = toZonedTime(new Date(), TZ_SARAJEVO);
    const todaySarajevo = startOfDay(nowSarajevo);
    const selectedDate = startOfDay(new Date(selectedDateStr));
    const isToday = isEqual(selectedDate, todaySarajevo);

    const futureSlots = isToday
      ? allSlots.filter((s) => s.start.getTime() > nowSarajevo.getTime())
      : allSlots;

    return futureSlots;
  }, [selectedDateStr, appointment, shopSettings, appointments, breaks]);

  useEffect(() => {
    if (!clientId || !id) {
      setLoadingAppointment(false);
      return;
    }
    let mounted = true;
    setLoadingAppointment(true);
    fetchAppointmentForClient(clientId, id).then((data) => {
      if (mounted) {
        setAppointment(data ?? null);
        setLoadingAppointment(false);
      }
    });
    return () => { mounted = false; };
  }, [clientId, id]);

  const onConfirm = useCallback(
    async (newStart: Date, newEnd: Date) => {
      if (!appointment || !id) return;
      setSubmitError('');
      setSubmitting(true);
      const { error } = await updateAppointmentReschedule(
        id,
        newStart,
        newEnd,
        appointment.notification_ids
      );
      setSubmitting(false);
      if (error) {
        setSubmitError(t('booking.errorCreate'));
        return;
      }
      router.back();
    },
    [appointment, id, t]
  );

  if (!clientId) return null;
  if (loadingAppointment) {
    return (
      <ScreenContainer>
        <Text variant="body" color="textMuted" style={{ marginTop: spacing.xl }}>
          {t('common.loading')}
        </Text>
      </ScreenContainer>
    );
  }
  if (!appointment || appointment.status !== 'upcoming') {
    return (
      <ScreenContainer>
        <Text variant="body" color="textSecondary" style={{ marginTop: spacing.xl }}>
          {t('booking.rescheduleNotAvailable')}
        </Text>
        <Button variant="ghost" title={t('common.back')} onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={[styles.headerRow, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={12}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} />
        </TouchableOpacity>
        <Text variant="h2" style={styles.headerTitle}>
          {t('booking.rescheduleAppointment')}
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
        <Card style={{ marginTop: spacing.md }}>
          <Text variant="label" color="textSecondary">
            {serviceName(appointment.services)} · {barberName(appointment.barbers)}
          </Text>
          <Text variant="body" color="textMuted" style={{ marginTop: 4 }}>
            {t('booking.currentTime')}: {formatDateInSarajevo(format(new Date(appointment.start_time), 'yyyy-MM-dd'))} ·{' '}
            {formatTimeInSarajevo(new Date(appointment.start_time))}
          </Text>
        </Card>
        <Text variant="label" color="textSecondary" style={{ marginTop: sectionGap }}>
          {t('booking.selectDate')}
        </Text>
        <ScrollView horizontal style={{ marginTop: spacing.sm }} showsHorizontalScrollIndicator={false}>
          {Array.from({ length: DAYS_AHEAD }, (_, i) => format(addDays(new Date(), i), 'yyyy-MM-dd')).map((d) => (
            <TouchableOpacity key={d} onPress={() => setSelectedDateStr(d)} activeOpacity={0.8}>
              <Card
                style={{
                  marginRight: spacing.sm,
                  paddingVertical: spacing.sm,
                  paddingHorizontal: spacing.md,
                  borderWidth: selectedDateStr === d ? 2 : 1,
                  borderColor: selectedDateStr === d ? '#C9A962' : undefined,
                }}
              >
                <Text variant="label" color={selectedDateStr === d ? 'gold' : 'textSecondary'}>
                  {formatDateInSarajevo(d)}
                </Text>
              </Card>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {selectedDateStr && (
          <>
            <Text variant="label" color="textSecondary" style={{ marginTop: sectionGap }}>
              {t('booking.selectTime')}
            </Text>
            {loadingAvailability && (
              <Text variant="body" color="textMuted" style={{ marginTop: spacing.sm }}>
                {t('common.loading')}
              </Text>
            )}
            {!loadingAvailability && slots.length === 0 && (
              <Text variant="body" color="textMuted" style={{ marginTop: spacing.sm }}>
                {t('booking.noSlots')}
              </Text>
            )}
            {!loadingAvailability && slots.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm, gap: spacing.sm }}>
                {slots.map((s) => (
                  <TouchableOpacity
                    key={s.start.toISOString()}
                    onPress={() => onConfirm(s.start, s.end)}
                    disabled={submitting}
                    activeOpacity={0.8}
                  >
                    <Card
                      style={{
                        paddingVertical: spacing.sm,
                        paddingHorizontal: spacing.md,
                        minWidth: 80,
                        alignItems: 'center',
                      }}
                    >
                      <Text variant="label">{formatTimeInSarajevo(s.start)}</Text>
                    </Card>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
        {submitError ? (
          <Text variant="caption" color="error" style={{ marginTop: spacing.md }}>
            {submitError}
          </Text>
        ) : null}
        <Button
          variant="ghost"
          title={t('common.back')}
          onPress={() => router.back()}
          style={{ marginTop: spacing.xl }}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  backBtn: {
    marginRight: spacing.sm,
  },
  headerTitle: {
    marginTop: 0,
  },
});
