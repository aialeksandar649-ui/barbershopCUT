import { useMemo, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { ScrollView, View, TextInput, ImageBackground, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../../src/contexts/AuthContext';
import { useLocale } from '../../../src/contexts/LocaleContext';
import {
  useBarberAppointments,
  clientDisplayName,
  serviceDisplayName,
  updateAppointmentStatus,
  updateAppointmentNote,
} from '../../../src/hooks';
import { formatTimeInSarajevo, TZ_SARAJEVO } from '../../../src/lib/slots';
import { toZonedTime } from 'date-fns-tz';
import { format } from 'date-fns';
import { Text, Button } from '../../../src/components/ui';
import { colors } from '../../../src/theme/colors';
import { spacing, sectionGap } from '../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../src/theme/typography';
import type { AppointmentStatus } from '../../../src/types/database';
import type { BarberAppointmentRow } from '../../../src/hooks/useBarberAppointments';

const STATUS_OPTIONS: AppointmentStatus[] = ['upcoming', 'arrived', 'completed', 'no_show', 'canceled'];
const HEADER_HEIGHT_RATIO = 0.28;
const DATE_BLOCK_WIDTH = 88;
const ACCENT_LINE_WIDTH = 4;
const CARD_MARGIN_BOTTOM = 20;

export default function BarberAppointmentsScreen() {
  const { t } = useLocale();
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;
  const barberId = session?.user?.id;
  const { data: appointments, loading, error, refetch } = useBarberAppointments(barberId);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const [pendingStatus, setPendingStatus] = useState<{ id: string; status: AppointmentStatus } | null>(null);

  const handleStatus = async (id: string, status: AppointmentStatus, notificationIds?: Record<string, unknown> | null) => {
    setUpdatingId(id);
    await updateAppointmentStatus(id, status, notificationIds);
    await refetch();
    setUpdatingId(null);
  };

  const handleNoteBlur = async (id: string) => {
    const note = noteDraft[id];
    if (note === undefined) return;
    setUpdatingId(id);
    await updateAppointmentNote(id, note.trim() || null);
    setNoteDraft((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    await refetch();
    setUpdatingId(null);
  };

  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const up: BarberAppointmentRow[] = [];
    const pa: BarberAppointmentRow[] = [];
    (appointments ?? []).forEach((a) => {
      const endMs = new Date(a.end_time).getTime();
      const isUpcoming = a.status === 'upcoming' && endMs >= now;
      if (isUpcoming) up.push(a as BarberAppointmentRow);
      else pa.push(a as BarberAppointmentRow);
    });
    return { upcoming: up, past: pa };
  }, [appointments]);

  const handleConfirmPending = async () => {
    if (!pendingStatus) return;
    const target = (appointments ?? []).find((a) => a.id === pendingStatus.id);
    if (!target) {
      setPendingStatus(null);
      return;
    }
    await handleStatus(
      pendingStatus.id,
      pendingStatus.status,
      pendingStatus.status === 'canceled' ? target.notification_ids : undefined
    );
    setPendingStatus(null);
  };

  if (!barberId) return null;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../assets/termini-hero.png')}
        style={[styles.header, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.headerOverlay]} />
        <View style={styles.headerContent}>
          <Text variant="h1" color="text" style={styles.headerTitle}>
            {t('app.name')}
          </Text>
          <Text variant="h2" color="text" style={styles.headerSubtitle}>
            {t('barberPanel.appointments')}
          </Text>
        </View>
      </ImageBackground>

      <View style={[styles.content, { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}>
        <Text variant="body" color="textSecondary" style={styles.subtitle}>
          {t('barberPanel.updateStatus')}
        </Text>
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
        {!loading && (appointments ?? []).length === 0 && (
          <Text variant="body" color="textMuted" style={styles.message}>
            {t('barberPanel.noAppointments')}
          </Text>
        )}
        {!loading && (appointments ?? []).length > 0 && (
          <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {upcoming.length > 0 && (
              <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
                {t('barberPanel.upcoming')}
              </Text>
            )}
            {upcoming.map((a) => {
              const zoned = toZonedTime(new Date(a.start_time), TZ_SARAJEVO);
              const monthStr = format(zoned, 'MMM');
              const dayStr = format(zoned, 'd');
              const timeRangeStr = `${formatTimeInSarajevo(new Date(a.start_time))} – ${formatTimeInSarajevo(new Date(a.end_time))}`;
              return (
                <View key={a.id} style={styles.card}>
                  <View style={styles.cardInner}>
                    <View style={styles.dateBlock}>
                      <View style={styles.accentLine} />
                      <View style={styles.dateBlockContent}>
                        <Text style={styles.dateMonth}>{monthStr}</Text>
                        <Text style={styles.dateDay}>{dayStr}</Text>
                        <Text style={styles.dateTime}>{formatTimeInSarajevo(new Date(a.start_time))}</Text>
                      </View>
                    </View>
                    <View style={styles.detailsBlock}>
                      <Text style={styles.serviceName}>
                        {serviceDisplayName((a as BarberAppointmentRow).services)}
                      </Text>
                      <Text variant="body" color="textSecondary" style={styles.timeRange}>
                        {timeRangeStr}
                      </Text>
                      <Text variant="body" color="listSubtext" style={styles.clientName}>
                        {clientDisplayName((a as BarberAppointmentRow).client)}
                      </Text>
                      <Text variant="caption" color="textMuted" style={styles.status}>
                        {t('barberPanel.status')}: {t(`barberPanel.${a.status}`)}
                      </Text>
                      <View style={styles.statusRow}>
                        {STATUS_OPTIONS.map((s) => {
                          const isSelected =
                            pendingStatus?.id === a.id
                              ? pendingStatus.status === s
                              : a.status === s;
                          return (
                            <Button
                              key={s}
                              variant={isSelected ? 'primary' : 'outline'}
                              title={t(`barberPanel.${s}`)}
                              onPress={() => setPendingStatus({ id: a.id, status: s })}
                              disabled={updatingId === a.id}
                              style={styles.statusBtn}
                            />
                          );
                        })}
                      </View>
                      {pendingStatus?.id === a.id && (
                        <View style={styles.confirmRow}>
                          <Button
                            variant="primary"
                            title={t('common.ok')}
                            onPress={handleConfirmPending}
                            loading={updatingId === a.id}
                            style={styles.confirmBtn}
                          />
                          <Button
                            variant="outline"
                            title={t('common.cancel')}
                            onPress={() => setPendingStatus(null)}
                            disabled={updatingId === a.id}
                            style={styles.confirmBtn}
                          />
                        </View>
                      )}
                      <Text variant="label" color="textSecondary" style={styles.noteLabel}>
                        {t('barberPanel.internalNote')}
                      </Text>
                      <TextInput
                        placeholder={t('barberPanel.internalNote')}
                        placeholderTextColor={colors.textMuted}
                        value={noteDraft[a.id] ?? a.internal_note ?? ''}
                        onChangeText={(text) => setNoteDraft((prev) => ({ ...prev, [a.id]: text }))}
                        onBlur={() => handleNoteBlur(a.id)}
                        style={styles.noteInput}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
            {past.length > 0 && (
              <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
                {t('booking.appointmentsTabPast')}
              </Text>
            )}
            {past.map((a) => {
              const zoned = toZonedTime(new Date(a.start_time), TZ_SARAJEVO);
              const monthStr = format(zoned, 'MMM');
              const dayStr = format(zoned, 'd');
              const timeRangeStr = `${formatTimeInSarajevo(new Date(a.start_time))} – ${formatTimeInSarajevo(new Date(a.end_time))}`;
              return (
                <View key={a.id} style={styles.card}>
                  <View style={styles.cardInner}>
                    <View style={styles.dateBlock}>
                      <View style={styles.accentLine} />
                      <View style={styles.dateBlockContent}>
                        <Text style={styles.dateMonth}>{monthStr}</Text>
                        <Text style={styles.dateDay}>{dayStr}</Text>
                        <Text style={styles.dateTime}>{formatTimeInSarajevo(new Date(a.start_time))}</Text>
                      </View>
                    </View>
                    <View style={styles.detailsBlock}>
                      <Text style={styles.serviceName}>
                        {serviceDisplayName((a as BarberAppointmentRow).services)}
                      </Text>
                      <Text variant="body" color="textSecondary" style={styles.timeRange}>
                        {timeRangeStr}
                      </Text>
                      <Text variant="body" color="listSubtext" style={styles.clientName}>
                        {clientDisplayName((a as BarberAppointmentRow).client)}
                      </Text>
                      <Text variant="caption" color="textMuted" style={styles.status}>
                        {t('barberPanel.status')}: {t(`barberPanel.${a.status}`)}
                      </Text>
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
  content: {
    flex: 1,
    paddingTop: sectionGap,
  },
  subtitle: {
    marginBottom: spacing.sm,
  },
  message: {
    marginTop: spacing.md,
  },
  list: {
    flex: 1,
    marginTop: spacing.md,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  card: {
    marginBottom: spacing.sm,
  },
  cardInner: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    minHeight: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    overflow: 'hidden',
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
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  serviceName: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: 4,
  },
  timeRange: {
    fontSize: fontSizes.xs,
    marginBottom: 2,
  },
  clientName: {
    fontSize: fontSizes.xs,
    marginBottom: 4,
  },
  status: {
    marginBottom: spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  statusBtn: {
    minWidth: 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  noteLabel: {
    marginBottom: spacing.xs,
  },
  noteInput: {
    backgroundColor: colors.backgroundPure,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    borderRadius: 8,
    padding: spacing.sm,
    color: colors.text,
    fontSize: fontSizes.sm,
  },
  sectionHeader: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
});
