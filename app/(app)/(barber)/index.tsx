import { useMemo, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { ScrollView, TouchableOpacity, View, ImageBackground, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, format } from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';
import { useAuth } from '../../../src/contexts/AuthContext';
import { useLocale } from '../../../src/contexts/LocaleContext';
import { useBarberAppointments, clientDisplayName, serviceDisplayName } from '../../../src/hooks';
import { useBarberBreaks } from '../../../src/hooks/useBarberBreaks';
import { formatTimeInSarajevo, formatDateInSarajevo, TZ_SARAJEVO } from '../../../src/lib/slots';
import { Text } from '../../../src/components/ui';
import { colors } from '../../../src/theme/colors';
import { spacing } from '../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../src/theme/typography';
import type { BarberAppointmentRow } from '../../../src/hooks/useBarberAppointments';
import type { BarberBreak } from '../../../src/types/database';

const DAYS_AHEAD = 7;
const HEADER_HEIGHT_RATIO = 0.18;
const DATE_BLOCK_WIDTH = 88;
const ACCENT_LINE_WIDTH = 4;
const CARD_MARGIN_BOTTOM = 12;

type ScheduleItem =
  | { type: 'appointment'; start: Date; end: Date; data: BarberAppointmentRow }
  | { type: 'break'; start: Date; end: Date; data: BarberBreak };

export default function BarberScheduleScreen() {
  const { t } = useLocale();
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;
  const barberId = session?.user?.id;
  const [selectedDateStr, setSelectedDateStr] = useState(() => format(new Date(), 'yyyy-MM-dd'));

  const { data: appointments } = useBarberAppointments(barberId);
  const { data: breaks } = useBarberBreaks(barberId);

  const dateOptions = useMemo(() => {
    const today = new Date();
    return Array.from({ length: DAYS_AHEAD }, (_, i) => format(addDays(today, i), 'yyyy-MM-dd'));
  }, []);

  const scheduleItems = useMemo((): ScheduleItem[] => {
    if (!selectedDateStr) return [];
    const [y, mo, d] = selectedDateStr.split('-').map(Number);
    const dayStart = fromZonedTime(new Date(y, mo - 1, d, 0, 0, 0, 0), TZ_SARAJEVO).getTime();
    const dayEnd = fromZonedTime(new Date(y, mo - 1, d, 23, 59, 59, 999), TZ_SARAJEVO).getTime();

    const items: ScheduleItem[] = [];

    (appointments ?? []).forEach((a) => {
      const start = new Date(a.start_time).getTime();
      if (start >= dayStart && start < dayEnd) {
        items.push({ type: 'appointment', start: new Date(a.start_time), end: new Date(a.end_time), data: a });
      }
    });
    (breaks ?? []).forEach((b) => {
      const start = new Date(b.break_start).getTime();
      if (start >= dayStart && start < dayEnd) {
        items.push({ type: 'break', start: new Date(b.break_start), end: new Date(b.break_end), data: b });
      }
    });

    items.sort((a, b) => a.start.getTime() - b.start.getTime());
    return items;
  }, [selectedDateStr, appointments, breaks]);

  if (!barberId) return null;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../assets/raspored-hero.png')}
        style={[styles.header, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.headerOverlay]} />
        <View style={styles.headerContent}>
          <Text variant="h1" color="text" style={styles.headerTitle}>
            {t('app.name')}
          </Text>
          <Text variant="h2" color="text" style={styles.headerSubtitle}>
            {t('barberPanel.schedule')}
          </Text>
        </View>
      </ImageBackground>

      <View style={[styles.content, { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}>
        <Text variant="body" color="textSecondary" style={styles.subtitle}>
          {t('barberPanel.selectDate')}
        </Text>
        <ScrollView horizontal style={styles.dateScroll} showsHorizontalScrollIndicator={false}>
          {dateOptions.map((d) => (
            <TouchableOpacity key={d} onPress={() => setSelectedDateStr(d)} activeOpacity={0.8}>
              <View
                style={[
                  styles.dateChip,
                  selectedDateStr === d && styles.dateChipActive,
                ]}
              >
                <Text
                  variant="label"
                  color={selectedDateStr === d ? 'text' : 'textMuted'}
                  style={selectedDateStr === d && styles.dateChipTextActive}
                >
                  {formatDateInSarajevo(d)}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text variant="label" color="textSecondary" style={styles.dayLabel}>
          {formatDateInSarajevo(selectedDateStr)}
        </Text>
        {scheduleItems.length === 0 && (
          <Text variant="body" color="textMuted" style={styles.empty}>
            {t('barberPanel.noAppointments')}
          </Text>
        )}
        {scheduleItems.length > 0 && (
          <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {scheduleItems.map((item) =>
              item.type === 'appointment' ? (
                <View key={`a-${item.data.id}`} style={styles.card}>
                  <View style={styles.cardInner}>
                    <View style={styles.dateBlock}>
                      <View style={[styles.accentLine, { backgroundColor: colors.gold }]} />
                      <View style={styles.dateBlockContent}>
                        <Text style={styles.timeStart}>{formatTimeInSarajevo(item.start)}</Text>
                        <Text style={styles.timeEnd}>{formatTimeInSarajevo(item.end)}</Text>
                      </View>
                    </View>
                    <View style={styles.detailsBlock}>
                      <Text style={styles.serviceName}>{serviceDisplayName(item.data.services)}</Text>
                      <Text variant="body" color="textSecondary" style={styles.clientName}>
                        {clientDisplayName(item.data.client)}
                      </Text>
                      <Text variant="caption" color="textMuted" style={styles.status}>
                        {t(`barberPanel.${item.data.status}`)}
                      </Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View key={`b-${item.data.id}`} style={styles.card}>
                  <View style={styles.cardInner}>
                    <View style={styles.dateBlock}>
                      <View style={[styles.accentLine, { backgroundColor: colors.listSeparator }]} />
                      <View style={styles.dateBlockContent}>
                        <Text style={styles.timeStart}>{formatTimeInSarajevo(item.start)}</Text>
                        <Text style={styles.timeEnd}>{formatTimeInSarajevo(item.end)}</Text>
                      </View>
                    </View>
                    <View style={styles.detailsBlock}>
                      <Text style={styles.breakLabel}>{t('barberPanel.breaks')}</Text>
                    </View>
                  </View>
                </View>
              )
            )}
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
    paddingTop: 0,
  },
  subtitle: {
    marginBottom: spacing.xs,
  },
  dateScroll: {
    marginBottom: 0,
  },
  dateChip: {
    marginRight: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    borderRadius: 8,
  },
  dateChipActive: {
    borderColor: colors.gold,
    borderWidth: 2,
  },
  dateChipTextActive: {
    color: colors.text,
  },
  dayLabel: {
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  empty: {
    marginTop: spacing.xs,
  },
  list: {
    flex: 1,
    marginTop: spacing.xs,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  card: {
    marginBottom: CARD_MARGIN_BOTTOM,
  },
  cardInner: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    minHeight: 80,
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
  timeStart: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  timeEnd: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  detailsBlock: {
    flex: 1,
    paddingLeft: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  serviceName: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: 4,
  },
  clientName: {
    fontSize: fontSizes.sm,
    marginBottom: 2,
  },
  status: {
    marginTop: 0,
  },
  breakLabel: {
    fontSize: fontSizes.base,
    color: colors.textSecondary,
  },
});
