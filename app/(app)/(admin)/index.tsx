import { useWindowDimensions, ScrollView, View, ImageBackground, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { useLocale } from '../../../src/contexts/LocaleContext';
import { useAdminStats, useAdminAppointments, adminServiceName, adminBarberName, adminClientName } from '../../../src/hooks';
import { formatTimeInSarajevo, formatDateInSarajevo, TZ_SARAJEVO } from '../../../src/lib/slots';
import { Text } from '../../../src/components/ui';
import { colors } from '../../../src/theme/colors';
import { spacing, sectionGap } from '../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../src/theme/typography';

const HEADER_HEIGHT_RATIO = 0.32;

export default function AdminDashboardScreen() {
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;
  const { data, loading, error } = useAdminStats();

  // Today's date in Sarajevo, used for detailed list
  const zonedToday = toZonedTime(new Date(), TZ_SARAJEVO);
  const todayYmd = format(zonedToday, 'yyyy-MM-dd');
  const {
    data: todayAppointments,
    loading: todayAppointmentsLoading,
    error: todayAppointmentsError,
  } = useAdminAppointments('custom', todayYmd, todayYmd, null, null);

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../assets/admin-hero.png')}
        style={[styles.header, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.headerOverlay]} />
        <View style={styles.headerContent}>
          <Text variant="h1" color="text" style={styles.headerTitle}>
            {t('app.name')}
          </Text>
          <Text variant="h2" color="text" style={styles.headerSubtitle}>
            {t('tabs.admin.dashboard')}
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
        {!loading && !error && (
          <>
            <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
              {t('admin.today')} / {t('admin.thisWeek')}
            </Text>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{data.todayCount}</Text>
                <Text variant="caption" color="textSecondary">{t('admin.today')}</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{data.weekCount}</Text>
                <Text variant="caption" color="textSecondary">{t('admin.thisWeek')}</Text>
              </View>
            </View>

            <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
              {t('admin.perBarber')}
            </Text>
            {data.perBarber.length === 0 && (
              <Text variant="body" color="textMuted" style={styles.empty}>—</Text>
            )}
            {data.perBarber.map((b) => (
              <View key={b.barber_id} style={styles.listRow}>
                <Text variant="body" style={styles.listRowLabel}>{b.display_name}</Text>
                <Text variant="caption" color="gold">{b.count} {t('admin.appointments')}</Text>
              </View>
            ))}

            <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
              {t('admin.today')}
            </Text>
            {todayAppointmentsLoading && (
              <Text variant="body" color="textMuted" style={styles.message}>
                {t('common.loading')}
              </Text>
            )}
            {todayAppointmentsError && (
              <Text variant="body" color="error" style={styles.message}>
                {todayAppointmentsError.message}
              </Text>
            )}
            {!todayAppointmentsLoading && !todayAppointmentsError && todayAppointments.length === 0 && (
              <Text variant="body" color="textMuted" style={styles.message}>
                {t('admin.noAppointmentsForFilters')}
              </Text>
            )}
            {!todayAppointmentsLoading && todayAppointments.length > 0 && (
              <View style={styles.todayList}>
                {todayAppointments.map((a) => {
                  const dateStr = format(toZonedTime(new Date(a.start_time), TZ_SARAJEVO), 'yyyy-MM-dd');
                  const dateFormatted = formatDateInSarajevo(dateStr);
                  const timeFormatted = formatTimeInSarajevo(new Date(a.start_time));
                  return (
                    <View key={a.id} style={styles.todayRow}>
                      <View style={styles.todayMain}>
                        <Text variant="body" style={styles.todayTitle}>
                          {adminServiceName(a.services)} · {adminBarberName(a.barbers)}
                        </Text>
                        <Text variant="body" color="listSubtext" style={styles.todayClient}>
                          {adminClientName(a.client)}
                        </Text>
                        <Text variant="caption" color="textSecondary">
                          {dateFormatted} · {timeFormatted}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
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
    marginBottom: spacing.sm,
    fontSize: fontSizes.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  message: {
    marginTop: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: sectionGap,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    padding: spacing.lg,
  },
  statValue: {
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.bold,
    color: colors.gold,
    marginBottom: spacing.xs,
  },
  empty: {
    marginBottom: spacing.sm,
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
  listRowLabel: {
    fontWeight: fontWeights.medium,
  },
  todayList: {
    marginTop: spacing.sm,
  },
  todayRow: {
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
  todayMain: {
    flex: 1,
  },
  todayTitle: {
    fontWeight: fontWeights.medium,
    marginBottom: 2,
  },
  todayClient: {
    marginBottom: 2,
  },
});
