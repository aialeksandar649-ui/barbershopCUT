import { useState } from 'react';
import { useWindowDimensions, ScrollView, View, ImageBackground, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { useLocale } from '../../../src/contexts/LocaleContext';
import {
  useAdminAppointments,
  useAdminBarbers,
  adminServiceName,
  adminBarberName,
  adminClientName,
  useAdminBarberBreaks,
} from '../../../src/hooks';
import { formatTimeInSarajevo, formatDateInSarajevo, TZ_SARAJEVO } from '../../../src/lib/slots';
import { Text, Input } from '../../../src/components/ui';
import { colors } from '../../../src/theme/colors';
import { spacing, sectionGap } from '../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../src/theme/typography';
import type { AppointmentStatus } from '../../../src/types/database';
import type { AdminDateRangeMode } from '../../../src/hooks/useAdminAppointments';

const STATUS_OPTIONS: (AppointmentStatus | '')[] = ['', 'upcoming', 'arrived', 'completed', 'no_show', 'canceled'];
const HEADER_HEIGHT_RATIO = 0.32;

export default function AdminAppointmentsScreen() {
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;
  const [dateMode, setDateMode] = useState<AdminDateRangeMode>('last30');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [barberIdFilter, setBarberIdFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const { data: appointments, loading, error } = useAdminAppointments(
    dateMode,
    dateMode === 'custom' ? fromDate || null : null,
    dateMode === 'custom' ? toDate || null : null,
    barberIdFilter,
    statusFilter
  );
  const { data: barbers } = useAdminBarbers();
  const customFromIso = dateMode === 'custom' && fromDate ? `${fromDate}T00:00:00.000Z` : null;
  const customToIso = dateMode === 'custom' && toDate ? `${toDate}T23:59:59.999Z` : null;
  const {
    data: breaks,
    loading: breaksLoading,
    error: breaksError,
  } = useAdminBarberBreaks(customFromIso, customToIso, barberIdFilter);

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
            {t('tabs.admin.appointments')}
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
        <Text variant="label" color="textSecondary" style={[styles.sectionHeader, { marginTop: 0 }]}>
          {t('admin.filterByDate')}
        </Text>
        <View style={styles.filterRow}>
          <TouchableOpacity
            onPress={() => setDateMode('all')}
            style={[styles.filterChip, dateMode === 'all' && styles.filterChipActive]}
          >
            <Text style={[styles.filterChipText, dateMode === 'all' && styles.filterChipTextActive]}>
              {t('admin.dateAll')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDateMode('last30')}
            style={[styles.filterChip, dateMode === 'last30' && styles.filterChipActive]}
          >
            <Text style={[styles.filterChipText, dateMode === 'last30' && styles.filterChipTextActive]}>
              {t('admin.dateLast30')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDateMode('last90')}
            style={[styles.filterChip, dateMode === 'last90' && styles.filterChipActive]}
          >
            <Text style={[styles.filterChipText, dateMode === 'last90' && styles.filterChipTextActive]}>
              {t('admin.dateLast90')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDateMode('last365')}
            style={[styles.filterChip, dateMode === 'last365' && styles.filterChipActive]}
          >
            <Text style={[styles.filterChipText, dateMode === 'last365' && styles.filterChipTextActive]}>
              {t('admin.dateLast365')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDateMode('custom')}
            style={[styles.filterChip, dateMode === 'custom' && styles.filterChipActive]}
          >
            <Text style={[styles.filterChipText, dateMode === 'custom' && styles.filterChipTextActive]}>
              {t('admin.dateCustom')}
            </Text>
          </TouchableOpacity>
        </View>
        {dateMode === 'custom' && (
          <View style={styles.customRangeRow}>
            <View style={{ flex: 1 }}>
              <Text variant="caption" color="textSecondary" style={styles.inputLabel}>
                {t('admin.dateFrom')}
              </Text>
              <Input
                label=""
                value={fromDate}
                onChangeText={setFromDate}
                placeholder={t('common.placeholderDate')}
                style={styles.input}
              />
            </View>
            <View style={{ width: spacing.md }} />
            <View style={{ flex: 1 }}>
              <Text variant="caption" color="textSecondary" style={styles.inputLabel}>
                {t('admin.dateTo')}
              </Text>
              <Input
                label=""
                value={toDate}
                onChangeText={setToDate}
                placeholder={t('common.placeholderDate')}
                style={styles.input}
              />
            </View>
          </View>
        )}

        <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
          {t('admin.filterByBarber')}
        </Text>
        <View style={styles.filterRow}>
          <TouchableOpacity
            onPress={() => setBarberIdFilter(null)}
            style={[styles.filterChip, barberIdFilter === null && styles.filterChipActive]}
          >
            <Text style={[styles.filterChipText, barberIdFilter === null && styles.filterChipTextActive]}>
              {t('admin.filterAll')}
            </Text>
          </TouchableOpacity>
          {(barbers ?? []).map((b) => (
            <TouchableOpacity
              key={b.id}
              onPress={() => setBarberIdFilter(b.id)}
              style={[styles.filterChip, barberIdFilter === b.id && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, barberIdFilter === b.id && styles.filterChipTextActive]}>
                {b.display_name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
          {t('admin.filterByStatus')}
        </Text>
        <View style={styles.filterRow}>
          <TouchableOpacity
            onPress={() => setStatusFilter(null)}
            style={[styles.filterChip, statusFilter === null && styles.filterChipActive]}
          >
            <Text style={[styles.filterChipText, statusFilter === null && styles.filterChipTextActive]}>
              {t('admin.filterAll')}
            </Text>
          </TouchableOpacity>
          {STATUS_OPTIONS.filter((s) => s !== '').map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => setStatusFilter(s)}
              style={[styles.filterChip, statusFilter === s && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, statusFilter === s && styles.filterChipTextActive]}>
                {t(`barberPanel.${s}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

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
        {!loading && !error && appointments.length === 0 && (
          <Text variant="body" color="textMuted" style={styles.message}>
            {t('admin.noAppointmentsForFilters')}
          </Text>
        )}
        {!loading && appointments.length > 0 && (
          <View style={styles.list}>
            {appointments.map((a) => {
              const dateFormatted = formatDateInSarajevo(
                format(toZonedTime(new Date(a.start_time), TZ_SARAJEVO), 'yyyy-MM-dd')
              );
              const timeFormatted = formatTimeInSarajevo(new Date(a.start_time));
              return (
                <View key={a.id} style={styles.listRow}>
                  <View style={styles.listRowMain}>
                    <Text variant="body" style={styles.listRowTitle}>
                      {adminServiceName(a.services)} · {adminBarberName(a.barbers)}
                    </Text>
                    <Text variant="body" color="listSubtext" style={styles.listRowClient}>
                      {adminClientName(a.client)}
                    </Text>
                    <Text variant="caption" color="textSecondary">
                      {dateFormatted} · {timeFormatted}
                    </Text>
                  </View>
                  <View style={styles.listRowMeta}>
                    <Text variant="caption" color="textMuted">
                      {t(`barberPanel.${a.status}`)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {!breaksLoading && !breaksError && breaks.length > 0 && (
          <>
            <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
              {t('barberPanel.breaks')}
            </Text>
            <View style={styles.list}>
              {breaks.map((b) => {
                const dateFormatted = formatDateInSarajevo(
                  format(toZonedTime(new Date(b.break_start), TZ_SARAJEVO), 'yyyy-MM-dd')
                );
                const timeRange = `${formatTimeInSarajevo(new Date(b.break_start))} – ${formatTimeInSarajevo(
                  new Date(b.break_end)
                )}`;
                const barberNameLabel = (() => {
                  const src = b.barbers;
                  if (!src) return b.barber_id.slice(0, 8);
                  return Array.isArray(src)
                    ? src[0]?.display_name ?? b.barber_id.slice(0, 8)
                    : src.display_name ?? b.barber_id.slice(0, 8);
                })();
                return (
                  <View key={b.id} style={styles.listRow}>
                    <View style={styles.listRowMain}>
                      <Text variant="body" style={styles.listRowTitle}>
                        {barberNameLabel}
                      </Text>
                      <Text variant="caption" color="textSecondary">
                        {dateFormatted} · {timeRange}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}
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
  sectionHeader: {
    marginTop: sectionGap,
    marginBottom: spacing.sm,
    fontSize: fontSizes.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    marginBottom: spacing.sm,
  },
  inputLabel: {
    marginBottom: spacing.xs,
    fontSize: fontSizes.xs,
  },
  customRangeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  filterChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.listSeparator,
  },
  filterChipActive: {
    borderColor: colors.gold,
    backgroundColor: colors.goldSubtle,
  },
  filterChipText: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  filterChipTextActive: {
    color: colors.gold,
    fontWeight: fontWeights.medium,
  },
  message: {
    marginTop: spacing.xl,
  },
  list: {
    marginTop: sectionGap,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    marginBottom: spacing.sm,
  },
  listRowMain: {
    flex: 1,
  },
  listRowTitle: {
    fontWeight: fontWeights.medium,
    marginBottom: 2,
  },
  listRowClient: {
    marginBottom: 2,
  },
  listRowMeta: {},
});
