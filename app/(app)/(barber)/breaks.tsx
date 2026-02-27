import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { ScrollView, View, ImageBackground, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../../src/contexts/AuthContext';
import { useLocale } from '../../../src/contexts/LocaleContext';
import {
  useBarberBreaks,
  useBarberAppointments,
  createBarberBreak,
  updateBarberBreak,
  deleteBarberBreak,
  breakOverlapsAppointments,
} from '../../../src/hooks';
import { formatTimeInSarajevo, TZ_SARAJEVO } from '../../../src/lib/slots';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';
import { format } from 'date-fns';
import { Text, Card, Button, Input } from '../../../src/components/ui';
import { colors } from '../../../src/theme/colors';
import { spacing, sectionGap } from '../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../src/theme/typography';
import type { BarberBreak } from '../../../src/types/database';

const HEADER_HEIGHT_RATIO = 0.28;
const DATE_BLOCK_WIDTH = 88;
const ACCENT_LINE_WIDTH = 4;
const CARD_MARGIN_BOTTOM = 20;

export default function BarberBreaksScreen() {
  const { t } = useLocale();
  const { session } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const barberId = session?.user?.id;

  const { data: breaks, loading, error, refetch } = useBarberBreaks(barberId);
  const { data: appointments } = useBarberAppointments(barberId);

  const [editing, setEditing] = useState<BarberBreak | null>(null);
  const [adding, setAdding] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const appointmentsForOverlap = (appointments ?? []).map((a) => ({ start_time: a.start_time, end_time: a.end_time }));

  const resetForm = () => {
    setEditing(null);
    setAdding(false);
    setStartDate('');
    setStartTime('');
    setEndDate('');
    setEndTime('');
    setSubmitError('');
  };

  const openEdit = (b: BarberBreak) => {
    const start = toZonedTime(new Date(b.break_start), TZ_SARAJEVO);
    const end = toZonedTime(new Date(b.break_end), TZ_SARAJEVO);
    setEditing(b);
    setStartDate(format(start, 'yyyy-MM-dd'));
    setStartTime(format(start, 'HH:mm'));
    setEndDate(format(end, 'yyyy-MM-dd'));
    setEndTime(format(end, 'HH:mm'));
    setSubmitError('');
  };

  const openAdd = () => {
    const now = new Date();
    const zoned = toZonedTime(now, TZ_SARAJEVO);
    setAdding(true);
    setStartDate(format(zoned, 'yyyy-MM-dd'));
    setStartTime('12:00');
    setEndDate(format(zoned, 'yyyy-MM-dd'));
    setEndTime('13:00');
    setSubmitError('');
  };

  const buildBreakStartISO = () => {
    if (!startDate || !startTime) return null;
    const [y, mo, d] = startDate.split('-').map(Number);
    const [h, m] = startTime.split(':').map(Number);
    const local = new Date(y, mo - 1, d, h, m, 0, 0);
    return fromZonedTime(local, TZ_SARAJEVO).toISOString();
  };
  const buildBreakEndISO = () => {
    if (!endDate || !endTime) return null;
    const [y, mo, d] = endDate.split('-').map(Number);
    const [h, m] = endTime.split(':').map(Number);
    const local = new Date(y, mo - 1, d, h, m, 0, 0);
    return fromZonedTime(local, TZ_SARAJEVO).toISOString();
  };

  const validateAndSave = async () => {
    setSubmitError('');
    const breakStartISO = buildBreakStartISO();
    const breakEndISO = buildBreakEndISO();
    if (!breakStartISO || !breakEndISO) {
      setSubmitError(t('barberPanel.breakInvalid'));
      return;
    }
    const start = new Date(breakStartISO);
    const end = new Date(breakEndISO);
    if (end <= start) {
      setSubmitError(t('barberPanel.breakInvalid'));
      return;
    }
    if (breakOverlapsAppointments(start, end, appointmentsForOverlap)) {
      setSubmitError(t('barberPanel.breakOverlap'));
      return;
    }
    setSubmitting(true);
    if (editing) {
      const { error: e } = await updateBarberBreak(editing.id, { break_start: breakStartISO, break_end: breakEndISO });
      setSubmitting(false);
      if (e) {
        setSubmitError(e.message);
        return;
      }
      resetForm();
      await refetch();
      return;
    }
    if (!barberId) return;
    const { error: e } = await createBarberBreak({ barber_id: barberId, break_start: breakStartISO, break_end: breakEndISO });
    setSubmitting(false);
    if (e) {
      setSubmitError(e.message);
      return;
    }
    resetForm();
    await refetch();
  };

  const handleDelete = async (id: string) => {
    setSubmitting(true);
    await deleteBarberBreak(id);
    setSubmitting(false);
    if (editing?.id === id) resetForm();
    await refetch();
  };

  if (!barberId) return null;

  const headerHeight = height * HEADER_HEIGHT_RATIO;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../assets/barber-breaks-hero.png')}
        style={[styles.header, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.headerOverlay]} />
        <View style={styles.headerContent}>
          <Text variant="h1" color="text" style={styles.headerTitle}>
            {t('app.name')}
          </Text>
          <Text variant="h2" color="text" style={styles.headerSubtitle}>
            {t('barberPanel.breaks')}
          </Text>
        </View>
      </ImageBackground>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="body" color="textSecondary" style={styles.subtitle}>
          {t('barberPanel.manageBreaks')}
        </Text>

        {!adding && !editing && (
          <Button title={t('barberPanel.addBreak')} onPress={openAdd} style={styles.addBtn} />
        )}

        {(adding || editing) && (
          <Card style={styles.formCard}>
            <Text variant="label" color="textSecondary">
              {editing ? t('barberPanel.editBreak') : t('barberPanel.addBreak')}
            </Text>
            <Input label={t('barberPanel.breakStart') + ' ' + t('barberPanel.dateLabel')} value={startDate} onChangeText={setStartDate} placeholder={t('common.placeholderDate')} />
            <Input label={t('barberPanel.breakStart') + ' ' + t('barberPanel.timeLabel')} value={startTime} onChangeText={setStartTime} placeholder={t('common.placeholderTime')} />
            <Input label={t('barberPanel.breakEnd') + ' ' + t('barberPanel.dateLabel')} value={endDate} onChangeText={setEndDate} placeholder={t('common.placeholderDate')} />
            <Input label={t('barberPanel.breakEnd') + ' ' + t('barberPanel.timeLabel')} value={endTime} onChangeText={setEndTime} placeholder={t('common.placeholderTime')} />
            {submitError ? <Text variant="caption" color="error" style={styles.submitError}>{submitError}</Text> : null}
            <View style={styles.formActions}>
              <Button title={t('common.save')} onPress={validateAndSave} loading={submitting} />
              <Button variant="ghost" title={t('common.cancel')} onPress={resetForm} disabled={submitting} />
            </View>
          </Card>
        )}

        {error && <Text variant="body" color="error" style={styles.message}>{error.message}</Text>}
        {loading && <Text variant="body" color="textMuted" style={styles.message}>{t('common.loading')}</Text>}
        {!loading && breaks.length === 0 && !adding && !editing && (
          <Text variant="body" color="textMuted" style={styles.message}>{t('barberPanel.noBreaksYet')}</Text>
        )}
        {!loading && breaks.length > 0 && (
          <View style={styles.breaksList}>
            {breaks.map((b) => {
              const start = toZonedTime(new Date(b.break_start), TZ_SARAJEVO);
              const monthStr = format(start, 'MMM');
              const dayStr = format(start, 'd');
              const timeRangeStr = `${formatTimeInSarajevo(new Date(b.break_start))} – ${formatTimeInSarajevo(new Date(b.break_end))}`;
              return (
                <View key={b.id} style={styles.card}>
                  <View style={styles.cardInner}>
                    <View style={styles.dateBlock}>
                      <View style={[styles.accentLine, { backgroundColor: colors.listSeparator }]} />
                      <View style={styles.dateBlockContent}>
                        <Text style={styles.dateMonth}>{monthStr}</Text>
                        <Text style={styles.dateDay}>{dayStr}</Text>
                        <Text style={styles.dateTime}>{formatTimeInSarajevo(new Date(b.break_start))}</Text>
                      </View>
                    </View>
                    <View style={styles.detailsBlock}>
                      <Text style={styles.breakLabel}>{t('barberPanel.breaks')}</Text>
                      <Text variant="body" color="textSecondary" style={styles.timeRange}>
                        {timeRangeStr}
                      </Text>
                      <View style={styles.cardActions}>
                        <Button variant="outline" title={t('barberPanel.editBreak')} onPress={() => openEdit(b)} disabled={!!editing || !!adding} style={styles.cardBtn} />
                        <Button variant="ghost" title={t('barberPanel.deleteBreak')} onPress={() => handleDelete(b.id)} disabled={submitting} style={styles.cardBtn} />
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <Button variant="ghost" title={t('common.back')} onPress={() => router.back()} style={styles.backBtn} />
      </ScrollView>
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
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: sectionGap,
    paddingBottom: spacing.xl,
  },
  subtitle: {
    marginBottom: spacing.md,
  },
  addBtn: {
    marginTop: spacing.sm,
  },
  formCard: {
    marginTop: sectionGap,
  },
  submitError: {
    marginTop: spacing.sm,
  },
  formActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  message: {
    marginTop: spacing.lg,
  },
  breaksList: {
    marginTop: sectionGap,
  },
  card: {
    marginBottom: spacing.sm,
  },
  cardInner: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    minHeight: 56,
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
    fontSize: fontSizes['2xl'],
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
  breakLabel: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: 4,
  },
  timeRange: {
    fontSize: fontSizes.xs,
    marginBottom: spacing.xs,
  },
  cardActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  cardBtn: {
    minWidth: 0,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  backBtn: {
    marginTop: spacing.xl,
  },
});
