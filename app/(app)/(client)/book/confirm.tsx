import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useBooking } from '../../../../src/contexts/BookingContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { createAppointment, updateAppointmentNotificationIds } from '../../../../src/hooks';
import { scheduleAppointmentReminders } from '../../../../src/notifications/scheduler';
import { formatTimeInSarajevo, formatDateInSarajevo, TZ_SARAJEVO } from '../../../../src/lib/slots';
import { ScreenContainer, Text, Card, Button } from '../../../../src/components/ui';
import { spacing, screenTitleTop, subtitleGap, sectionGap } from '../../../../src/theme/spacing';

export default function BookConfirmScreen() {
  const { t } = useLocale();
  const { session } = useAuth();
  const { service, barber, slot, reset } = useBooking();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canConfirm = Boolean(service && barber && slot && session);

  useEffect(() => {
    if (!canConfirm) router.replace('/book');
  }, [canConfirm]);

  if (!canConfirm) return null;

  const dateStr = format(toZonedTime(slot.start, TZ_SARAJEVO), 'yyyy-MM-dd');

  const onConfirm = async () => {
    setError('');
    setLoading(true);
    const { data, error: err } = await createAppointment({
      client_id: session.user.id,
      barber_id: barber.id,
      service_id: service.id,
      start_time: slot.start.toISOString(),
      end_time: slot.end.toISOString(),
    });
    if (err) {
      setLoading(false);
      setError(t('booking.errorCreate'));
      return;
    }
    if (data?.id) {
      const ids = await scheduleAppointmentReminders(slot.start);
      if (ids) await updateAppointmentNotificationIds(data.id, ids);
    }
    setLoading(false);
    reset();
    router.replace({
      pathname: '/(app)/(client)/appointments',
      params: { justBooked: '1' },
    });
  };

  return (
    <ScreenContainer>
      <Text variant="h2" style={{ marginTop: screenTitleTop }}>
        {t('booking.stepConfirm')}
      </Text>
      <Text variant="body" color="textSecondary" style={{ marginTop: subtitleGap }}>
        {t('booking.summary')}
      </Text>

      <Card style={{ marginTop: sectionGap }}>
        <Text variant="label" color="textSecondary">
          {t('booking.stepService')}
        </Text>
        <Text variant="h3" style={{ marginTop: 4 }}>
          {service.name}
        </Text>
        <Text variant="body" color="textSecondary">
          {service.duration_minutes} {t('booking.min')} · €{Number(service.price).toFixed(2)}
        </Text>

        <Text variant="label" color="textSecondary" style={{ marginTop: spacing.md }}>
          {t('booking.stepBarber')}
        </Text>
        <Text variant="body" style={{ marginTop: 4 }}>{barber.display_name}</Text>

<Text variant="label" color="textSecondary" style={{ marginTop: sectionGap }}>
        {t('booking.stepDateTime')}
        </Text>
        <Text variant="body" style={{ marginTop: 4 }}>
          {formatDateInSarajevo(dateStr)} · {formatTimeInSarajevo(slot.start)}
        </Text>
      </Card>

      {error ? (
        <Text variant="caption" color="error" style={{ marginTop: spacing.md }}>
          {error}
        </Text>
      ) : null}

      <Button
        title={t('booking.confirm')}
        onPress={onConfirm}
        loading={loading}
        fullWidth
        style={{ marginTop: spacing.xl }}
      />
      <Button variant="ghost" title={t('common.back')} onPress={() => router.back()} style={{ marginTop: spacing.sm }} />
    </ScreenContainer>
  );
}
